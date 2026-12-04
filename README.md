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

## Versión de pruebas (`laboratorio/`)
Los experimentos (News, tema claro u oscuro, foto desde la Guía, gráficas de uso) viven en la carpeta `laboratorio/`, que es una copia completa de la app.
- **Liga:** https://kalleros.github.io/PLANTILLA-CAPACITACION/laboratorio/ (QR en `qr-laboratorio.png`). Pide un código antes de entrar; el código no está escrito en el repositorio, solo su huella.
- El código es un candado sencillo para quien solo tiene la liga, no seguridad fuerte: no pongas ahí nada privado.
- Guarda su progreso y su copia sin señal con otros nombres, así no se mezcla con la demo en el mismo teléfono.
- Lo que funcione bien se pasa a la raíz (la demo de siempre). Respaldo de la demo antes de los experimentos: rama `respaldo-antes-de-news`.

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

## Archivos
- `data.js`: menú de ejemplo. `app.js`: tarjetas, examen, guía y plan. `auth.js`: Google y panel de equipo.
- `supabase/schema.sql` + `supabase/multi-restaurante.sql`: base de datos.
- `prueba/`, `sin-marca/`, `sala-de-despecho/`: redirecciones de los links viejos.

Al cambiar archivos, sube el número de `CACHE` en `sw.js` para que los teléfonos reciban la versión nueva.
