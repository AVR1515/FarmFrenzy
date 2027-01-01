# Granjita Express — Roadmap

Juego de gestión de granja en tiempo real, jugable como PWA en iPad (A16), iPhone 16 Pro y laptop Windows.
**Nombre, personajes, arte, sonidos y niveles son 100% originales.** Solo se replica el *género* y sus funciones (mecánica de juego), no el contenido del juego de referencia.

## Estado actual (resumen)

| Fase | Estado |
|---|---|
| 0 Fundamentos / PWA instalable | Hecho (manifest, iconos, service worker con precarga offline, workflow de GitHub Pages) |
| 1 Motor | Hecho |
| 2 Mecánicas núcleo | Hecho (pasto/agua, almacén, camión, compras) |
| 3 Contenido | Hecho (4 animales, 3 fábricas, colmena, lobo/oso, perro/gato, eventos) |
| 4 Meta-juego | Hecho (mapa ancho deslizable, mejoras, logros, álbum de stickers, bono diario, Modo infinito, exportar/importar) |
| 5 Arte, UI y audio | Hecho en estilo propio vectorial (música por estación y voces de animales) |
| 6 PWA multiplataforma | Hecho salvo pantallas de arranque (splash) de iOS y pruebas en dispositivos reales |
| 7 Contenido a escala | 20 niveles / 4 episodios. Pendiente: balance con pruebas reales y localización ES/EN |
| 8 Pulido | Revisión visual completa hecha. Pendiente: QA en dispositivos reales |

### Funciones añadidas inspiradas en entregas posteriores del género
- **Cabra** + leche de cabra (producto de alto valor) en niveles 17 y 19 y Modo infinito.
- **Potenciadores** de un solo uso con enfriamiento (Cosecha, Aguacero, Jaula), desde el nivel 6.
- **Zorro ladrón**: depredador rápido que roba productos del suelo en vez de atacar animales (niveles 7, 9, 10, 12 y Modo infinito).
- Panel de almacén compacto cuando hay más de 6 productos.

## 1. Investigación: cómo funciona el género (saga Farm Frenzy, Melesta/Alawar, 2007+)

Fuentes: [Wikipedia](https://en.wikipedia.org/wiki/Farm_Frenzy), [Steam](https://store.steampowered.com/app/38120/), [Big Fish](https://bigfishgames.com/us/en/games/2241/farm-frenzy), [MobyGames](https://www.mobygames.com/game/44820?s=platform), [PocketGamer](https://www.pocketgamer.com/articles/037306/r/).

Funciones clave a replicar:
- **Point-and-click / tap** sobre una escena de granja vista desde arriba (isométrica ligera).
- **Niveles con tiempo y metas**: ganar X monedas, juntar N unidades de productos, etc. Medallas bronce/plata/oro por terminar antes.
- **Animales productores** (gallinas → huevos, vacas → leche, ovejas → lana…). Hay que **darles agua/comida** tocando el suelo (cultivar pasto con tap en el estanque/pozo); sin pasto, el animal muere.
- **Productos en el suelo** que se recogen con tap, **se caducan** si no se recogen a tiempo.
- **Almacén (warehouse)** con capacidad limitada; se venden productos con el **camión/mercado** (viaje de ida y vuelta con tiempo de espera).
- **Fábricas de procesamiento** (huevo → harina de huevo → pastel; leche → queso; lana → tela) que convierten materias primas en productos de mayor valor.
- **Compra de animales durante el nivel** (precio creciente) y **mejoras permanentes** entre niveles (velocidad de pozo, tamaño de almacén, camión más rápido, fábricas).
- **Depredadores** (lobo, oso, etc.): aparecen y atacan; se atrapan en **jaulas** tocándolos repetidamente y se pueden vender/obtener bonus.
- **Mascotas auxiliares** (perro, gato, etc.) que ayudan: perro ahuyenta depredadores, gato recoge productos.
- **Episodios/mundos** con escenarios temáticos y dificultad creciente; desbloqueo de nuevas mecánicas por episodio.
- **Bonos diarios, logros, colección de stickers/trofeos**.
- Pantalla de **fin de nivel** con resumen, medalla y estrellas; mapa de progreso.

## 2. Decisiones técnicas

| Tema | Decisión |
|---|---|
| Motor | **TypeScript + Canvas 2D (o PixiJS)**, sin framework pesado. Bucle fijo a 60 fps, lógica separada del render. |
| Build | Vite. Salida estática. |
| PWA | `manifest.webmanifest`, **service worker** (precache + offline total), iconos maskable 192/512, `apple-touch-icon`, meta tags iOS, splash. |
| Entrada | Pointer Events unificados (táctil, mouse, lápiz). Sin hover obligatorio. |
| Resolución | Lienzo lógico 16:9 escalado con letterbox; DPR hasta 2–3 para Retina. Safe-areas iOS (`env(safe-area-inset-*)`). |
| Guardado | IndexedDB/localStorage con versión de esquema; export/import del progreso. |
| Audio | WebAudio; desbloqueo tras primer gesto (requisito iOS). |
| Datos | Niveles, animales, productos y mejoras definidos en **JSON** (fácil de balancear y ampliar). |
| Arte | Propio: SVG/sprites originales generados por nosotros, atlas de sprites. |
| Hosting | GitHub Pages / Cloudflare Pages (HTTPS obligatorio para PWA). |
| Pruebas | Vitest (lógica), Playwright (humo + captura en viewport iPad/iPhone/desktop). |

## 3. Fases

### Fase 0 — Fundamentos (≈ 1 semana)
- Repo, Vite + TS, lint/format, CI (build + tests).
- Documento de diseño (GDD) corto: nombre, tono, paleta, estilo visual.
- Esqueleto PWA instalable (manifest, SW, iconos placeholder) y despliegue HTTPS.
- **Hito:** abrir la URL, "Instalar" en iPad/iPhone/Windows y ver una pantalla de arranque offline.

### Fase 1 — Motor del juego (≈ 1–2 semanas)
- Bucle de juego, escena, cámara/escalado, entrada por puntero.
- Sistema de entidades (animales, productos, edificios, UI), pool de objetos.
- Reloj de nivel, pausa, velocidad (x1/x2).
- Sistema de eventos y estado serializable.
- **Hito:** escena con sprites placeholder reaccionando a taps.

### Fase 2 — Mecánicas núcleo (≈ 2–3 semanas)
- Agua + pasto (tap en el suelo), consumo y hambre/muerte.
- Gallina: ciclo comer → producir huevo; recoger con tap; caducidad.
- Almacén con capacidad; camión de venta con viaje y tiempo; monedas.
- Compra de animales en la barra inferior (precio creciente).
- Meta del nivel + victoria/derrota + pantalla de resultados.
- **Hito:** Nivel 1 jugable de principio a fin.

### Fase 3 — Contenido de gameplay (≈ 3 semanas)
- Más animales (vaca, oveja, cerdo, etc.) con sus productos.
- Fábricas/procesadores con cola de entrada/salida y mejoras.
- Depredadores + jaulas; mascotas auxiliares.
- Obstáculos de nivel (eventos: tormenta, sequía) opcionales.
- Medallas bronce/plata/oro por tiempo.
- **Hito:** 10 niveles con mecánicas diversas.

### Fase 4 — Meta-juego (≈ 2 semanas)
- Mapa de episodios/niveles con desbloqueo.
- Tienda de mejoras permanentes (pozo, almacén, camión, fábricas).
- Logros, colección de stickers, bono diario.
- Guardado completo, export/import.
- **Hito:** progresión persistente real entre sesiones.

### Fase 5 — Arte, UI y audio originales (en paralelo desde Fase 2, ≈ 3 semanas)
- Dirección de arte propia: personajes y animales originales, paleta, UI.
- Animaciones (idle, caminar, comer, producir), partículas, números flotantes.
- Música y SFX originales/libres de derechos con licencia clara.
- Tutorial contextual en niveles 1–3.
- **Hito:** juego con identidad visual propia, sin placeholders.

### Fase 6 — PWA y multiplataforma a fondo (≈ 1–2 semanas)
- iOS/iPadOS: standalone, safe areas, bloqueo de zoom/pull-to-refresh/selección, audio tras gesto, icono y splash correctos, orientación horizontal.
- Windows: instalación desde Edge/Chrome, ventana propia, atajos de teclado (Espacio = pausa, Esc = menú), soporte de ratón y táctil.
- Rendimiento: 60 fps estables en iPhone 16 Pro / iPad A16; control de memoria y batería.
- Actualización del SW con aviso "nueva versión disponible".
- **Hito:** checklist de instalación/offline aprobada en los 3 dispositivos.

### Fase 7 — Contenido a escala y balance (≈ 3+ semanas)
- 40–60 niveles en 4–5 episodios; curva de dificultad y economía balanceada con telemetría local de pruebas.
- Modo "maratón" / niveles extra, dificultades.
- Localización ES/EN.

### Fase 8 — Pulido y lanzamiento
- Accesibilidad (contraste, tamaño táctil ≥ 44 px, opción sin sonido).
- QA en dispositivos reales, corrección de bugs, pruebas de regresión.
- Página de aterrizaje, instrucciones de instalación por dispositivo.

## 4. Riesgos y notas
- **iOS PWA**: no hay prompt de instalación; se instala desde Safari → Compartir → "Añadir a pantalla de inicio". Habrá una guía en el juego.
- iOS puede purgar almacenamiento si no se usa en semanas → export/import de partida como respaldo.
- Audio en iOS requiere gesto del usuario y respeta el interruptor de silencio.
- Evitar contenido con derechos ajenos: todo el arte, nombres y sonidos serán propios o de licencia libre verificada.

## 5. Siguiente paso propuesto
Ejecutar **Fase 0 y Fase 1**: scaffolding Vite+TS, PWA instalable y escena base con taps, desplegada en una URL HTTPS para probar en tus dispositivos.
