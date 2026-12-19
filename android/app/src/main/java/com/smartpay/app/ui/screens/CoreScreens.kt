package com.smartpay.app.ui.screens

import android.graphics.Bitmap
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.google.zxing.BarcodeFormat
import com.google.zxing.qrcode.QRCodeWriter
import com.smartpay.app.model.SmartPayRoute
import com.smartpay.app.model.TransactionRecord
import com.smartpay.app.model.UserProfile
import com.smartpay.app.model.formatInr
import com.smartpay.app.ui.theme.SmartPayBlue
import com.smartpay.app.ui.theme.SmartPayError
import com.smartpay.app.ui.theme.SmartPayNavy
import com.smartpay.app.ui.theme.SmartPaySuccess

@Composable
fun AuthScreen(
    onCreateDemoProfile: (name: String, phone: String, handle: String, balance: Double) -> Unit,
    isLoading: Boolean,
    errorText: String?
) {
    var isRegisterMode by remember { mutableStateOf(false) }
    var name by remember { mutableStateOf("Ananya Verma") }
    var phone by remember { mutableStateOf("+91 98100 11223") }
    var handle by remember { mutableStateOf("ananya.demo") }
    var startingBalance by remember { mutableStateOf("12500") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        verticalArrangement = Arrangement.Center
    ) {
        Text(
            text = "SmartPay",
            style = MaterialTheme.typography.headlineLarge,
            fontWeight = FontWeight.ExtraBold,
            color = SmartPayBlue
        )
        Text(
            text = "Educational Digital Payment Prototype",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Spacer(Modifier.height(24.dp))

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            FilterChip(
                selected = !isRegisterMode,
                onClick = { isRegisterMode = false },
                label = { Text("Sign In") }
            )
            FilterChip(
                selected = isRegisterMode,
                onClick = { isRegisterMode = true },
                label = { Text("Create Demo Account") }
            )
        }
        Spacer(Modifier.height(16.dp))

        if (isRegisterMode) {
            OutlinedTextField(
                value = name,
                onValueChange = { name = it },
                label = { Text("Full Name") },
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(8.dp))
            OutlinedTextField(
                value = handle,
                onValueChange = { handle = it },
                label = { Text("SmartPay Handle (before @smartpay)") },
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(8.dp))
            OutlinedTextField(
                value = phone,
                onValueChange = { phone = it },
                label = { Text("Demo Mobile Number") },
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(8.dp))
            OutlinedTextField(
                value = startingBalance,
                onValueChange = { startingBalance = it },
                label = { Text("Starting Demo Balance (INR)") },
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(16.dp))
        }

        if (!errorText.isNullOrBlank()) {
            Text(text = errorText, color = SmartPayError, style = MaterialTheme.typography.bodySmall)
            Spacer(Modifier.height(8.dp))
        }

        Button(
            onClick = {
                val bal = startingBalance.toDoubleOrNull() ?: 12500.0
                onCreateDemoProfile(name, phone, handle, bal)
            },
            enabled = !isLoading,
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp),
            shape = RoundedCornerShape(14.dp)
        ) {
            Text(
                if (isLoading) "Connecting to Firebase..."
                else if (isRegisterMode) "Create Demo Account"
                else "Sign In with Firebase"
            )
        }
        Spacer(Modifier.height(16.dp))
        Text(
            text = "Disclaimer: Educational prototype only. No real bank accounts, UPI rails, OTPs, or cards are connected.",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}

@Composable
fun DashboardScreen(
    profile: UserProfile,
    transactions: List<TransactionRecord>,
    onNavigate: (SmartPayRoute) -> Unit,
    onSelectTransaction: (TransactionRecord) -> Unit
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = SmartPayBlue),
                shape = RoundedCornerShape(24.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Text(
                        text = "Demo Wallet Balance",
                        color = Color(0xFFDBEAFE),
                        style = MaterialTheme.typography.labelMedium
                    )
                    Spacer(Modifier.height(6.dp))
                    Text(
                        text = formatInr(profile.walletBalance),
                        color = Color.White,
                        style = MaterialTheme.typography.headlineLarge,
                        fontWeight = FontWeight.ExtraBold
                    )
                    Text(
                        text = "${profile.smartPayId} · Limit ${formatInr(profile.dailyLimit)}",
                        color = Color(0xFFBFDBFE),
                        style = MaterialTheme.typography.bodySmall
                    )
                    Spacer(Modifier.height(16.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Button(
                            onClick = { onNavigate(SmartPayRoute.SCANNER) },
                            colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = SmartPayBlue)
                        ) {
                            Text("Scan QR")
                        }
                        Button(
                            onClick = { onNavigate(SmartPayRoute.WALLET) },
                            colors = ButtonDefaults.buttonColors(containerColor = SmartPayNavy, contentColor = Color.White)
                        ) {
                            Text("Add Funds")
                        }
                    }
                }
            }
        }

        item {
            Text("Money Transfers", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(8.dp))
            val transfers = listOf(
                Triple("Scan QR", Icons.Default.QrCodeScanner, SmartPayRoute.SCANNER),
                Triple("Send Money", Icons.Default.ArrowUpward, SmartPayRoute.SEND),
                Triple("Receive", Icons.Default.QrCode, SmartPayRoute.RECEIVE),
                Triple("Bank (Sim)", Icons.Default.AccountBalance, SmartPayRoute.BANK_TRANSFER)
            )
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                transfers.forEach { (title, icon, route) ->
                    OutlinedCard(
                        modifier = Modifier
                            .weight(1f)
                            .clickable { onNavigate(route) },
                        shape = RoundedCornerShape(16.dp)
                    ) {
                        Column(
                            modifier = Modifier.padding(10.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Icon(icon, contentDescription = title, tint = SmartPayBlue)
                            Spacer(Modifier.height(6.dp))
                            Text(title, style = MaterialTheme.typography.labelSmall)
                        }
                    }
                }
            }
        }

        item {
            Text("Recharge & Bill Payments", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(8.dp))
            val utilities = listOf(
                Triple("Mobile", Icons.Default.PhoneAndroid, SmartPayRoute.RECHARGE),
                Triple("Electricity", Icons.Default.Bolt, SmartPayRoute.BILLS),
                Triple("DTH", Icons.Default.Tv, SmartPayRoute.DTH),
                Triple("AI FAQ", Icons.Default.SupportAgent, SmartPayRoute.SUPPORT)
            )
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                utilities.forEach { (title, icon, route) ->
                    OutlinedCard(
                        modifier = Modifier
                            .weight(1f)
                            .clickable { onNavigate(route) },
                        shape = RoundedCornerShape(16.dp)
                    ) {
                        Column(
                            modifier = Modifier.padding(10.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Icon(icon, contentDescription = title, tint = SmartPayBlue)
                            Spacer(Modifier.height(6.dp))
                            Text(title, style = MaterialTheme.typography.labelSmall)
                        }
                    }
                }
            }
        }

        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = SmartPayNavy),
                shape = RoundedCornerShape(20.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { onNavigate(SmartPayRoute.OFFERS) }
            ) {
                Column(modifier = Modifier.padding(18.dp)) {
                    Text(
                        text = "SmartPay Offers · Sandbox Cashback",
                        color = Color(0xFF93C5FD),
                        style = MaterialTheme.typography.labelMedium
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = "Earn up to ₹350 in simulated demo cashback on QR, DTH & bills.",
                        color = Color.White,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Recent Transactions", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                TextButton(onClick = { onNavigate(SmartPayRoute.HISTORY) }) {
                    Text("Passbook")
                }
            }
        }

        items(transactions.take(5), key = { it.txId }) { tx ->
            TransactionRowItem(tx = tx, onClick = { onSelectTransaction(tx) })
        }
    }
}

@Composable
fun WalletScreen(
    profile: UserProfile,
    onTopUp: (Double) -> Unit
) {
    var amountText by remember { mutableStateOf("1000") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("Demo Wallet Balance", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        OutlinedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(20.dp)) {
            Column(modifier = Modifier.padding(20.dp)) {
                Text("Available Balance", style = MaterialTheme.typography.labelMedium)
                Text(
                    text = formatInr(profile.walletBalance),
                    style = MaterialTheme.typography.headlineMedium,
                    fontWeight = FontWeight.ExtraBold,
                    color = SmartPayBlue
                )
                Spacer(Modifier.height(12.dp))
                OutlinedTextField(
                    value = amountText,
                    onValueChange = { amountText = it },
                    label = { Text("Simulated Top-up Amount (INR)") },
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(12.dp))
                Button(
                    onClick = { onTopUp(amountText.toDoubleOrNull() ?: 1000.0) },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Add Simulated Funds")
                }
            }
        }
    }
}

@Composable
fun SendMoneyScreen(
    profile: UserProfile,
    onSendMoney: (name: String, handle: String, amount: Double, note: String, forceFail: Boolean) -> Unit
) {
    var name by remember { mutableStateOf("Riya Patel") }
    var handle by remember { mutableStateOf("riya.patel@smartpay") }
    var amount by remember { mutableStateOf("500") }
    var note by remember { mutableStateOf("") }
    var forceFail by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Send Money", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        Text("Available Demo Balance: ${formatInr(profile.walletBalance)}", style = MaterialTheme.typography.bodySmall)
        OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Recipient Name") }, modifier = Modifier.fillMaxWidth())
        OutlinedTextField(value = handle, onValueChange = { handle = it }, label = { Text("SmartPay Handle") }, modifier = Modifier.fillMaxWidth())
        OutlinedTextField(value = amount, onValueChange = { amount = it }, label = { Text("Amount (INR)") }, modifier = Modifier.fillMaxWidth())
        OutlinedTextField(value = note, onValueChange = { note = it }, label = { Text("Note (Optional)") }, modifier = Modifier.fillMaxWidth())

        Row(verticalAlignment = Alignment.CenterVertically) {
            Checkbox(checked = forceFail, onCheckedChange = { forceFail = it })
            Text("Simulate failed transaction", style = MaterialTheme.typography.bodySmall)
        }

        Button(
            onClick = {
                onSendMoney(name, handle, amount.toDoubleOrNull() ?: 0.0, note, forceFail)
            },
            modifier = Modifier
                .fillMaxWidth()
                .height(50.dp)
        ) {
            Text("Simulate Send Money")
        }
    }
}

@Composable
fun ReceiveMoneyScreen(
    profile: UserProfile,
    onSimulateReceive: (Double) -> Unit
) {
    var requestAmount by remember { mutableStateOf("") }
    val qrUri = remember(profile.smartPayId, requestAmount) {
        val amt = requestAmount.toDoubleOrNull()
        if (amt != null && amt > 0) "smartpay://pay?pa=${profile.smartPayId}&pn=${profile.displayName}&am=$amt"
        else "smartpay://pay?pa=${profile.smartPayId}&pn=${profile.displayName}"
    }
    val bitmap = remember(qrUri) { generateQrBitmap(qrUri, 512) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("Receive Money", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        Text(profile.smartPayId, color = SmartPayBlue, fontWeight = FontWeight.SemiBold)
        bitmap?.let {
            Image(
                bitmap = it.asImageBitmap(),
                contentDescription = "SmartPay Receive QR Code",
                modifier = Modifier
                    .size(220.dp)
                    .background(Color.White, RoundedCornerShape(16.dp))
                    .padding(12.dp)
            )
        }
        OutlinedTextField(
            value = requestAmount,
            onValueChange = { requestAmount = it },
            label = { Text("Optional Request Amount (INR)") },
            modifier = Modifier.fillMaxWidth()
        )
        Button(
            onClick = { onSimulateReceive(requestAmount.toDoubleOrNull() ?: 500.0) },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Simulate Incoming Credit")
        }
    }
}

@Composable
fun ScannerDemoScreen(
    onQrPay: (merchantName: String, merchantHandle: String, amount: Double) -> Unit
) {
    val samples = listOf(
        Triple("Campus Coffee Bar", "coffee.campus@smartpay", 145.0),
        Triple("University Book Depot", "books.depot@smartpay", 420.0),
        Triple("Metro Transit Pass", "metro.demo@smartpay", 200.0)
    )
    var selected by remember { mutableStateOf(samples[0]) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("QR Code Scanner Demo", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(180.dp)
                .background(SmartPayNavy, RoundedCornerShape(20.dp)),
            contentAlignment = Alignment.Center
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Icon(Icons.Default.QrCodeScanner, contentDescription = null, tint = Color.White, modifier = Modifier.size(48.dp))
                Spacer(Modifier.height(8.dp))
                Text("Simulated Viewfinder Ready", color = Color.White)
            }
        }
        Text("Sample Merchant QR Standees", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
        samples.forEach { sample ->
            OutlinedCard(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { selected = sample }
            ) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(sample.first, fontWeight = FontWeight.SemiBold)
                        Text(sample.second, style = MaterialTheme.typography.bodySmall)
                    }
                    Text(formatInr(sample.third), color = SmartPayBlue, fontWeight = FontWeight.Bold)
                }
            }
        }
        Button(
            onClick = { onQrPay(selected.first, selected.second, selected.third) },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Pay ${formatInr(selected.third)} to ${selected.first}")
        }
    }
}

@Composable
fun TransactionRowItem(tx: TransactionRecord, onClick: () -> Unit) {
    val isSuccess = tx.status == "success"
    val isCredit = tx.direction == "credit"
    OutlinedCard(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(14.dp)
    ) {
        Row(
            modifier = Modifier.padding(14.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(tx.counterpartyName, fontWeight = FontWeight.SemiBold)
                Text(
                    "${tx.category} · ${tx.txId}",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            Column(horizontalAlignment = Alignment.End) {
                Text(
                    text = "${if (isCredit) "+" else "-"}${formatInr(tx.amount)}",
                    fontWeight = FontWeight.Bold,
                    color = when {
                        !isSuccess -> SmartPayError
                        isCredit -> SmartPaySuccess
                        else -> MaterialTheme.colorScheme.onSurface
                    }
                )
                Text(
                    text = if (isSuccess) "Success" else "Failed",
                    style = MaterialTheme.typography.labelSmall,
                    color = if (isSuccess) SmartPaySuccess else SmartPayError
                )
            }
        }
    }
}

private fun generateQrBitmap(content: String, sizePx: Int): Bitmap? {
    return try {
        val bitMatrix = QRCodeWriter().encode(content, BarcodeFormat.QR_CODE, sizePx, sizePx)
        val bmp = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.RGB_565)
        for (x in 0 until sizePx) {
            for (y in 0 until sizePx) {
                bmp.setPixel(
                    x,
                    y,
                    if (bitMatrix[x, y]) android.graphics.Color.BLACK else android.graphics.Color.WHITE
                )
            }
        }
        bmp
    } catch (_: Exception) {
        null
    }
}
