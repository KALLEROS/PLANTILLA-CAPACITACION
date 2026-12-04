# Plantilla de capacitación (demostración)

App para capacitar al personal de un restaurante: tarjetas con repetición espaciada, examen, guía del menú, plan de 4 semanas y panel del gerente.
Esta versión es la **demostración**: no pide cuenta, trae un menú **inventado** de "Restaurante Demo" y un equipo de ejemplo.

**App:** https://kalleros.github.io/PLANTILLA-CAPACITACION/ (QR en `qr.png`)

## Cómo están organizados los repositorios
| Repositorio | Visible | Para qué |
|---|---|---|
| `PLANTILLA-CAPACITACION-Historial` | privado | Archivo de todo el trabajo anterior. No se toca. |
| `PLANTILLA-CAPACITACION` (este) | público | Demo para enseñar y base para cada restaurante nuevo. |
| `CAPACITACION-COME-CAMILA` | público | App de Come Camila. Pide entrar con Google. |
| `CAPACITACION-SALA-DE-DESPECHO` | público | App de Sala de Despecho. Pide entrar con Google. |

Los repositorios de los restaurantes son públicos solo porque GitHub Pages gratis lo exige. **Su menú no está en GitHub**: vive en Supabase y solo lo ve quien entra con un correo dado de alta. Las copias de trabajo de los menús están en la computadora, en `capacitacion/contenido-privado/`, fuera de git.

Todos los restaurantes comparten una sola base de Supabase. Cada app sabe cuál es el suyo por la `clave` de su `config.js`.

## Restaurante nuevo
1. Copia este repositorio a uno nuevo (`CAPACITACION-<NOMBRE>`), sin `data.js` (quítalo también de `index.html` y de `FILES` en `sw.js`).
2. En `config.js` llena `supabaseUrl`, `supabaseAnonKey`, una `clave` nueva (ej. `tacos-don-pepe`) y el `nombre`.
3. Escribe su menú con el formato de `data.js` en `contenido-privado/` (nunca en el repositorio).
4. En Supabase → SQL Editor: crea la organización con esa `clave`, su admin y su contenido (`herramientas/contenido-a-sql.js` arma el SQL del menú).
5. En Supabase → Authentication → URL Configuration agrega el link nuevo como Redirect URL.
6. Activa GitHub Pages (Settings → Pages → GitHub Actions) y sube a `main`.

## Campos opcionales del menú
- **Ficha visual** de cada platillo: `img` (foto), `desc` (descripción corta) y `proc` (lista de pasos de montaje). Si no están, la tarjeta se ve como antes.
- **Documentos** del restaurante: `docs: [{ t: "Título", d: "Descripción", url: "https://…" }]`. Aparecen arriba de la Guía. Solo se aceptan ligas `https` o páginas de la propia app.
- Las fotos de un cliente real no van en este repositorio público: se guardan aparte (pendiente: Supabase Storage).
- `img/` y `ejemplos/` tienen ilustraciones y un documento de ejemplo solo para la demo.

## Examen diagnóstico
La primera vez que alguien abre la app, antes de las tarjetas, hace 10 preguntas de todas las etapas (o lo salta).
- **7 o más aciertos → "con experiencia":** lo que acertó entra directo a repaso, ve 15 tarjetas nuevas por día y el examen prioriza las preguntas de "¿qué NO lleva?".
- **Menos de 7 → "paso a paso":** empieza desde la etapa 1, con 8 nuevas por día y preguntas fáciles primero.
- Se puede repetir desde Plan. El resultado se guarda como un examen más ("Diagnóstico"), así que el gerente lo ve en Equipo.

## Funciones en prueba (boceto)
- **News:** publicaciones y Reels vacíos. Los administradores ven los espacios para insertar; el personal ve los Reels a pantalla completa y al llegar al último vuelven a empezar.
- **Ruedita ⚙ (Configuración):** tema oscuro o claro (se guarda en el teléfono; si no eligen nada, oscuro) y carga de imágenes de prueba.
- **Foto del platillo desde la Guía (administradores):** tomar foto con la cámara o elegirla de la galería. Por ahora se guarda solo en ese teléfono; falta subirla a Supabase Storage.
- **"Ver uso" en Equipo:** minutos por día, tarjetas dominadas (pastel), exámenes y diagnóstico. En la demo son datos de ejemplo; con datos reales falta guardar los minutos de cada día en la base.

Respaldo de la versión anterior a estas funciones: rama `respaldo-antes-de-news`.

## Archivos
- `data.js`: menú de ejemplo. `app.js`: tarjetas, examen, guía y plan. `auth.js`: Google y panel de equipo. `news.js`: News y Configuración.
- `supabase/schema.sql` + `supabase/multi-restaurante.sql`: base de datos.
- `prueba/`, `sin-marca/`, `sala-de-despecho/`: redirecciones de los links viejos.

Al cambiar archivos, sube el número de `CACHE` en `sw.js` para que los teléfonos reciban la versión nueva.
