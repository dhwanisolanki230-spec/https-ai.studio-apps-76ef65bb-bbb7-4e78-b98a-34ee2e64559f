package com.smartpay.app.model

enum class SmartPayRoute(val route: String, val label: String) {
    AUTH("auth", "Sign In"),
    DASHBOARD("dashboard", "Home"),
    WALLET("wallet", "Wallet"),
    SEND("send", "Send"),
    BANK_TRANSFER("bank_transfer", "Bank Transfer"),
    RECEIVE("receive", "Receive"),
    SCANNER("scanner", "Scan QR"),
    RECHARGE("recharge", "Recharge"),
    DTH("dth", "DTH Recharge"),
    BILLS("bills", "Bills"),
    HISTORY("history", "Passbook"),
    OFFERS("offers", "Offers"),
    PROFILE("profile", "Profile"),
    SETTINGS("settings", "Settings"),
    SUPPORT("support", "Support")
}

data class UserProfile(
    val uid: String = "",
    val displayName: String = "SmartPay Student",
    val email: String = "",
    val phone: String = "+91 98100 11223",
    val smartPayId: String = "student.demo@smartpay",
    val walletBalance: Double = 12500.0,
    val accountTier: String = "student",
    val dailyLimit: Double = 25000.0,
    val biometricLock: Boolean = true,
    val notificationsEnabled: Boolean = true,
    val darkMode: Boolean = false
)

data class TransactionRecord(
    val txId: String = "",
    val uid: String = "",
    val type: String = "send",
    val direction: String = "debit",
    val amount: Double = 0.0,
    val counterpartyName: String = "",
    val counterpartyHandle: String = "",
    val category: String = "",
    val note: String = "",
    val status: String = "success",
    val failureReason: String = "",
    val balanceAfter: Double = 0.0,
    val createdAtMs: Long = System.currentTimeMillis()
)

data class PaymentSimulationResult(
    val ok: Boolean,
    val transaction: TransactionRecord,
    val message: String
)

data class FaqChatMessage(
    val id: String,
    val isUser: Boolean,
    val text: String
)

fun formatInr(amount: Double): String = "₹" + String.format("%,.2f", amount)
