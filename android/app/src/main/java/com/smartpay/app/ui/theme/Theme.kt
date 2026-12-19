package com.smartpay.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val SmartPayBlue = Color(0xFF0066FF)
val SmartPayNavy = Color(0xFF0A2540)
val SmartPaySurfaceLight = Color(0xFFFFFFFF)
val SmartPayCanvasLight = Color(0xFFF8FAFC)
val SmartPaySuccess = Color(0xFF16A34A)
val SmartPayError = Color(0xFFE11D48)

private val LightColors = lightColorScheme(
    primary = SmartPayBlue,
    onPrimary = Color.White,
    secondary = SmartPayNavy,
    onSecondary = Color.White,
    background = SmartPayCanvasLight,
    onBackground = Color(0xFF0F172A),
    surface = SmartPaySurfaceLight,
    onSurface = Color(0xFF0F172A),
    surfaceVariant = Color(0xFFF1F5F9),
    outline = Color(0xFFE2E8F0)
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFF3B82F6),
    onPrimary = Color.White,
    secondary = Color(0xFF1E3A8A),
    onSecondary = Color.White,
    background = Color(0xFF020617),
    onBackground = Color(0xFFF8FAFC),
    surface = Color(0xFF0F172A),
    onSurface = Color(0xFFF8FAFC),
    surfaceVariant = Color(0xFF1E293B),
    outline = Color(0xFF334155)
)

@Composable
fun SmartPayTheme(
    darkTheme: Boolean = false,
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        content = content
    )
}
