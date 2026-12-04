# HoneySpeak™ — Contexto Institucional, Pedagógico y Técnico

**Organización:** Happy English  
**Plataforma:** HoneySpeak™  
**Módulo documentado:** HoneyBees — Módulo 1: *My Little World* (4 a 7 años, nivel Pre-A1)

---

## 1. Propósito de la plataforma

HoneySpeak™ es el compañero digital de práctica auditiva y oral de **Happy English**. Está diseñado para complementar las clases **presenciales** y **Online LIVE**, ofreciendo a niños pequeños un entorno seguro, alegre y sin presión donde practican inglés junto a **Benny**, su compañero de aprendizaje.

Principios rectores:
- **Enfoque en chunks comunicativos:** los alumnos no memorizan palabras aisladas; practican expresiones completas y útiles en situaciones significativas (*"I'm wearing a jacket"*, *"This is my mom"*, *"It's for my dad"*, *"I'm going to play"*).
- **Comprensión auditiva y producción oral primero:** alumnos de 4 a 7 años pueden estar en etapa pre-lectora o lectora inicial. Todas las actividades deben poder completarse usando **imágenes, instrucciones auditivas y voz**, sin depender de lectura autónoma.
- **Recuperación en espiral:** las estructuras aprendidas en el módulo anterior (*Survival English*) y en las primeras misiones se reciclan de manera progresiva a lo largo de las 12 misiones.
- **Evaluación positiva y no punitiva:** el objetivo en Pre-A1 es construir confianza al hablar en inglés. La plataforma nunca califica pronunciación fonética estricta ni muestra mensajes punitivos; celebra el avance en 3 niveles positivos (`vocabulary`, `guided_chunk`, `autonomous_chunk`) y ofrece reintentos amables con modelo auditivo cuando no se detecta respuesta clara.

---

## 2. Infraestructura tecnológica preservada

HoneySpeak™ cuenta con una arquitectura estable en React + TypeScript + Vite + Tailwind CSS + Firebase:

| Componente | Ubicación principal | Función |
|---|---|---|
| **Personaje Benny** | `src/components/BennyCharacter.tsx`, `BennyWardrobe.tsx` | Acompañamiento emocional, reacciones animadas y personalización con accesorios desbloqueados. |
| **Voz local (Whisper Tiny English)** | `src/services/whisperService.ts`, `src/hooks/useVoiceRecorder.ts` | Captura de audio mediante micrófono y transcripción local en inglés (`en`), sin costo por consulta y protegiendo la privacidad infantil. |
| **Motor de evaluación conversacional** | `src/engine/conversationEngine.ts` | Normalización de habla infantil y contracciones (`I'm`, `It's`, `I'm gonna`, `I wanna`, `Where's`) y evaluación pedagógica en 3 niveles positivos. |
| **Audio MP3 + respaldo TTS** | `src/services/audioPlayer.ts`, `public/audio/manifest.json` | Reproducción prioritaria de clips MP3 reales en `public/audio/` y respaldo automático con síntesis de voz local (`SpeechSynthesis`) cuando un clip tiene `pendingMp3: true` y `src: ""`. |
| **Actividades interactivas** | `ListenMatchGame.tsx`, `MemoryMatchGame.tsx`, `YesNoGame.tsx`, `RoutineBuilderGame.tsx`, `FillBlankGame.tsx`, `PracticeStage.tsx` | Juegos auditivos, visuales, de secuencia y práctica oral guiada con Benny. |
| **Videos y canciones** | `src/components/VideoResourcesStage.tsx` | Apoyo musical y audiovisual por lección. |
| **Sistema de recompensas** | `src/data/lessonRewards.ts`, `src/components/RewardsModal.tsx` | Estrellas, stickers por misión (12 misiones), cofres sorpresa, rachas y accesorios para Benny. |
| **Acceso por grupos y Panel Docente** | `src/services/classGroupsService.ts`, `src/components/TeacherDashboard.tsx`, `TeacherGroupsTab.tsx`, `TeacherClassesCatalogTab.tsx` | Control de acceso por código de grupo, candados por sesión (1 a 12), guía de ritmo `Presencial` vs `Online LIVE` y catálogo editable con estado de revisión. |
| **Persistencia y seguridad** | `src/services/studentProgressService.ts`, `firestore.rules`, `firebase-blueprint.json` | Registro de progreso de alumnos y configuración de grupos en Firestore con reglas de seguridad por roles. |

---

## 3. Conocimientos previos confirmados (*Survival English*)

Al ingresar a **My Little World**, los alumnos ya trabajaron en el módulo previo (*Survival English*):

- **Estructuras confirmadas:** `My name is…`, `I am…`, `I have…`, `I want…`, `I like…`, `I don't like…`, `I can…`, `I can't…`, `Where is…?`, `in / on / under`, `I need…`
- **Campos léxicos confirmados:** emociones, alimentos y bebidas, útiles escolares, acciones básicas, colores y números como vocabulario transversal.
- **Expresiones de salón confirmadas:** *Excuse me*, *Can I go to the restroom?*, *Can you help me?*, *I have finished*, *I don't understand*, *Can I borrow a pencil?*, *Please*, *Thank you*.

> **Restricción pedagógica importante:** **NO** presentar como conocimientos previos confirmados *"Can I have…?"* ni *"What color is it?"*. Si se introducen en futuras revisiones, deberán enseñarse explícitamente y no darse por sabidos.

---

## 4. Gobernanza curricular y estado de revisión

- **Clase Muestra (`honeybees-i-am-feelings`, módulo 0):** permanece **independiente** del módulo oficial de 12 misiones para clases demostrativas y diagnóstico inicial.
- **Misiones 01 a 03 (`reviewStatus: "approved"`):** misiones oficiales activas por defecto en grupos nuevos de HoneyBees (`unlockedSessions: [1, 2, 3]`).
- **Misiones 04 a 12 (`reviewStatus: "draft_pending_review"`):** propuestas completas en formato JSON editable, listas para revisión del equipo académico de Happy English. Permanecen **bloqueadas por defecto para alumnos** hasta que la maestra las revise en *Vista Maestra / Catálogo* y decida desbloquearlas por grupo en *Mis Grupos*.

---

## 5. Modalidades: Presencial vs. Online LIVE

La plataforma incorpora guías diferenciadas de ritmo (`MODALITY_PACING_GUIDES` en `src/types/groups.ts` y visibles en `TeacherGroupsTab.tsx`):

- **Presencial:** las maestras abren el candado de la misión al finalizar la semana presencial como refuerzo en casa (práctica de 5–10 min con papá/mamá). Ritmo sugerido: 1 misión semanal, activando primero las actividades auditivas y cerrando con práctica oral.
- **Online LIVE:** las actividades visuales (*Listen & Match*, *Yes or No*, *Routine Builder*) pueden proyectarse brevemente en clase como calentamiento o cierre, y desbloquear la práctica oral con Benny al terminar la sesión LIVE para consolidar el chunk en casa.
