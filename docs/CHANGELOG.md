# Changelog — HoneySpeak™

## [2.3.0] — Módulo Completo HoneyBees: *My Little World* (12 Misiones Oficiales)

### Arquitectura y Progreso (10 → 12 Sesiones)
- Se expandió el soporte del módulo oficial de 10 a **12 sesiones** en `src/types/groups.ts` (`SESSION_NUMBERS`), `src/services/classGroupsService.ts`, `src/services/studentProgressService.ts`, `src/App.tsx`, `src/components/SessionMap.tsx` y `src/components/TeacherGroupsTab.tsx`.
- Se preservó integralmente el progreso previo de alumnos y la configuración de grupos existentes; los grupos nuevos de HoneyBees mantienen desbloqueadas por defecto únicamente las misiones `1, 2, 3` (`unlockedSessions: [1, 2, 3]`) para que las Misiones 04–12 queden bajo control docente hasta su revisión.
- Se actualizó `firestore.rules` (y `firebase-blueprint.json` / `security_spec.md`) para validar `unlockedSessions` de 1 a 12 manteniendo las mismas restricciones de roles y privacidad.
- Se agregaron stickers y recompensas oficiales para las 12 misiones en `src/data/lessonRewards.ts`, ajustando las insignias de progreso (`half_module`: 6/12, `module_master`: 12/12).

### Panel Docente y Modalidades
- Se incorporaron guías de ritmo diferenciadas para grupos **Presencial** y **Online LIVE** (`MODALITY_PACING_GUIDES`) en `src/components/TeacherGroupsTab.tsx`.
- Se agregó visibilidad clara de estado curricular (`Oficial` vs `En revisión pedagógica`) en `src/components/TeacherClassesCatalogTab.tsx`, `TeacherGroupsTab.tsx` y `SessionMap.tsx` (solo visible en Vista Maestra).

### Motor de Voz Pedagógico (Whisper Tiny English)
- Se amplió `src/engine/conversationEngine.ts` con normalización adicional para contracciones y habla infantil (`I'm gonna`, `I wanna`, `Where's`, `It's`, variantes de transcripción como `pyjamas`, `teddybear`, `toycar`, `livingroom`).
- Se implementó clasificación positiva en 3 niveles (`vocabulary`, `guided_chunk`, `autonomous_chunk`) con mensajes motivadores no punitivos mostrados en `src/components/PracticeStage.tsx`.

### Currículo HoneyBees — *My Little World*
- **Clase Muestra (`honeybees-i-am-feelings`):** conservada completamente independiente en `honeybees-trial` (`moduleNumber: 0`).
- **Misión 01 (`honeybees-survival-english-review.json`, `approved`):** conservadas las 7 preguntas originales y enriquecida con juego auditivo *Listen & Match*.
- **Misión 02 (`honeybees-morning-routines.json`, `approved`):** conservados *Routine Builder* y las 5 preguntas originales; enriquecida con juego guiado *Yes or No* de *First / Then* y patrones de chunks autónomos.
- **Misión 03 (`honeybees-i-am-wearing.json`, `approved`):** conservadas sus actividades y 6 preguntas; agregadas tarjetas visuales y de audio de **socks** y **shorts** en *Routine Builder* y refuerzo de producción oral.
- **Misiones 04 a 12 (`draft_pending_review`, editables):** creadas con actividades auditivas, visuales y práctica oral guiada con Benny:
  - M04: *Weather & Clothes* (`honeybees-weather-clothes.json`)
  - M05: *My Family* (`honeybees-my-family.json`)
  - M06: *My House* (`honeybees-my-house.json`)
  - M07: *Night Routines* (`honeybees-night-routines.json`)
  - M08: *My Wishes* (`honeybees-my-wishes.json`)
  - M09: *It's for My Family* (`honeybees-for-my-family.json`)
  - M10: *Things I Want to Do* (`honeybees-things-i-want-to-do.json`)
  - M11: *I'm Going To…* (`honeybees-going-to.json`)
  - M12: *My Little World Challenge* (`honeybees-my-little-world-challenge.json`)
- Se actualizó `/public/curriculum/manifest.json` a `schemaVersion: "2.2.0"` con las 12 misiones registradas.

### Visuales para No Lectores
- Se creó `src/components/MyLittleWorldVisuals.tsx` (conectado en `src/components/QuestionVisualCard.tsx`) con 41 tarjetas ilustradas SVG personalizadas cubriendo todas las escenas de las Misiones 03 a 12.

### Manifiesto de Audio Honesto y Documentación
- Se actualizó `/public/audio/manifest.json` a `version: "2.3.0-honeybees-my-little-world"` (473 entradas totales: 231 previas conservadas + 242 nuevas entradas de M01–M12 registradas con `src: ""`, `pendingMp3: true` y `fallbackText` natural para TTS local sin errores 404).
- Se creó la documentación permanente del repositorio en `/docs/`:
  - `HONEYSPEAK_CONTEXT.md`
  - `HONEYBEES_CURRICULUM.md`
  - `ACTIVITY_GUIDELINES.md`
  - `AUDIO_REQUIREMENTS.md`
  - `CHANGELOG.md`
