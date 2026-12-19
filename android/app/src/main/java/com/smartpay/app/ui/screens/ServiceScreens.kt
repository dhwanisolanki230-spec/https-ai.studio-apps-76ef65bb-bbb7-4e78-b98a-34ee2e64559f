package com.smartpay.app.ui.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.smartpay.app.model.FaqChatMessage
import com.smartpay.app.model.TransactionRecord
import com.smartpay.app.model.UserProfile
import com.smartpay.app.model.formatInr
import com.smartpay.app.ui.theme.SmartPayBlue
import kotlinx.coroutines.launch

@Composable
fun RechargeScreen(
    onRecharge: (mobile: String, operator: String, amount: Double, planDesc: String) -> Unit
) {
    var mobile by remember { mutableStateOf("9810011223") }
    var operator by remember { mutableStateOf("TelcoNet Prepaid (Demo)") }
    val plans = listOf(
        Triple(239.0, "1.5 GB/day · 28 Days", "Unlimited demo calls"),
        Triple(299.0, "2 GB/day · 28 Days", "5G student booster"),
        Triple(666.0, "1.5 GB/day · 84 Days", "Semester value plan")
    )
    var selected by remember { mutableStateOf(plans[1]) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Mobile Recharge Demo", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        OutlinedTextField(value = mobile, onValueChange = { mobile = it }, label = { Text("10-Digit Demo Mobile") }, modifier = Modifier.fillMaxWidth())
        OutlinedTextField(value = operator, onValueChange = { operator = it }, label = { Text("Demo Operator") }, modifier = Modifier.fillMaxWidth())

        plans.forEach { plan ->
            OutlinedCard(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { selected = plan }
            ) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(plan.second, fontWeight = FontWeight.SemiBold)
                        Text(plan.third, style = MaterialTheme.typography.bodySmall)
                    }
                    Text(formatInr(plan.first), color = SmartPayBlue, fontWeight = FontWeight.Bold)
                }
            }
        }

        Button(
            onClick = { onRecharge(mobile, operator, selected.first, selected.second) },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Simulate Recharge ${formatInr(selected.first)}")
        }
    }
}

@Composable
fun BillsScreen(
    onPayBill: (billType: String, provider: String, consumerId: String, amount: Double) -> Unit
) {
    var billType by remember { mutableStateOf("electricity") }
    var consumerId by remember { mutableStateOf("ELEC-10492011") }
    var fetchedAmount by remember { mutableStateOf<Double?>(null) }
    val provider = if (billType == "electricity") "Metro Grid Electricity (Demo)" else "City Water Works (Demo)"

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Electricity & Water Bills", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            FilterChip(
                selected = billType == "electricity",
                onClick = {
                    billType = "electricity"
                    consumerId = "ELEC-10492011"
                    fetchedAmount = null
                },
                label = { Text("Electricity") }
            )
            FilterChip(
                selected = billType == "water",
                onClick = {
                    billType = "water"
                    consumerId = "WTR-8840291"
                    fetchedAmount = null
                },
                label = { Text("Water") }
            )
        }
        OutlinedTextField(
            value = consumerId,
            onValueChange = { consumerId = it },
            label = { Text("Demo Consumer Number") },
            modifier = Modifier.fillMaxWidth()
        )
        Button(
            onClick = {
                fetchedAmount = if (billType == "electricity") 840.0 else 365.0
            },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Fetch Demo Bill")
        }

        fetchedAmount?.let { amt ->
            OutlinedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(16.dp)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(provider, fontWeight = FontWeight.SemiBold)
                    Text("Amount Due: ${formatInr(amt)}", color = SmartPayBlue, fontWeight = FontWeight.Bold)
                    Button(
                        onClick = { onPayBill(billType, provider, consumerId, amt) },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text("Pay ${formatInr(amt)}")
                    }
                }
            }
        }
    }
}

@Composable
fun HistoryScreen(
    transactions: List<TransactionRecord>,
    onSelectTransaction: (TransactionRecord) -> Unit
) {
    var filter by remember { mutableStateOf("all") }
    val filtered = transactions.filter { filter == "all" || it.status == filter }

    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        Text("Transaction History", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(8.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("all", "success", "failed").forEach { status ->
                FilterChip(
                    selected = filter == status,
                    onClick = { filter = status },
                    label = { Text(status.replaceFirstChar { it.uppercase() }) }
                )
            }
        }
        Spacer(Modifier.height(8.dp))
        LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            items(filtered, key = { it.txId }) { tx ->
                TransactionRowItem(tx = tx, onClick = { onSelectTransaction(tx) })
            }
        }
    }
}

@Composable
fun ProfileScreen(
    profile: UserProfile,
    onSaveProfile: (UserProfile) -> Unit
) {
    var displayName by remember(profile.displayName) { mutableStateOf(profile.displayName) }
    var phone by remember(profile.phone) { mutableStateOf(profile.phone) }
    var smartPayId by remember(profile.smartPayId) { mutableStateOf(profile.smartPayId) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("User Profile", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        OutlinedTextField(value = displayName, onValueChange = { displayName = it }, label = { Text("Display Name") }, modifier = Modifier.fillMaxWidth())
        OutlinedTextField(value = phone, onValueChange = { phone = it }, label = { Text("Demo Mobile") }, modifier = Modifier.fillMaxWidth())
        OutlinedTextField(value = smartPayId, onValueChange = { smartPayId = it }, label = { Text("SmartPay Handle") }, modifier = Modifier.fillMaxWidth())
        OutlinedTextField(value = profile.email, onValueChange = {}, enabled = false, label = { Text("Email") }, modifier = Modifier.fillMaxWidth())

        Button(
            onClick = {
                onSaveProfile(profile.copy(displayName = displayName, phone = phone, smartPayId = smartPayId))
            },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Save Profile")
        }
    }
}

@Composable
fun SettingsScreen(
    profile: UserProfile,
    onSaveSettings: (UserProfile) -> Unit,
    onSignOut: () -> Unit
) {
    var dailyLimit by remember(profile.dailyLimit) { mutableStateOf(profile.dailyLimit.toFloat()) }
    var biometricLock by remember(profile.biometricLock) { mutableStateOf(profile.biometricLock) }
    var darkMode by remember(profile.darkMode) { mutableStateOf(profile.darkMode) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text("Settings", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        Text("Daily Simulated Limit: ${formatInr(dailyLimit.toDouble())}", fontWeight = FontWeight.SemiBold)
        Slider(value = dailyLimit, onValueChange = { dailyLimit = it }, valueRange = 1000f..100000f)

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Simulated Confirmation Lock")
            Switch(checked = biometricLock, onCheckedChange = { biometricLock = it })
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Dark Theme")
            Switch(checked = darkMode, onCheckedChange = { darkMode = it })
        }

        Button(
            onClick = {
                onSaveSettings(
                    profile.copy(
                        dailyLimit = dailyLimit.toDouble(),
                        biometricLock = biometricLock,
                        darkMode = darkMode
                    )
                )
            },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Save Settings")
        }

        OutlinedButton(
            onClick = onSignOut,
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Sign Out")
        }
    }
}

@Composable
fun SupportAiFaqScreen(
    profile: UserProfile,
    onAskAi: suspend (String) -> String
) {
    val scope = rememberCoroutineScope()
    var question by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    val messages = remember {
        mutableStateListOf(
            FaqChatMessage(
                id = "init",
                isUser = false,
                text = "Ask SmartPay AI Support about simulated wallet transfers, QR codes, utility bills, or transaction failures."
            )
        )
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Help & AI FAQ Assistant", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        LazyColumn(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(messages, key = { it.id }) { msg ->
                Card(
                    colors = CardDefaults.cardColors(
                        containerColor = if (msg.isUser) SmartPayBlue else MaterialTheme.colorScheme.surfaceVariant
                    ),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = msg.text,
                        color = if (msg.isUser) androidx.compose.ui.graphics.Color.White else MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.padding(12.dp)
                    )
                }
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            OutlinedTextField(
                value = question,
                onValueChange = { question = it },
                placeholder = { Text("Ask SmartPay FAQ...") },
                modifier = Modifier.weight(1f)
            )
            Button(
                enabled = !busy && question.isNotBlank(),
                onClick = {
                    val q = question.trim()
                    question = ""
                    messages.add(FaqChatMessage("u_${System.currentTimeMillis()}", true, q))
                    busy = true
                    scope.launch {
                        val answer = try {
                            onAskAi(q)
                        } catch (e: Exception) {
                            e.message ?: "Unable to reach AI FAQ assistant."
                        }
                        messages.add(FaqChatMessage("a_${System.currentTimeMillis()}", false, answer))
                        busy = false
                    }
                }
            ) {
                Text(if (busy) "..." else "Ask")
            }
        }
    }
}

@Composable
fun DthRechargeScreen(
    onRechargeDth: (operator: String, subscriberId: String, amount: Double, packDesc: String) -> Unit
) {
    var operator by remember { mutableStateOf("SkyPlay HD (Demo)") }
    var subscriberId by remember { mutableStateOf("1094827512") }
    val packs = listOf(
        Triple(289.0, "140+ Channels · 1 Month", "Essential regional & news"),
        Triple(449.0, "240+ HD Channels · 1 Month", "Family HD sports & cinema"),
        Triple(1249.0, "240+ HD Channels · 3 Months", "Quarterly HD value pack")
    )
    var selected by remember { mutableStateOf(packs[1]) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("DTH Recharge Demo", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        OutlinedTextField(value = operator, onValueChange = { operator = it }, label = { Text("Demo DTH Operator") }, modifier = Modifier.fillMaxWidth())
        OutlinedTextField(value = subscriberId, onValueChange = { subscriberId = it }, label = { Text("Subscriber ID") }, modifier = Modifier.fillMaxWidth())

        packs.forEach { pack ->
            OutlinedCard(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { selected = pack }
            ) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(pack.second, fontWeight = FontWeight.SemiBold)
                        Text(pack.third, style = MaterialTheme.typography.bodySmall)
                    }
                    Text(formatInr(pack.first), color = SmartPayBlue, fontWeight = FontWeight.Bold)
                }
            }
        }

        Button(
            onClick = { onRechargeDth(operator, subscriberId, selected.first, selected.second) },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Simulate DTH Recharge ${formatInr(selected.first)}")
        }
    }
}

@Composable
fun BankTransferScreen(
    onBankTransfer: (name: String, accountMasked: String, amount: Double, note: String) -> Unit
) {
    var holderName by remember { mutableStateOf("Academic Hostel Account (Demo)") }
    var accountNumber by remember { mutableStateOf("402910008812") }
    var ifsc by remember { mutableStateOf("NDBK0001042") }
    var amount by remember { mutableStateOf("1500") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Bank Transfer (Simulation Only)", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        Text("Educational simulation only — no real bank network connected.", style = MaterialTheme.typography.bodySmall)
        OutlinedTextField(value = holderName, onValueChange = { holderName = it }, label = { Text("Demo Account Holder") }, modifier = Modifier.fillMaxWidth())
        OutlinedTextField(value = accountNumber, onValueChange = { accountNumber = it }, label = { Text("Demo Account Number") }, modifier = Modifier.fillMaxWidth())
        OutlinedTextField(value = ifsc, onValueChange = { ifsc = it }, label = { Text("Demo IFSC Code") }, modifier = Modifier.fillMaxWidth())
        OutlinedTextField(value = amount, onValueChange = { amount = it }, label = { Text("Amount (INR)") }, modifier = Modifier.fillMaxWidth())

        Button(
            onClick = {
                val masked = "ACCT-${accountNumber.takeLast(4)} (${ifsc.uppercase()})"
                onBankTransfer(holderName, masked, amount.toDoubleOrNull() ?: 0.0, "Simulated bank transfer")
            },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Simulate Bank Transfer")
        }
    }
}

@Composable
fun OffersScreen(
    onClaimCashback: (title: String, offerId: String, amount: Double) -> Unit
) {
    val offers = listOf(
        Triple("Scan & Pay Welcome Bonus", "offer_qr_cashback", 75.0),
        Triple("Prepaid Mobile & DTH Cashback", "offer_recharge_bonus", 50.0),
        Triple("Zero-Fee Utility Bill Credit", "offer_utility_bonus", 125.0)
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Offers & Demo Rewards", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        offers.forEach { (title, id, reward) ->
            OutlinedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(16.dp)) {
                Row(
                    modifier = Modifier.padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(title, fontWeight = FontWeight.SemiBold)
                        Text("Simulated cashback: +${formatInr(reward)}", style = MaterialTheme.typography.bodySmall, color = SmartPayBlue)
                    }
                    Button(onClick = { onClaimCashback(title, id, reward) }) {
                        Text("Claim")
                    }
                }
            }
        }
    }
}

