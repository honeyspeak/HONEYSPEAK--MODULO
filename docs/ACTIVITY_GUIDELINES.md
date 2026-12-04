# HoneySpeak™ — Guías de Diseño de Actividades y Edición Curricular (4–7 años)

Este documento explica cómo están diseñadas las actividades de HoneyBees (*My Little World*), cómo funciona la evaluación oral en 3 niveles positivos y cómo editar lecciones JSON sin romper la experiencia para niños que aún no leen.

---

## 1. Reglas de oro para alumnos pre-lectores (4–7 años)

1. **Imagen + Audio siempre primero:** toda tarjeta, pregunta y botón clave debe tener una ilustración clara (`visualType`) y un clip de audio (`audioId` / `promptAudioId`). El texto funciona como apoyo para maestras, padres y niños que comienzan a leer, nunca como requisito obligatorio.
2. **Instrucciones cortas y cálidas:** las consignas de Benny en inglés son breves (1 oración clara, ritmo pausado) y en pantalla las pistas para padres/maestras van en español sencillo.
3. **Un objetivo comunicativo por interacción:** cada actividad refuerza comprensión auditiva (reconocer el chunk en contexto) antes de pedir producción oral con el micrófono.
4. **Cero castigos:** un error en un juego auditivo o una respuesta no reconocida por Whisper siempre produce una respuesta amable (*"Almost! Listen to Benny and try again!"*) y la posibilidad de escuchar el ejemplo antes de volver a intentar.

---

## 2. Catálogo de actividades soportadas

| Actividad | Campo JSON en la lección | Rol pedagógico | Uso ideal en HoneyBees |
|---|---|---|---|
| **Listen & Match** | `listenMatch` | Comprensión auditiva con apoyo visual. Benny dice un chunk y el niño toca la tarjeta ilustrada correcta. | Introducir vocabulario en contexto (M01, M03, M05). |
| **Help Benny! / Hide & Seek** | `helpBennyGame` | Escenas interactivas de causa-efecto donde el alumno ayuda a Benny a resolver una situación real (vestirse según el clima, jugar a las escondidas en casa, elegir juguetes en la tienda, entregar regalos a la familia o elegir una acción). | Motivación contextual sin depender de lectura (M04, M06, M08, M09, M10). |
| **Memory Match** | `memoryGame` | Asociación memoria + repetición oral pasiva al voltear pares ilustrados con audio. | Reforzar familia (M05) y juguetes/deseos (M08). |
| **Yes or No** | `yesNoGame` | Comprensión auditiva y verificación lógica rápida con imagen + enunciado hablado. | Verificar *First / Then* (M02), clima + prenda (M04), ubicación en casa (M06), acciones (M10) y reto final (M12). |
| **Routine Builder** | `routineBuilder` | Secuenciación guiada (*First / Then*) o armado de combinaciones (vestir a Benny, rutina nocturna, armar un plan). | Rutina matutina (M02), vestir a Benny (M03), rutina nocturna (M07), regalos (M09) y planes *I'm going to…* (M11). |
| **Magic Box (¡Habla para abrir!)** | `magicBoxGame` | Puente lúdico hacia el micrófono con pista visual para pre-lectores: al decir la frase modelo en inglés (o tocar en modo sin micrófono), se abre una caja sorpresa ilustrada con animación y estrellas. | Romper la timidez al micrófono (M01, M07, M11, M12). |
| **Fill in the Blank** | `fillBlankGame` | Disponible para niveles con lectura inicial (Explorers / Royals). No se exige en HoneyBees para no depender de lectura. | Opcional en niveles mayores. |
| **Speaking Practice con Benny** | `questions[]` | Práctica oral guiada con micrófono (Whisper Tiny English), botón de escuchar ejemplo y evaluación en 3 niveles positivos. | Presente en las 12 misiones (5 a 7 preguntas por misión). |
| **Ask Benny! (¡Ahora tú preguntas!)** | `askBenny` | Cambio de rol al cierre de la misión con preguntas progresivas y respuestas breves: el alumno pregunta a Benny (*How are you?*, *What do you do?*, *What are you wearing?*, *Are you sleepy?*, *Do you want to play?*, etc.), Benny responde y el audio se guarda para el Panel de Maestras. | Presente en las 12 misiones (máximo 4 pasos por misión). |
| **Videos y Canciones** | `videos[]` | Exposición rítmica y lúdica antes o después de la práctica. | Configurable por lección en el JSON. |

---

## 3. Evaluación oral pedagógica (3 niveles positivos)

El motor `src/engine/conversationEngine.ts` procesa la transcripción de Whisper Tiny English siguiendo estas reglas:

### Normalización tolerante al habla infantil
- Limpia puntuación y mayúsculas.
- Unifica contracciones y formas coloquiales naturales de niños:
  - `i'm` / `im` → `i am`
  - `it's` / `its` → `it is`
  - `where's` / `wheres` → `where is`
  - `i'm gonna` / `gonna` → `i am going to` / `going to`
  - `wanna` → `want to`
  - `don't` / `cant` / `can't` → `do not` / `cannot`
  - Variantes de transcripción de Whisper: `pyjamas` → `pajamas`, `teddy-bear` / `teddybear` → `teddy bear`, `toy-car` / `toycar` → `toy car`, `livingroom` → `living room`, `tshirt` → `t-shirt`.
- Rechaza ruido o transcripciones vacías (`[BLANK_AUDIO]`, `(music)`, etc.) devolviendo un reintento amable sin penalización.

### Los 3 niveles positivos (`SpeechMatchTier`)
Cuando la respuesta coincide con una regla (`expectedAnswers[]`), se clasifica positivamente para dar retroalimentación motivadora en `PracticeStage.tsx`:

| Nivel | Valor técnico | Etiqueta en pantalla | Criterio |
|---|---|---|---|
| **Nivel 1 — Vocabulario clave** | `vocabulary` | *"¡Súper! Dijiste la palabra clave"* | El niño produjo la palabra objetivo (*"jacket"*, *"mom"*, *"kitchen"*, *"ball"*). Se valida con entusiasmo para no frustrar a los más pequeños (4–5 años). |
| **Nivel 2 — Chunk guiado** | `guided_chunk` | *"¡Muy bien! Usaste la frase guía"* | El niño combinó un apoyo parcial del chunk (*"wearing jacket"*, *"my mom"*, *"in kitchen"*, *"for mom"*, *"going to play"*). |
| **Nivel 3 — Chunk autónomo** | `autonomous_chunk` | *"¡Excelente! Frase completa"* | El niño produjo el chunk comunicativo completo (*"I'm wearing a jacket"*, *"This is my mom"*, *"She is in the kitchen"*, *"It's for my dad"*, *"I'm going to swim"*). |

---

## 4. Ilustraciones visuales (`QuestionVisualType`)

Todas las tarjetas de HoneyBees están cubiertas por ilustraciones vectoriales personalizadas para pre-lectores en:
- `src/components/QuestionVisualCard.tsx` (Misiones 01–03 y emociones/rutinas base)
- `src/components/MyLittleWorldVisuals.tsx` (41 ilustraciones nuevas cubriendo *socks*, *shorts*, clima, familia completa, habitaciones de la casa, rutina nocturna, juguetes, regalos, acciones, planes y reto final)

Si Happy English desea reemplazar posteriormente alguna tarjeta SVG por ilustraciones tipo *storybook* en PNG/WebP, solo se requiere actualizar el componente visual correspondiente manteniendo los mismos identificadores `QuestionVisualType`.

---

## 5. Cómo editar una lección JSON de forma segura

1. Abre el archivo en `/public/curriculum/lessons/honeybees-<mision>.json`.
2. Mantén intactos los campos `id`, `week` y la correspondencia con `/public/curriculum/manifest.json`.
3. En cada pregunta de `questions[]`, revisa:
   - `promptText` y `promptAudioId`: pregunta que hace Benny.
   - `exampleText` y `exampleAudioId`: modelo auditivo que el niño puede tocar para escuchar y repetir.
   - `visualType`: identificador de imagen (debe existir en `QuestionVisualType`).
   - `expectedAnswers[]`: cada regla puede definir `patterns` (vocabulario y frases aceptadas), `guidedChunkPatterns` (Nivel 2) y `autonomousChunkPatterns` (Nivel 3).
4. Si agregas un nuevo `audioId`, regístralo en `/public/audio/manifest.json` con `fallbackText`, `lang` (`"en-US"` o `"es-MX"`), `src: ""` y `pendingMp3: true` hasta contar con el archivo `.mp3` grabado.
5. Cuando una misión pase de borrador a oficial, cambia `"reviewStatus": "approved"` tanto en su JSON como en `/public/curriculum/manifest.json`.
