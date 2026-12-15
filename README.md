# Plumb

Herramienta de encaje, proporción e inclinación para ilustración y dibujo.

## Funciones principales

- **Selección de imagen local** (o referencias académicas de práctica incluidas).
- **Rejillas combinables**: 4 cuadrantes con cuartos (25% / 50% / 75%), regla de los tercios y diagonales.
- **Segmentos de inclinación y proporcionalidad**: hasta 3 segmentos en colores chillones de alto contraste con extremos arrastrables y comparativa de proporción en tiempo real.
- **Zoom y estudio tonal**: zoom hasta 500% (rueda, gestos táctiles y barra), modo monocromo, volteo espejo y exportación a PNG.
- **Base Kotlin + Jetpack Compose**: código nativo incluido para portar la app a Android.

## Asociar a un repositorio de GitHub y desplegar en GitHub Pages

1. Crea un repositorio nuevo en GitHub (por ejemplo `plumb`).
2. Conecta este código con tu repositorio y súbelo a la rama `main`:

```bash
git init
git add .
git commit -m "Versión inicial de Plumb"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/plumb.git
git push -u origin main
```

3. En tu repositorio de GitHub ve a **Settings → Pages**.
4. En **Build and deployment → Source**, elige **GitHub Actions**.
5. El workflow `.github/workflows/deploy-pages.yml` compilará y publicará automáticamente la app en `https://TU_USUARIO.github.io/plumb/`.

## Desarrollo local

```bash
npm install
npm run dev
```

Para generar el paquete estático:

```bash
npm run build
```
