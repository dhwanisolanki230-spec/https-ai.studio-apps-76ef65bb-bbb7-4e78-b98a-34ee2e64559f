package com.smartpay.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.smartpay.app.data.SmartPayRepository
import com.smartpay.app.model.SmartPayRoute
import com.smartpay.app.model.TransactionRecord
import com.smartpay.app.model.UserProfile
import com.smartpay.app.model.formatInr
import com.smartpay.app.ui.screens.*
import com.smartpay.app.ui.theme.SmartPayBlue
import com.smartpay.app.ui.theme.SmartPayTheme
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val repository = SmartPayRepository()
        setContent {
            SmartPayAndroidRoot(repository)
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SmartPayAndroidRoot(repository: SmartPayRepository) {
    val navController = rememberNavController()
    val scope = rememberCoroutineScope()

    var currentUser by remember { mutableStateOf(repository.auth.currentUser) }
    var profile by remember { mutableStateOf<UserProfile?>(null) }
    var transactions by remember { mutableStateOf<List<TransactionRecord>>(emptyList()) }
    var receiptToShow by remember { mutableStateOf<TransactionRecord?>(null) }
    var authError by remember { mutableStateOf<String?>(null) }
    var authLoading by remember { mutableStateOf(false) }

    DisposableEffect(currentUser?.uid) {
        val uid = currentUser?.uid
        if (uid == null) {
            onDispose { }
        } else {
            val profileReg = repository.observeProfile(uid) { profile = it }
            val txReg = repository.observeTransactions(uid) { transactions = it }
            onDispose {
                profileReg.remove()
                txReg.remove()
            }
        }
    }

    val currentProfile = profile
    val backStackEntry by navController.currentBackStackEntryAsState()
    val activeRoute = backStackEntry?.destination?.route ?: SmartPayRoute.AUTH.route

    SmartPayTheme(darkTheme = currentProfile?.darkMode ?: false) {
        if (currentUser == null || currentProfile == null) {
            AuthScreen(
                isLoading = authLoading,
                errorText = authError,
                onCreateDemoProfile = { name, phone, handle, balance ->
                    scope.launch {
                        authLoading = true
                        authError = null
                        try {
                            val user = repository.auth.currentUser
                            if (user == null) {
                                authError = "Sign in with Google Credential Manager before creating your Firestore demo profile."
                            } else {
                                profile = repository.ensureOrCreateProfile(name, phone, handle, balance)
                                currentUser = user
                            }
                        } catch (e: Exception) {
                            authError = e.message
                        } finally {
                            authLoading = false
                        }
                    }
                }
            )
        } else {
            val bottomTabs = listOf(
                SmartPayRoute.DASHBOARD to Icons.Default.Home,
                SmartPayRoute.HISTORY to Icons.Default.Book,
                SmartPayRoute.OFFERS to Icons.Default.CardGiftcard,
                SmartPayRoute.PROFILE to Icons.Default.Person
            )

            Scaffold(
                topBar = {
                    TopAppBar(
                        colors = TopAppBarDefaults.topAppBarColors(
                            containerColor = SmartPayBlue,
                            titleContentColor = Color.White,
                            navigationIconContentColor = Color.White,
                            actionIconContentColor = Color.White
                        ),
                        title = {
                            val title = if (activeRoute == SmartPayRoute.DASHBOARD.route) {
                                "SmartPay"
                            } else {
                                SmartPayRoute.entries.find { it.route == activeRoute }?.label ?: "SmartPay"
                            }
                            Text(title)
                        },
                        navigationIcon = {
                            if (activeRoute != SmartPayRoute.DASHBOARD.route) {
                                IconButton(onClick = { navController.popBackStack() }) {
                                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                                }
                            }
                        },
                        actions = {
                            IconButton(onClick = { navController.navigate(SmartPayRoute.SCANNER.route) }) {
                                Icon(Icons.Default.QrCodeScanner, contentDescription = "Scan QR")
                            }
                            IconButton(onClick = { navController.navigate(SmartPayRoute.SETTINGS.route) }) {
                                Icon(Icons.Default.Settings, contentDescription = "Settings")
                            }
                        }
                    )
                },
                bottomBar = {
                    NavigationBar {
                        bottomTabs.forEach { (route, icon) ->
                            NavigationBarItem(
                                selected = activeRoute == route.route,
                                onClick = {
                                    navController.navigate(route.route) {
                                        launchSingleTop = true
                                    }
                                },
                                icon = { Icon(icon, contentDescription = route.label) },
                                label = { Text(route.label) }
                            )
                        }
                    }
                }
            ) { innerPadding ->
                Box(modifier = Modifier.padding(innerPadding)) {
                    NavHost(
                        navController = navController,
                        startDestination = SmartPayRoute.DASHBOARD.route
                    ) {
                        composable(SmartPayRoute.DASHBOARD.route) {
                            DashboardScreen(
                                profile = currentProfile,
                                transactions = transactions,
                                onNavigate = { dest -> navController.navigate(dest.route) },
                                onSelectTransaction = { receiptToShow = it }
                            )
                        }
                        composable(SmartPayRoute.WALLET.route) {
                            WalletScreen(
                                profile = currentProfile,
                                onTopUp = { amt ->
                                    scope.launch {
                                        val res = repository.simulatePayment(
                                            profile = currentProfile,
                                            type = "topup",
                                            direction = "credit",
                                            amount = amt,
                                            counterpartyName = "SmartPay Demo Faucet",
                                            counterpartyHandle = "faucet.demo@smartpay",
                                            category = "Wallet Top-up"
                                        )
                                        receiptToShow = res.transaction
                                    }
                                }
                            )
                        }
                        composable(SmartPayRoute.SEND.route) {
                            SendMoneyScreen(
                                profile = currentProfile,
                                onSendMoney = { name, handle, amt, note, forceFail ->
                                    scope.launch {
                                        val res = repository.simulatePayment(
                                            profile = currentProfile,
                                            type = "send",
                                            direction = "debit",
                                            amount = amt,
                                            counterpartyName = name,
                                            counterpartyHandle = handle,
                                            category = "Peer Transfer",
                                            note = note,
                                            forceFailure = forceFail
                                        )
                                        receiptToShow = res.transaction
                                    }
                                }
                            )
                        }
                        composable(SmartPayRoute.RECEIVE.route) {
                            ReceiveMoneyScreen(
                                profile = currentProfile,
                                onSimulateReceive = { amt ->
                                    scope.launch {
                                        val res = repository.simulatePayment(
                                            profile = currentProfile,
                                            type = "receive",
                                            direction = "credit",
                                            amount = amt,
                                            counterpartyName = "Demo Peer",
                                            counterpartyHandle = "peer.sender@smartpay",
                                            category = "Received Payment"
                                        )
                                        receiptToShow = res.transaction
                                    }
                                }
                            )
                        }
                        composable(SmartPayRoute.SCANNER.route) {
                            ScannerDemoScreen(
                                onQrPay = { merchantName, merchantHandle, amt ->
                                    scope.launch {
                                        val res = repository.simulatePayment(
                                            profile = currentProfile,
                                            type = "qr_pay",
                                            direction = "debit",
                                            amount = amt,
                                            counterpartyName = merchantName,
                                            counterpartyHandle = merchantHandle,
                                            category = "QR Payment"
                                        )
                                        receiptToShow = res.transaction
                                    }
                                }
                            )
                        }
                        composable(SmartPayRoute.RECHARGE.route) {
                            RechargeScreen(
                                onRecharge = { mobile, operator, amt, planDesc ->
                                    scope.launch {
                                        val res = repository.simulatePayment(
                                            profile = currentProfile,
                                            type = "recharge",
                                            direction = "debit",
                                            amount = amt,
                                            counterpartyName = operator,
                                            counterpartyHandle = mobile,
                                            category = "Mobile Recharge",
                                            note = planDesc
                                        )
                                        receiptToShow = res.transaction
                                    }
                                }
                            )
                        }
                        composable(SmartPayRoute.BILLS.route) {
                            BillsScreen(
                                onPayBill = { billType, provider, consumerId, amt ->
                                    scope.launch {
                                        val res = repository.simulatePayment(
                                            profile = currentProfile,
                                            type = billType,
                                            direction = "debit",
                                            amount = amt,
                                            counterpartyName = provider,
                                            counterpartyHandle = consumerId,
                                            category = if (billType == "electricity") "Electricity Bill" else "Water Bill"
                                        )
                                        receiptToShow = res.transaction
                                    }
                                }
                            )
                        }
                        composable(SmartPayRoute.HISTORY.route) {
                            HistoryScreen(
                                transactions = transactions,
                                onSelectTransaction = { receiptToShow = it }
                            )
                        }
                        composable(SmartPayRoute.DTH.route) {
                            DthRechargeScreen(
                                onRechargeDth = { operator, subId, amt, desc ->
                                    scope.launch {
                                        val res = repository.simulatePayment(
                                            profile = currentProfile,
                                            type = "dth",
                                            direction = "debit",
                                            amount = amt,
                                            counterpartyName = operator,
                                            counterpartyHandle = subId,
                                            category = "DTH Recharge",
                                            note = desc
                                        )
                                        receiptToShow = res.transaction
                                    }
                                }
                            )
                        }
                        composable(SmartPayRoute.BANK_TRANSFER.route) {
                            BankTransferScreen(
                                onBankTransfer = { name, acct, amt, note ->
                                    scope.launch {
                                        val res = repository.simulatePayment(
                                            profile = currentProfile,
                                            type = "bank_transfer",
                                            direction = "debit",
                                            amount = amt,
                                            counterpartyName = name,
                                            counterpartyHandle = acct,
                                            category = "Bank Transfer (Sim)",
                                            note = note
                                        )
                                        receiptToShow = res.transaction
                                    }
                                }
                            )
                        }
                        composable(SmartPayRoute.OFFERS.route) {
                            OffersScreen(
                                onClaimCashback = { title, offerId, reward ->
                                    scope.launch {
                                        val res = repository.simulatePayment(
                                            profile = currentProfile,
                                            type = "cashback",
                                            direction = "credit",
                                            amount = reward,
                                            counterpartyName = "SmartPay Offer: $title",
                                            counterpartyHandle = offerId,
                                            category = "Cashback Reward"
                                        )
                                        receiptToShow = res.transaction
                                    }
                                }
                            )
                        }
                        composable(SmartPayRoute.PROFILE.route) {
                            ProfileScreen(
                                profile = currentProfile,
                                onSaveProfile = { updated ->
                                    scope.launch { repository.updateProfileSettings(updated) }
                                }
                            )
                        }
                        composable(SmartPayRoute.SETTINGS.route) {
                            SettingsScreen(
                                profile = currentProfile,
                                onSaveSettings = { updated ->
                                    scope.launch { repository.updateProfileSettings(updated) }
                                },
                                onSignOut = {
                                    repository.auth.signOut()
                                    currentUser = null
                                    profile = null
                                }
                            )
                        }
                        composable(SmartPayRoute.SUPPORT.route) {
                            SupportAiFaqScreen(
                                profile = currentProfile,
                                onAskAi = { q -> repository.askFaqAssistant(q, currentProfile) }
                            )
                        }
                    }
                }
            }
        }

        receiptToShow?.let { tx ->
            AlertDialog(
                onDismissRequest = { receiptToShow = null },
                title = {
                    Text(if (tx.status == "success") "Simulated Payment Success" else "Simulated Payment Failed")
                },
                text = {
                    Text(
                        "TX ID: ${tx.txId}\nCounterparty: ${tx.counterpartyName}\nAmount: ${formatInr(tx.amount)}\nBalance After: ${formatInr(tx.balanceAfter)}" +
                            if (tx.failureReason.isNotBlank()) "\nReason: ${tx.failureReason}" else ""
                    )
                },
                confirmButton = {
                    TextButton(onClick = { receiptToShow = null }) {
                        Text("Done")
                    }
                }
            )
        }
    }
}
