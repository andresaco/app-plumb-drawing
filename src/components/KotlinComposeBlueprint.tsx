import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, ExternalLink } from 'lucide-react';

interface KotlinFileSpec {
  id: string;
  fileName: string;
  packageHint: string;
  summary: string;
  code: string;
}

const KOTLIN_FILES: KotlinFileSpec[] = [
  {
    id: 'state',
    fileName: 'PlumbUiState.kt',
    packageHint: 'com.plumb.studio.model',
    summary:
      'Estado inmutable con coordenadas normalizadas (0f..1f) para que rejillas e inclinaciones se mantengan alineadas al rotar la pantalla o cambiar de densidad.',
    code: `package com.plumb.studio.model

import android.net.Uri
import androidx.compose.runtime.Immutable
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import kotlin.math.hypot

const val MAX_SEGMENTS = 3

@Immutable
data class GridOptions(
    val quadrants: Boolean = true,
    val ruleOfThirds: Boolean = false,
    val diagonals: Boolean = false,
    val color: Color = Color.White,
    val opacity: Float = 0.65f,
    val strokeWidthDp: Float = 1.25f
)

@Immutable
data class InclinationLine(
    val id: String,
    val start: Offset, // Normalizado [0f..1f] respecto a la imagen
    val end: Offset,   // Normalizado [0f..1f] respecto a la imagen
    val color: Color = Color(0xFFCCFF00), // Lima eléctrico chillón
    val extended: Boolean = true,
    val showGuides: Boolean = false
) {
    fun pixelLength(imageWidth: Float, imageHeight: Float): Float {
        val dx = (end.x - start.x) * imageWidth
        val dy = (end.y - start.y) * imageHeight
        return hypot(dx, dy)
    }

    fun ratioAgainst(base: InclinationLine, imageWidth: Float, imageHeight: Float): Float {
        val baseLen = base.pixelLength(imageWidth, imageHeight)
        if (baseLen <= 0.0001f) return 1f
        return pixelLength(imageWidth, imageHeight) / baseLen
    }
}

@Immutable
data class EncajeUiState(
    val selectedImageUri: Uri? = null,
    val grid: GridOptions = GridOptions(),
    val lines: List<InclinationLine> = emptyList(),
    val baseLineId: String? = null,
    val pendingStart: Offset? = null,
    val activeLineColor: Color = Color(0xFFCCFF00),
    val extendedByDefault: Boolean = true,
    val showGuidesByDefault: Boolean = false,
    val grayscale: Boolean = false,
    val flipHorizontal: Boolean = false
)

val VividNeonPalette = listOf(
    Color(0xFFCCFF00), // Lima eléctrico
    Color(0xFFFF007A), // Magenta neón
    Color(0xFF00F5FF), // Cian eléctrico
    Color(0xFFFF5500)  // Naranja flúor
)
`,
  },
  {
    id: 'canvas',
    fileName: 'PlumbCanvas.kt',
    packageHint: 'com.plumb.studio.ui.canvas',
    summary:
      'Lienzo Compose con AsyncImage (Coil), zoom por gestos y Canvas superpuesto con precisión de píxel, detección táctil de 2 puntos y arrastre de extremos.',
    code: `package com.plumb.studio.ui.canvas

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.rememberTransformableState
import androidx.compose.foundation.gestures.transformable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import coil3.compose.AsyncImage
import com.plumb.studio.model.EncajeUiState
import com.plumb.studio.model.InclinationLine
import kotlin.math.hypot

@Composable
fun EncajeCanvas(
    state: EncajeUiState,
    onPlacePoint: (Offset) -> Unit,
    onDragEndpoint: (lineId: String, isStart: Boolean, newNormalized: Offset) -> Unit,
    modifier: Modifier = Modifier
) {
    var naturalAspect by remember(state.selectedImageUri) { mutableFloatStateOf(3f / 4f) }
    var zoom by remember(state.selectedImageUri) { mutableFloatStateOf(1f) }
    var pan by remember(state.selectedImageUri) { mutableStateOf(Offset.Zero) }

    val transformableState = rememberTransformableState { zoomChange, panChange, _ ->
        val nextZoom = (zoom * zoomChange).coerceIn(1f, 5f)
        zoom = nextZoom
        pan = if (nextZoom <= 1.01f) Offset.Zero else pan + panChange
    }

    BoxWithConstraints(
        modifier = modifier
            .fillMaxSize()
            .background(Color(0xFF0B0B0D))
            .transformable(state = transformableState),
        contentAlignment = Alignment.Center
    ) {
        val density = LocalDensity.current
        val availW = constraints.maxWidth.toFloat()
        val availH = constraints.maxHeight.toFloat()
        val availAspect = availW / availH.coerceAtLeast(1f)

        val (fitW, fitH) = if (naturalAspect > availAspect) {
            availW to (availW / naturalAspect)
        } else {
            (availH * naturalAspect) to availH
        }

        val boxWidthDp = with(density) { fitW.toDp() }
        val boxHeightDp = with(density) { fitH.toDp() }

        var draggingTarget by remember { mutableStateOf<Pair<String, Boolean>?>(null) }

        Box(
            modifier = Modifier
                .size(boxWidthDp, boxHeightDp)
                .graphicsLayer {
                    scaleX = zoom
                    scaleY = zoom
                    translationX = pan.x
                    translationY = pan.y
                }
        ) {
            if (state.selectedImageUri != null) {
                AsyncImage(
                    model = state.selectedImageUri,
                    contentDescription = "Imagen de referencia para encaje",
                    contentScale = ContentScale.FillBounds,
                    colorFilter = if (state.grayscale) {
                        ColorFilter.colorMatrix(ColorMatrix().apply { setToSaturation(0f) })
                    } else null,
                    onSuccess = { success ->
                        val w = success.painter.intrinsicSize.width
                        val h = success.painter.intrinsicSize.height
                        if (w > 0f && h > 0f) naturalAspect = w / h
                    },
                    modifier = Modifier
                        .fillMaxSize()
                        .graphicsLayer {
                            scaleX = if (state.flipHorizontal) -1f else 1f
                        }
                )
            }

            Canvas(
                modifier = Modifier
                    .fillMaxSize()
                    .pointerInput(state.flipHorizontal, fitW, fitH) {
                        detectTapGestures { tapPx ->
                            val rawX = (tapPx.x / fitW).coerceIn(0f, 1f)
                            val nx = if (state.flipHorizontal) 1f - rawX else rawX
                            val ny = (tapPx.y / fitH).coerceIn(0f, 1f)
                            onPlacePoint(Offset(nx, ny))
                        }
                    }
                    .pointerInput(state.lines, state.flipHorizontal, fitW, fitH) {
                        val hitRadiusPx = 32.dp.toPx()
                        detectDragGestures(
                            onDragStart = { startPx ->
                                draggingTarget = findNearestHandle(
                                    lines = state.lines,
                                    touchPx = startPx,
                                    w = fitW,
                                    h = fitH,
                                    flipped = state.flipHorizontal,
                                    radiusPx = hitRadiusPx
                                )
                            },
                            onDragEnd = { draggingTarget = null },
                            onDragCancel = { draggingTarget = null },
                            onDrag = { change, _ ->
                                val target = draggingTarget ?: return@detectDragGestures
                                change.consume()
                                val rawX = (change.position.x / fitW).coerceIn(0f, 1f)
                                val nx = if (state.flipHorizontal) 1f - rawX else rawX
                                val ny = (change.position.y / fitH).coerceIn(0f, 1f)
                                onDragEndpoint(target.first, target.second, Offset(nx, ny))
                            }
                        )
                    }
            ) {
                drawEncajeGrids(state)
                drawInclinationLines(state)
            }
        }
    }
}

private fun DrawScope.drawEncajeGrids(state: EncajeUiState) {
    val g = state.grid
    val gridColor = g.color.copy(alpha = g.opacity)
    val strokePx = g.strokeWidthDp.dp.toPx()

    if (g.quadrants) {
        val quarterColor = g.color.copy(alpha = g.opacity * 0.58f)
        val quarterStroke = strokePx * 0.8f
        listOf(0.25f, 0.75f).forEach { ratio ->
            drawLine(quarterColor, Offset(size.width * ratio, 0f), Offset(size.width * ratio, size.height), quarterStroke)
            drawLine(quarterColor, Offset(0f, size.height * ratio), Offset(size.width, size.height * ratio), quarterStroke)
        }
        drawLine(gridColor, Offset(size.width * 0.5f, 0f), Offset(size.width * 0.5f, size.height), strokePx)
        drawLine(gridColor, Offset(0f, size.height * 0.5f), Offset(size.width, size.height * 0.5f), strokePx)
    }

    if (g.ruleOfThirds) {
        listOf(1f / 3f, 2f / 3f).forEach { ratio ->
            drawLine(gridColor, Offset(size.width * ratio, 0f), Offset(size.width * ratio, size.height), strokePx)
            drawLine(gridColor, Offset(0f, size.height * ratio), Offset(size.width, size.height * ratio), strokePx)
        }
    }

    if (g.diagonals) {
        val dash = PathEffect.dashPathEffect(floatArrayOf(16f, 12f), 0f)
        drawLine(gridColor, Offset.Zero, Offset(size.width, size.height), strokePx, pathEffect = dash)
        drawLine(gridColor, Offset(size.width, 0f), Offset(0f, size.height), strokePx, pathEffect = dash)
    }
}

private fun DrawScope.drawInclinationLines(state: EncajeUiState) {
    fun toPx(norm: Offset): Offset {
        val vx = if (state.flipHorizontal) 1f - norm.x else norm.x
        return Offset(vx * size.width, norm.y * size.height)
    }

    val casingPx = 5.dp.toPx()
    val corePx = 2.6.dp.toPx()
    val handleOuterPx = 7.dp.toPx()
    val handleInnerPx = 3.5.dp.toPx()

    state.lines.forEach { line ->
        val p1 = toPx(line.start)
        val p2 = toPx(line.end)

        if (line.showGuides) {
            val guideDash = PathEffect.dashPathEffect(floatArrayOf(12f, 10f), 0f)
            val guideColor = Color.White.copy(alpha = 0.5f)
            drawLine(guideColor, Offset(0f, p1.y), Offset(size.width, p1.y), 1.dp.toPx(), pathEffect = guideDash)
            drawLine(guideColor, Offset(p1.x, 0f), Offset(p1.x, size.height), 1.dp.toPx(), pathEffect = guideDash)
        }

        // Contorno oscuro de contraste + trazo en color chillón
        drawLine(Color.Black.copy(alpha = 0.85f), p1, p2, casingPx, cap = StrokeCap.Round)
        drawLine(line.color, p1, p2, corePx, cap = StrokeCap.Round)

        listOf(p1, p2).forEach { pt ->
            drawCircle(Color(0xFF0E0E10), radius = handleOuterPx, center = pt)
            drawCircle(line.color, radius = handleInnerPx, center = pt)
        }
    }

    // Punto 1 pendiente de completar
    state.pendingStart?.let { start ->
        val p1 = toPx(start)
        drawCircle(Color(0xFF0E0E10), radius = handleOuterPx, center = p1)
        drawCircle(state.activeLineColor, radius = handleInnerPx, center = p1)
    }
}

private fun findNearestHandle(
    lines: List<InclinationLine>,
    touchPx: Offset,
    w: Float,
    h: Float,
    flipped: Boolean,
    radiusPx: Float
): Pair<String, Boolean>? {
    var best: Pair<String, Boolean>? = null
    var bestDist = radiusPx
    for (line in lines) {
        val candidates = listOf(true to line.start, false to line.end)
        for ((isStart, pt) in candidates) {
            val px = (if (flipped) 1f - pt.x else pt.x) * w
            val py = pt.y * h
            val d = hypot(touchPx.x - px, touchPx.y - py)
            if (d < bestDist) {
                bestDist = d
                best = line.id to isStart
            }
        }
    }
    return best
}
`,
  },
  {
    id: 'screen',
    fileName: 'PlumbScreen.kt',
    packageHint: 'com.plumb.studio.ui',
    summary:
      'Pantalla Material 3 de Plumb con selector nativo Android Photo Picker (sin permisos de almacenamiento), barra inferior ergonómica y hojas de rejilla e inclinación.',
    code: `package com.plumb.studio.ui

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.plumb.studio.model.EncajeUiState
import com.plumb.studio.model.InclinationLine
import com.plumb.studio.model.MAX_SEGMENTS
import com.plumb.studio.model.VividNeonPalette
import com.plumb.studio.ui.canvas.EncajeCanvas
import java.util.UUID

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PlumbScreen() {
    var state by remember { mutableStateOf(EncajeUiState()) }
    var activeSheet by remember { mutableStateOf<String?>(null) }

    // Android Photo Picker oficial (Android 11+ y backport automático, sin permisos)
    val photoPicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri ->
        if (uri != null) {
            state = state.copy(selectedImageUri = uri, pendingStart = null)
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Plumb") },
                actions = {
                    FilledTonalButton(
                        onClick = {
                            photoPicker.launch(
                                PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                            )
                        }
                    ) {
                        Text("Cargar imagen")
                    }
                }
            )
        },
        bottomBar = {
            NavigationBar {
                NavigationBarItem(
                    selected = activeSheet == "grid",
                    onClick = { activeSheet = "grid" },
                    icon = { Icon(Icons.Outlined.GridOn, contentDescription = "Rejilla") },
                    label = { Text("Rejilla") }
                )
                NavigationBarItem(
                    selected = activeSheet == "inclination",
                    onClick = { activeSheet = "inclination" },
                    icon = { Icon(Icons.Outlined.Straighten, contentDescription = "Inclinación") },
                    label = { Text("Inclinación") }
                )
                NavigationBarItem(
                    selected = state.grayscale,
                    onClick = { state = state.copy(grayscale = !state.grayscale) },
                    icon = { Icon(Icons.Outlined.Contrast, contentDescription = "Monocromo") },
                    label = { Text("Grises") }
                )
            }
        }
    ) { padding ->
        EncajeCanvas(
            state = state,
            modifier = Modifier.padding(padding),
            onPlacePoint = { point ->
                if (state.lines.size >= MAX_SEGMENTS) return@EncajeCanvas
                val start = state.pendingStart
                if (start == null) {
                    state = state.copy(pendingStart = point)
                } else {
                    val nextColor = VividNeonPalette[state.lines.size % VividNeonPalette.size]
                    val newLine = InclinationLine(
                        id = UUID.randomUUID().toString(),
                        start = start,
                        end = point,
                        color = nextColor,
                        extended = state.extendedByDefault,
                        showGuides = state.showGuidesByDefault
                    )
                    state = state.copy(
                        lines = state.lines + newLine,
                        baseLineId = state.baseLineId ?: newLine.id,
                        pendingStart = null
                    )
                }
            },
            onDragEndpoint = { lineId, isStart, updated ->
                state = state.copy(
                    lines = state.lines.map { line ->
                        if (line.id != lineId) line
                        else if (isStart) line.copy(start = updated)
                        else line.copy(end = updated)
                    }
                )
            }
        )
    }

    if (activeSheet == "grid") {
        ModalBottomSheet(onDismissRequest = { activeSheet = null }) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Text("Rejilla de encaje", style = MaterialTheme.typography.titleMedium)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text("4 cuadrantes")
                    Switch(
                        checked = state.grid.quadrants,
                        onCheckedChange = {
                            state = state.copy(grid = state.grid.copy(quadrants = it))
                        }
                    )
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text("Regla de los tercios")
                    Switch(
                        checked = state.grid.ruleOfThirds,
                        onCheckedChange = {
                            state = state.copy(grid = state.grid.copy(ruleOfThirds = it))
                        }
                    )
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text("Diagonales")
                    Switch(
                        checked = state.grid.diagonals,
                        onCheckedChange = {
                            state = state.copy(grid = state.grid.copy(diagonals = it))
                        }
                    )
                }
                Spacer(modifier = Modifier.height(16.dp))
            }
        }
    }

    if (activeSheet == "inclination") {
        ModalBottomSheet(onDismissRequest = { activeSheet = null }) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Text("Guías de inclinación", style = MaterialTheme.typography.titleMedium)

                state.lines.forEachIndexed { index, line ->
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("Inclinación \${index + 1}")
                        IconButton(
                            onClick = {
                                state = state.copy(
                                    lines = state.lines.filterNot { it.id == line.id }
                                )
                            }
                        ) {
                            Icon(
                                Icons.Outlined.Delete,
                                contentDescription = "Eliminar guía"
                            )
                        }
                    }
                }

                if (state.lines.isNotEmpty()) {
                    OutlinedButton(
                        onClick = {
                            state = state.copy(lines = emptyList(), pendingStart = null)
                        },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Icon(Icons.Outlined.DeleteSweep, contentDescription = null)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Eliminar todas las guías (\${state.lines.size})")
                    }
                }
                Spacer(modifier = Modifier.height(16.dp))
            }
        }
    }
}
`,
  },
  {
    id: 'gradle',
    fileName: 'build.gradle.kts',
    packageHint: 'app/build.gradle.kts',
    summary:
      'Dependencias mínimas recomendadas para crear el proyecto Android nativo en Android Studio con Jetpack Compose, Material 3 y Coil 3.',
    code: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "com.plumb.studio"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.plumb.studio"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2025.02.00")
    implementation(composeBom)

    implementation("androidx.activity:activity-compose:1.10.0")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.compose.ui:ui-tooling-preview")

    // Carga eficiente de imágenes locales desde URI del Photo Picker
    implementation("io.coil-kt.coil3:coil-compose:3.1.0")
}
`,
  },
];

const REPO_STORAGE_KEY = 'plumb_github_repo_v1';

const DEPLOY_WORKFLOW_YML = `name: Deploy Plumb to GitHub Pages

on:
  push:
    branches: ["main"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist
  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4`;

function parseGitHubRepo(raw: string): { owner: string; repo: string } | null {
  const cleaned = raw.trim().replace(/\.git$/i, '').replace(/\/+$/, '');
  if (!cleaned) return null;
  const fullMatch = cleaned.match(
    /^https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/i
  );
  if (fullMatch) {
    return { owner: fullMatch[1], repo: fullMatch[2] };
  }
  const shortMatch = cleaned.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  if (shortMatch) {
    return { owner: shortMatch[1], repo: shortMatch[2] };
  }
  return null;
}

export const KotlinComposeBlueprint: React.FC = () => {
  const [codeTab, setCodeTab] = useState<'github' | 'android'>('github');
  const [activeFileId, setActiveFileId] = useState<string>(KOTLIN_FILES[0].id);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [repoInput, setRepoInput] = useState<string>(() => {
    try {
      return localStorage.getItem(REPO_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(REPO_STORAGE_KEY, repoInput);
    } catch {
      // Ignore storage restrictions
    }
  }, [repoInput]);

  const activeFile =
    KOTLIN_FILES.find((f) => f.id === activeFileId) ?? KOTLIN_FILES[0];

  const parsedRepo = parseGitHubRepo(repoInput);
  const repoHttpsUrl = parsedRepo
    ? `https://github.com/${parsedRepo.owner}/${parsedRepo.repo}`
    : 'https://github.com/TU_USUARIO/plumb';
  const repoGitUrl = `${repoHttpsUrl}.git`;
  const pagesUrl = parsedRepo
    ? parsedRepo.repo.toLowerCase() === `${parsedRepo.owner.toLowerCase()}.github.io`
      ? `https://${parsedRepo.owner}.github.io/`
      : `https://${parsedRepo.owner}.github.io/${parsedRepo.repo}/`
    : 'https://TU_USUARIO.github.io/plumb/';

  const gitCommands = `git init
git add .
git commit -m "Versión inicial de Plumb"
git branch -M main
git remote add origin ${repoGitUrl}
git push -u origin main`;

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Fallback ignored silently if clipboard API is restricted
    }
  };

  const handleDownloadFile = (fileName: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#F6F6F4] dark:bg-[#0E0E10]">
      <div className="max-w-6xl mx-auto px-6 py-10 md:py-14 space-y-8">
        {/* Header + Mode Switch */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-black/10 dark:border-white/10 pb-8">
          <div className="space-y-2 max-w-2xl">
            <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-balance">
              {codeTab === 'github'
                ? 'Repositorio y despliegue en GitHub Pages'
                : 'Base nativa de Plumb en Kotlin y Jetpack Compose'}
            </h1>
            <p className="text-sm md:text-base text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
              {codeTab === 'github'
                ? 'Plumb ya está configurado con rutas relativas (base: "./"), recursos empaquetados y workflow automático de GitHub Actions listo para publicar en GitHub Pages.'
                : 'La app web comparte exactamente el mismo modelo de coordenadas normalizadas que el código Kotlin inferior para compilarlo directamente en Android Studio.'}
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-black/[0.05] dark:bg-white/[0.06] shrink-0 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setCodeTab('github')}
              className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                codeTab === 'github'
                  ? 'bg-white dark:bg-[#1E1E24] text-[#141416] dark:text-[#CCFF00] shadow-xs'
                  : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-white'
              }`}
            >
              GitHub Pages
            </button>
            <button
              type="button"
              onClick={() => setCodeTab('android')}
              className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                codeTab === 'android'
                  ? 'bg-white dark:bg-[#1E1E24] text-[#141416] dark:text-[#CCFF00] shadow-xs'
                  : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-white'
              }`}
            >
              Android (Kotlin)
            </button>
          </div>
        </div>

        {codeTab === 'github' ? (
          <div className="space-y-8">
            {/* Repository Association Input */}
            <div className="space-y-4">
              <div className="space-y-1">
                <label
                  htmlFor="github-repo-input"
                  className="text-sm font-semibold tracking-tight block"
                >
                  Asociar repositorio de GitHub
                </label>
                <p className="text-xs text-[#6B6B73] dark:text-[#8E8E98]">
                  Introduce la URL de tu repositorio (por ejemplo <span className="font-mono">usuario/plumb</span> o <span className="font-mono">https://github.com/usuario/plumb</span>) para generar los comandos y enlaces de publicación.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  id="github-repo-input"
                  type="text"
                  value={repoInput}
                  onChange={(e) => setRepoInput(e.target.value)}
                  placeholder="https://github.com/tu-usuario/plumb"
                  className="flex-1 min-h-[44px] px-4 rounded-xl bg-white dark:bg-[#141417] border border-black/12 dark:border-white/12 text-sm font-mono text-[#141416] dark:text-white placeholder:text-[#9898A2] focus:outline-none focus:ring-2 focus:ring-[#141416] dark:focus:ring-[#CCFF00]"
                />
                {parsedRepo && (
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={repoHttpsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-4 rounded-xl border border-black/12 dark:border-white/12 text-xs font-medium flex items-center gap-2 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors whitespace-nowrap"
                    >
                      <span>Abrir repo</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={pagesUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-4 rounded-xl bg-[#141416] text-white dark:bg-[#CCFF00] dark:text-[#0E0E10] text-xs font-semibold flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap"
                    >
                      <span>Ver GitHub Page</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6B6B73] dark:text-[#8E8E98]">
                <span>URL de publicación estimada:</span>
                <span className="font-mono text-[#141416] dark:text-[#CCFF00]">
                  {pagesUrl}
                </span>
              </div>
            </div>

            {/* Step-by-step Git Push Commands */}
            <div className="space-y-3 pt-6 border-t border-black/8 dark:border-white/8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <h2 className="text-sm font-semibold tracking-tight">
                    01. Conectar y subir a GitHub
                  </h2>
                  <p className="text-xs text-[#6B6B73] dark:text-[#8E8E98]">
                    Descarga el proyecto o usa el botón de exportar a GitHub en AI Studio, y ejecuta estos comandos si lo subes desde tu equipo.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyText('git-cmds', gitCommands)}
                  className="min-h-[38px] px-3.5 rounded-xl border border-black/12 dark:border-white/12 text-xs font-medium flex items-center gap-2 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
                >
                  {copiedKey === 'git-cmds' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar comandos</span>
                    </>
                  )}
                </button>
              </div>

              <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-[#121215] text-[#E4E4E7] overflow-hidden">
                <pre className="p-5 text-xs md:text-[13px] leading-relaxed font-mono overflow-x-auto">
                  <code>{gitCommands}</code>
                </pre>
              </div>
            </div>

            {/* Included GitHub Actions Workflow */}
            <div className="space-y-3 pt-6 border-t border-black/8 dark:border-white/8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <h2 className="text-sm font-semibold tracking-tight">
                    02. Despliegue automático ya incluido (.github/workflows/deploy-pages.yml)
                  </h2>
                  <p className="text-xs text-[#6B6B73] dark:text-[#8E8E98]">
                    En tu repositorio de GitHub entra en Settings → Pages → Source y elige «GitHub Actions». Cada push a main publicará Plumb automáticamente.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleDownloadFile('deploy-pages.yml', DEPLOY_WORKFLOW_YML)
                  }
                  className="min-h-[38px] px-3.5 rounded-xl border border-black/12 dark:border-white/12 text-xs font-medium flex items-center gap-2 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar workflow</span>
                </button>
              </div>

              <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-[#121215] text-[#E4E4E7] overflow-hidden">
                <pre className="p-5 text-xs md:text-[13px] leading-relaxed font-mono overflow-x-auto">
                  <code>{DEPLOY_WORKFLOW_YML}</code>
                </pre>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* File Selector Tabs + Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-black/[0.05] dark:bg-white/[0.06] overflow-x-auto">
                {KOTLIN_FILES.map((file) => {
                  const selected = file.id === activeFile.id;
                  return (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => setActiveFileId(file.id)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-white dark:bg-[#1E1E24] text-[#141416] dark:text-[#CCFF00] shadow-xs'
                          : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#141416] dark:hover:text-white'
                      }`}
                    >
                      {file.fileName}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopyText(activeFile.id, activeFile.code)}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-black/12 dark:border-white/12 text-xs font-medium flex items-center gap-2 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copiedKey === activeFile.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar código</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleDownloadFile(activeFile.fileName, activeFile.code)
                  }
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#141416] text-white dark:bg-[#CCFF00] dark:text-[#0E0E10] text-xs font-semibold flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar {activeFile.fileName}</span>
                </button>
              </div>
            </div>

            {/* File Context + Code Display */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B6B73] dark:text-[#8E8E98]">
                <span className="font-mono">{activeFile.packageHint}</span>
                <span aria-hidden="true">·</span>
                <span>{activeFile.summary}</span>
              </div>

              <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-[#121215] text-[#E4E4E7] overflow-hidden">
                <pre className="p-5 md:p-6 text-xs md:text-[13px] leading-relaxed font-mono overflow-x-auto">
                  <code>{activeFile.code}</code>
                </pre>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
