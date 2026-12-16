# Plumb

Estudio visual de encaje, proporción e inclinación para dibujantes, pensado para smartphones y tablets apoyados junto al soporte físico de dibujo.

## Funciones principales

- **Imagen local 100 % privada**: carga fotografías desde la galería del móvil, tablet o arrastrando al lienzo sin subir nada a servidores externos.
- **Barra inferior única de 5 herramientas**: **Rejilla**, **Inclinación**, **Recortar**, **Zoom** y **Encuadre**.
- **Recorte interactivo**: ajusta el formato del dibujo (`Libre`, `1:1`, `3:4`, `4:3`, `2:3`) con opción de restaurar el encuadre original.
- **Rejillas combinables**: 4 cuadrantes subdivididos en cuartos (25 % / 50 % / 75 %), regla de los tercios y diagonales.
- **Segmentos e inclinación**: hasta 3 segmentos en colores chillones de alto contraste con extremos arrastrables y comparativa de proporcionalidad en tiempo real.
- **Zoom táctil y estudio tonal**: zoom por pellizco de dos dedos y doble toque (sin *slider*), vista monocromo, espejo, atenuación y exportación a PNG con guías.

## Desplegar en GitHub Pages

El proyecto ya incluye `package-lock.json`, rutas relativas (`base: './'`), `public/.nojekyll` y el workflow `.github/workflows/deploy-pages.yml`.

1. Crea un repositorio nuevo en GitHub (por ejemplo `plumb`).
2. Sube este proyecto a la rama `main`:

```bash
git init
git add .
git commit -m "Despliegue de Plumb en GitHub Pages"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/plumb.git
git push -u origin main
```

3. En tu repositorio de GitHub ve a **Settings → Pages**.
4. En **Build and deployment → Source**, elige **GitHub Actions**.
5. Cada *push* a `main` (o ejecución manual desde la pestaña **Actions**) compilará y publicará automáticamente la app en `https://TU_USUARIO.github.io/plumb/`.

## Desarrollo local

```bash
npm ci
npm run dev
```

Para generar el paquete estático de producción:

```bash
npm run build
```
