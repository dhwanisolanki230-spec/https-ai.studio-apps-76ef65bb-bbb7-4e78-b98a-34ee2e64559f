package com.smartpay.app.data

import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.ListenerRegistration
import com.smartpay.app.BuildConfig
import com.smartpay.app.model.PaymentSimulationResult
import com.smartpay.app.model.TransactionRecord
import com.smartpay.app.model.UserProfile
import com.smartpay.app.model.formatInr
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.tasks.await
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.util.UUID

class SmartPayRepository {
    val auth: FirebaseAuth = FirebaseAuth.getInstance()
    val db: FirebaseFirestore =
        FirebaseFirestore.getInstance("ai-studio-76ef65bb-bbb7-4e78-b98a-34ee2e64559f")

    private val httpClient = OkHttpClient()

    fun generateTxId(): String {
        val code = UUID.randomUUID().toString().replace("-", "").take(8).uppercase()
        return "SP-AND-$code"
    }

    fun sanitizeSmartPayId(raw: String): String {
        val base = raw.lowercase()
            .removeSuffix("@smartpay")
            .replace(Regex("[^a-z0-9._-]"), "")
            .take(48)
        val safe = if (base.length >= 2) base else "student.demo"
        return "$safe@smartpay"
    }

    suspend fun ensureOrCreateProfile(
        displayNameOverride: String? = null,
        phoneOverride: String? = null,
        handleOverride: String? = null,
        startingBalance: Double = 12500.0
    ): UserProfile {
        val user = auth.currentUser ?: error("User must be signed in.")
        val ref = db.collection("users").document(user.uid)
        val snap = ref.get().await()

        if (snap.exists() && displayNameOverride == null) {
            return UserProfile(
                uid = snap.getString("uid") ?: user.uid,
                displayName = snap.getString("displayName") ?: "SmartPay User",
                email = snap.getString("email") ?: (user.email ?: ""),
                phone = snap.getString("phone") ?: "+91 98100 11223",
                smartPayId = snap.getString("smartPayId") ?: "student.demo@smartpay",
                walletBalance = snap.getDouble("walletBalance") ?: 12500.0,
                accountTier = snap.getString("accountTier") ?: "student",
                dailyLimit = snap.getDouble("dailyLimit") ?: 25000.0,
                biometricLock = snap.getBoolean("biometricLock") ?: true,
                notificationsEnabled = snap.getBoolean("notificationsEnabled") ?: true,
                darkMode = snap.getBoolean("darkMode") ?: false
            )
        }

        val name = (displayNameOverride ?: user.displayName ?: "SmartPay Student").take(80)
        val email = (user.email ?: "demo.user@example.com").take(120)
        val phone = (phoneOverride ?: "+91 98100 11223").take(20)
        val handle = sanitizeSmartPayId(handleOverride ?: name)

        val payload = hashMapOf(
            "uid" to user.uid,
            "displayName" to name,
            "email" to email,
            "phone" to phone,
            "smartPayId" to handle,
            "walletBalance" to startingBalance,
            "accountTier" to "student",
            "dailyLimit" to 25000.0,
            "biometricLock" to true,
            "notificationsEnabled" to true,
            "darkMode" to false,
            "createdAt" to FieldValue.serverTimestamp(),
            "updatedAt" to FieldValue.serverTimestamp()
        )
        ref.set(payload).await()

        val seedTxId = "SP-SEED-${user.uid.take(4).uppercase()}-01"
        db.collection("users").document(user.uid)
            .collection("transactions").document(seedTxId)
            .set(
                hashMapOf(
                    "txId" to seedTxId,
                    "uid" to user.uid,
                    "type" to "topup",
                    "direction" to "credit",
                    "amount" to startingBalance,
                    "counterpartyName" to "SmartPay Demo Faucet",
                    "counterpartyHandle" to "faucet.demo@smartpay",
                    "category" to "Wallet Top-up",
                    "note" to "Initial simulated allocation",
                    "status" to "success",
                    "failureReason" to "",
                    "balanceAfter" to startingBalance,
                    "createdAt" to FieldValue.serverTimestamp()
                )
            ).await()

        return UserProfile(
            uid = user.uid,
            displayName = name,
            email = email,
            phone = phone,
            smartPayId = handle,
            walletBalance = startingBalance
        )
    }

    fun observeProfile(uid: String, onUpdate: (UserProfile) -> Unit): ListenerRegistration {
        return db.collection("users").document(uid).addSnapshotListener { snap, _ ->
            if (snap != null && snap.exists()) {
                onUpdate(
                    UserProfile(
                        uid = snap.getString("uid") ?: uid,
                        displayName = snap.getString("displayName") ?: "SmartPay User",
                        email = snap.getString("email") ?: "",
                        phone = snap.getString("phone") ?: "",
                        smartPayId = snap.getString("smartPayId") ?: "",
                        walletBalance = snap.getDouble("walletBalance") ?: 0.0,
                        accountTier = snap.getString("accountTier") ?: "student",
                        dailyLimit = snap.getDouble("dailyLimit") ?: 25000.0,
                        biometricLock = snap.getBoolean("biometricLock") ?: true,
                        notificationsEnabled = snap.getBoolean("notificationsEnabled") ?: true,
                        darkMode = snap.getBoolean("darkMode") ?: false
                    )
                )
            }
        }
    }

    fun observeTransactions(uid: String, onUpdate: (List<TransactionRecord>) -> Unit): ListenerRegistration {
        return db.collection("users").document(uid)
            .collection("transactions")
            .whereEqualTo("uid", uid)
            .limit(50)
            .addSnapshotListener { snap, _ ->
                if (snap != null) {
                    val list = snap.documents.map { doc ->
                        TransactionRecord(
                            txId = doc.getString("txId") ?: doc.id,
                            uid = doc.getString("uid") ?: uid,
                            type = doc.getString("type") ?: "send",
                            direction = doc.getString("direction") ?: "debit",
                            amount = doc.getDouble("amount") ?: 0.0,
                            counterpartyName = doc.getString("counterpartyName") ?: "",
                            counterpartyHandle = doc.getString("counterpartyHandle") ?: "",
                            category = doc.getString("category") ?: "",
                            note = doc.getString("note") ?: "",
                            status = doc.getString("status") ?: "success",
                            failureReason = doc.getString("failureReason") ?: "",
                            balanceAfter = doc.getDouble("balanceAfter") ?: 0.0,
                            createdAtMs = doc.getTimestamp("createdAt")?.toDate()?.time ?: System.currentTimeMillis()
                        )
                    }.sortedByDescending { it.createdAtMs }
                    onUpdate(list)
                }
            }
    }

    suspend fun simulatePayment(
        profile: UserProfile,
        type: String,
        direction: String,
        amount: Double,
        counterpartyName: String,
        counterpartyHandle: String,
        category: String,
        note: String = "",
        forceFailure: Boolean = false
    ): PaymentSimulationResult {
        val txId = generateTxId()
        val failureReason = when {
            forceFailure -> "Simulated gateway decline triggered for testing."
            direction == "debit" && amount > profile.walletBalance ->
                "Insufficient demo balance (${formatInr(profile.walletBalance)})."
            direction == "debit" && amount > profile.dailyLimit ->
                "Amount exceeds daily simulation limit (${formatInr(profile.dailyLimit)})."
            else -> ""
        }

        val isSuccess = failureReason.isEmpty()
        val nextBalance = if (isSuccess) {
            if (direction == "debit") profile.walletBalance - amount else profile.walletBalance + amount
        } else {
            profile.walletBalance
        }

        val batch = db.batch()
        val txRef = db.collection("users").document(profile.uid).collection("transactions").document(txId)
        batch.set(
            txRef,
            hashMapOf(
                "txId" to txId,
                "uid" to profile.uid,
                "type" to type,
                "direction" to direction,
                "amount" to amount,
                "counterpartyName" to counterpartyName.take(100),
                "counterpartyHandle" to counterpartyHandle.take(100),
                "category" to category.take(40),
                "note" to note.take(160),
                "status" to if (isSuccess) "success" else "failed",
                "failureReason" to failureReason.take(160),
                "balanceAfter" to nextBalance,
                "createdAt" to FieldValue.serverTimestamp()
            )
        )

        if (isSuccess) {
            val userRef = db.collection("users").document(profile.uid)
            batch.update(
                userRef,
                mapOf(
                    "walletBalance" to nextBalance,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            )
        }
        batch.commit().await()

        val record = TransactionRecord(
            txId = txId,
            uid = profile.uid,
            type = type,
            direction = direction,
            amount = amount,
            counterpartyName = counterpartyName,
            counterpartyHandle = counterpartyHandle,
            category = category,
            note = note,
            status = if (isSuccess) "success" else "failed",
            failureReason = failureReason,
            balanceAfter = nextBalance
        )

        return PaymentSimulationResult(
            ok = isSuccess,
            transaction = record,
            message = if (isSuccess) "Simulated payment completed ($txId)" else failureReason
        )
    }

    suspend fun updateProfileSettings(profile: UserProfile) {
        db.collection("users").document(profile.uid).update(
            mapOf(
                "displayName" to profile.displayName.take(80),
                "phone" to profile.phone.take(20),
                "smartPayId" to sanitizeSmartPayId(profile.smartPayId),
                "accountTier" to profile.accountTier,
                "dailyLimit" to profile.dailyLimit,
                "biometricLock" to profile.biometricLock,
                "notificationsEnabled" to profile.notificationsEnabled,
                "darkMode" to profile.darkMode,
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
    }

    suspend fun askFaqAssistant(question: String, profile: UserProfile): String =
        withContext(Dispatchers.IO) {
            val json = JSONObject().apply {
                put("question", question)
                put(
                    "userContext",
                    JSONObject().apply {
                        put("smartPayId", profile.smartPayId)
                        put("walletBalance", profile.walletBalance)
                        put("dailyLimit", profile.dailyLimit)
                        put("accountTier", profile.accountTier)
                    }
                )
            }
            val body = json.toString().toRequestBody("application/json".toMediaType())
            val req = Request.Builder()
                .url("${BuildConfig.API_BASE_URL}/api/faq/ask")
                .post(body)
                .build()

            httpClient.newCall(req).execute().use { resp ->
                val raw = resp.body?.string().orEmpty()
                val parsed = JSONObject(raw)
                if (!resp.isSuccessful) {
                    throw IllegalStateException(parsed.optString("error", "AI FAQ assistant unavailable"))
                }
                parsed.getString("answer")
            }
        }
}
