# Customer Journey — Plumb

> **Documento de experiencia de usuario (UX)**  
> **Producto:** Plumb — Estudio visual de encaje y composición para dibujantes  
> **Enfoque de plataforma:** **Mobile-First & Tablet-First** (diseñada prioritariamente para smartphones y tablets colocados junto al soporte físico de dibujo)  
> **Propósito:** Mapear el recorrido completo de una persona que utiliza Plumb en su móvil o tablet para estudiar el encaje de una fotografía que no tiene impresa, y trasladarlo a su dibujo.

---

## 1. Contexto real de uso y propuesta de valor

Muchos dibujantes trabajan sobre papel, cuaderno o lienzo a partir de una fotografía digital que **no tienen impresa** (ni pueden o quieren imprimir para rayar encima con regla y lápiz). Sin embargo, **siempre tienen a mano un smartphone o una tablet**.

**Plumb** nace precisamente para ese escenario: el dibujante apoya su **móvil o tablet junto al soporte donde va a dibujar** (mesa, cuaderno o caballete) y utiliza la pantalla táctil como una herramienta visual limpia para estudiar el encaje antes y durante el dibujo.

- **Qué SÍ es:** Una app táctil, ligera y directa para analizar la composición en móvil o tablet mediante recursos clásicos de taller: recorte de encuadre, rejillas, líneas de inclinación y comparación proporcional relativa.
- **Qué NO es:** No es una herramienta CAD ni un instrumento de medición milimétrica exacta, ni tampoco está pensada como software pesado de escritorio. Su objetivo es ayudar al ojo a entender relaciones visuales claras directamente junto al papel.

---

## 2. Perfil de usuario principal (User Persona)

- **Nombre arquetípico:** Elena, dibujante figurativa / estudiante de arte / aficionada o ilustradora tradicional.
- **Limitación principal:** **No dispone de la imagen de referencia impresa en papel**, por lo que no puede doblar la foto en cuartos, trazar diagonales físicas ni marcar líneas de referencia con lápiz sobre ella.
- **Dispositivo y entorno físico:** Tiene su **smartphone o tablet** apoyado sobre la mesa o en un soporte junto a su cuaderno/lienzo, con el lápiz en una mano y la pantalla táctil al alcance de la otra.
- **Objetivo:** Estudiar cómodamente el encuadre, las proporciones generales y las inclinaciones clave desde el móvil o la tablet mientras dibuja en paralelo en su soporte físico.
- **Frustraciones previas:**
  - Tener que improvisar mentalmente mitades, cuartos y ejes mirando una foto plana en la galería del móvil.
  - Hacer zoom en la galería nativa del teléfono y que la imagen se mueva o no tenga referencias visuales estables.
  - Instalar apps complejas de edición fotográfica en móvil/tablet llenas de menús pequeños, anuncios o suscripciones solo para superponer una rejilla y 2 o 3 líneas.
  - Pantallas saturadas de botones que reducen demasiado el espacio visible de la foto en un smartphone.

---

## 3. Mapa completo del Customer Journey (Experiencia móvil y tablet)

| Fase | Objetivo del usuario | Acciones en Plumb (móvil / tablet) | Puntos de contacto (UI) | Emoción / Estado mental | Fricción potencial | Cómo la resuelve Plumb |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Preparación en la mesa y llegada** | Empezar a estudiar su dibujo sin tener que imprimir nada ni instalar software pesado. | Coloca su móvil o tablet junto al cuaderno/lienzo y abre Plumb en el navegador. Ve el lienzo ocupando casi toda la pantalla; opcionalmente pulsa **Acerca de** para confirmar el propósito de la app. | Lienzo a pantalla completa · Barra superior mínima · Botón **Acerca de** (icono info) | Alivio por no necesitar impresora; busca rapidez. | Barreras de registro, descargas pesadas o cabeceras gigantes que roban pantalla en el móvil. | Acceso web instantáneo sin registro; barra superior ultracompacta con solo **Acerca de** (al cerrar vuelve directo al lienzo) y **Cargar imagen**. |
| **2. Selección de la foto desde el dispositivo** | Abrir la imagen digital que tiene guardada en su galería del móvil o tablet. | Pulsa **Imagen / Cargar imagen** y elige la fotografía desde la galería o archivos de su dispositivo. | Botón **Imagen** en cabecera · Selector nativo de galería de móvil/tablet | Enfoque inmediato en su obra. | Lentitud al subir fotos pesadas o falta de privacidad con fotos personales. | Carga instantánea y procesamiento 100 % local en el dispositivo, sin subir la imagen a ningún servidor. |
| **3. Ajuste del encuadre (Recorte táctil)** | Eliminar zonas sobrantes de la foto para adaptarla a las proporciones de su papel o cuaderno. | Toca el botón **Recortar** (en la barra inferior del lienzo o en el panel **Encuadre**), elige un formato (`Libre`, `1:1`, `3:4`, `4:3`, `2:3`), arrastra esquinas o bordes con el dedo y pulsa **Aplicar recorte**. Si quiere probar otro encuadre, usa **Restaurar encuadre original**. | Modo **Recortar** · Marco táctil con tiradores amplios · Barra flotante superior · Botón **Restaurar encuadre original** | Sensación de control compositivo desde el primer minuto. | Tiradores demasiado pequeños para el dedo o miedo a estropear la foto original. | Zonas táctiles generosas en esquinas y bordes, guías internas de tercios, velo exterior oscuro y opción reversible de restaurar el original. |
| **4. Estudio de estructura general (Rejillas)** | Sustituir los dobleces o rayas que haría sobre una foto impresa para ubicar grandes bloques en el papel. | Abre el panel inferior **Rejilla** con el pulgar y activa **4 cuadrantes** (ejes centrales + cuartos al 25 % y 75 %), **Regla de los tercios** y/o **Diagonales**. Ajusta color, opacidad y grosor según la luminosidad de su foto y cierra el panel para despejar la pantalla. | Barra inferior de pulgar (**Rejilla**) · Panel deslizable (*bottom sheet*) | Seguridad y orientación espacial sobre el papel. | Que los controles tapen la foto en pantallas pequeñas o que la rejilla no contraste bien. | Panel inferior deslizable que desaparece al terminar, dejando casi el 100 % de la pantalla del móvil/tablet libre para observar la referencia. |
| **5. Análisis de inclinaciones y proporcionalidad** | Comparar visualmente ángulos clave y relaciones de tamaño entre partes del motivo mientras dibuja. | En modo **Inclinación**, toca 2 puntos con el dedo para trazar el 1.º segmento y añade un 2.º (hasta un máximo de **3 segmentos**). Arrastra los extremos si necesita afinar. Consulta la tarjeta flotante **Proporción** (`1.00×`, `0.50×`, fracciones como `1/2`, `2/3`) y toca otro segmento si quiere cambiar la base `1×`. Usa **Deshacer** o **Eliminar guías** al cambiar de zona del dibujo. | Trazado táctil de 2 puntos · Extremos con área táctil amplia · Tarjeta flotante **Proporción** · Panel **Inclinación** | Claridad (*"esta distancia es justo dos tercios de aquella"*). | Ensuciar la pantalla pequeña del móvil con demasiadas líneas o tapar la imagen con etiquetas de grados. | Máximo de 3 segmentos en colores chillones de alto contraste con borde oscuro, sin textos de ángulos invasivos y borrado rápido con un toque. |
| **6. Observación de detalle y estudio tonal** | Acercarse a una zona compleja (rostro, mano, pliegues) o comprobar luces, sombras y simetría. | Hace **zoom con pellizco de dos dedos** (o con la barra de zoom hasta 500 %) y desplaza con **Mover**. Desde la pestaña **Encuadre** activa **Monocromo** para valorar luces/sombras, **Espejo** para detectar errores de simetría o **Atenuar imagen** para que destaquen las guías. Alterna a modo oscuro para reducir reflejos junto al papel. | Gesto táctil *pinch-to-zoom* · Barra de zoom inferior · Modo **Mover** · Panel **Encuadre** | Concentración profunda y ojo crítico. | Trazar puntos por error al intentar hacer zoom con dos dedos o perder grosor de línea al ampliar. | Detección inteligente del segundo dedo (cancela trazos accidentales al pellizcar) y grosor visual constante de las guías a cualquier nivel de zoom. |
| **7. Dibujo en paralelo y continuidad** | Mantener la referencia visible junto al soporte físico durante toda la sesión y reutilizar su configuración otro día. | Deja el móvil o la tablet apoyados junto al papel mientras encaja y dibuja; opcionalmente pulsa **Descargar imagen con guías** para guardar la referencia analizada en su galería. Al volver otro día, sus preferencias (tema oscuro, rejilla y color) siguen guardadas. | Lienzo despejado en pantalla · Botón **Descargar imagen con guías** · Persistencia local (`localStorage`) | Confianza en el encaje y satisfacción al avanzar el dibujo. | Tener que reconfigurar todo en cada sesión de dibujo. | Preferencias guardadas automáticamente en el dispositivo y exportación directa en PNG si desea conservar el estudio en su carrete. |

---

## 4. Momentos clave de valor (*"Aha! Moments"*)

1. **Sustituto inmediato de la foto impresa:** El usuario comprueba que no necesita imprimir ni estropear copias en papel; su propio móvil o tablet sobre la mesa le da cuartos, tercios y diagonales al instante.
2. **Ergonomía real junto al papel:** En móvil y tablet, los controles viven en la zona del pulgar y se ocultan en paneles deslizables, dejando el máximo espacio posible a la fotografía de referencia.
3. **Encuadre al formato del cuaderno:** Con la herramienta **Recortar**, descarta el sobrante de la fotografía con gestos táctiles antes de empezar a encajar.
4. **Proporción en lenguaje de dibujante:** Al marcar un segundo segmento con el dedo, la app muestra automáticamente la proporción relativa (`2/3`, `1/2`, `1.50×`) respecto al segmento base, ayudando a trasladar relaciones visuales sin convertir el dibujo en una hoja de cálculo.

---

## 5. Puntos de fricción específicos de móvil/tablet y oportunidades futuras

Pensando específicamente en el uso prolongado de **smartphones y tablets colocados junto al soporte de dibujo**, estas son las oportunidades más valiosas para próximas iteraciones:

- **Mantener la pantalla encendida (Screen Wake Lock API):** Evitar que el móvil o la tablet bloqueen la pantalla automáticamente mientras el usuario está dibujando con las manos ocupadas con el lápiz o carboncillo.
- **Modo "Bloquear pantalla / Solo observación":** Un bloqueo rápido opcional que impida tocar o mover accidentalmente las guías o el zoom al rozar el móvil o la tablet sobre la mesa.
- **Proporciones de papel estándar en el recorte:** Añadir formatos clásicos de cuaderno y lámina (p. ej. DIN A `1:1.41` vertical/horizontal) además de `1:1`, `3:4`, `4:3` y `2:3`.
- **Soporte PWA / acceso directo en pantalla de inicio:** Permitir instalar Plumb como icono en el móvil o tablet para abrirla a pantalla completa (sin barra de direcciones del navegador) y usarla incluso sin conexión en exteriores o sesiones de dibujo al natural.
- **Rotación fina de la imagen:** Enderezar con un gesto rápido fotografías tomadas desde el móvil con el horizonte ligeramente inclinado antes de encajar.
