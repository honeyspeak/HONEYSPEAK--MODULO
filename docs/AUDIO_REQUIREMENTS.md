# HoneySpeak™ — Requerimientos de Audio MP3 (HoneyBees *My Little World*)

**Versión del manifiesto:** `2.3.0-honeybees-my-little-world`  
**Archivo fuente:** `public/audio/manifest.json`

---

## 1. Estado honesto del inventario de audio

La plataforma reproduce archivos `.mp3` reales cuando están presentes en `public/audio/`. Cuando una entrada nueva se registra con `"src": ""` y `"pendingMp3": true`, `src/services/audioPlayer.ts` omite la solicitud de red (cero errores 404) y utiliza automáticamente la síntesis de voz local (`SpeechSynthesis`) con el texto en `fallbackText` hasta que Happy English grabe e integre el MP3 final.

| Categoría | Cantidad | Estado actual |
|---|---:|---|
| Clips existentes con archivo `.mp3` verificado en disco | **186** | Producción (MP3 activo) |
| Clips previos registrados en manifiesto sin `.mp3` en disco (principalmente M03 `wear_*` y 7 clips de `feel_*`) | **45** | Pendientes de grabación (respaldo TTS activo) |
| Clips nuevos de *My Little World* (M01–M12) registrados con `pendingMp3: true` y `src: ""` | **242** | Pendientes de grabación (respaldo TTS local limpio, sin 404) |
| **Total de entradas en `public/audio/manifest.json`** | **473** | **100% cubierto con audio funcional** |

---

## 2. Dirección de voz recomendada para grabación de MP3 (4–7 años, Pre-A1)

- **Personaje:** Benny (voz amigable, alegre, cálida y expresiva).
- **Velocidad:** ~85%–90% de velocidad conversacional natural; vocalización nítida en chunks clave (*"I'm wearing..."*, *"This is my..."*, *"It's for my..."*, *"I'm going to..."*).
- **Pausas:** breve pausa (~250 ms) tras conectores de secuencia (*"First, ... Then, ..."*).
- **Formato técnico:** MP3 mono 44.1 kHz, 128 kbps, volumen normalizado a -16 LUFS, guardado en `public/audio/en/<audioId>.mp3` (o `public/audio/es/<audioId>.mp3` para instrucciones en español).
- **Activación al recibir grabaciones:** copiar el `.mp3` en `public/audio/en/`, actualizar `"src": "./audio/en/<audioId>.mp3"` y eliminar `"pendingMp3": true` en `public/audio/manifest.json`.

---

## 3. Resumen por Misión (M01–M12)

| Misión | Título | Estado curricular | MP3 reutilizados en disco | MP3 previos faltantes | Clips nuevos pendientes (`pendingMp3`) |
|---|---|---|---:|---:|---:|
| **M01** | HoneyBees — Survival English Review | `approved` | 26 | 0 | **3** |
| **M02** | HoneyBees — Morning Routines | `approved` | 27 | 0 | **5** |
| **M03** | HoneyBees — I Am Wearing | `approved` | 1 | 38 | **2** |
| **M04** | HoneyBees — Weather & Clothes | `draft_pending_review` | 1 | 2 | **31** |
| **M05** | HoneyBees — My Family | `draft_pending_review` | 1 | 0 | **30** |
| **M06** | HoneyBees — My House | `draft_pending_review` | 1 | 0 | **25** |
| **M07** | HoneyBees — Night Routines | `draft_pending_review` | 5 | 0 | **22** |
| **M08** | HoneyBees — My Wishes | `draft_pending_review` | 1 | 0 | **30** |
| **M09** | HoneyBees — It's for My Family | `draft_pending_review` | 1 | 0 | **26** |
| **M10** | HoneyBees — Things I Want to Do | `draft_pending_review` | 3 | 0 | **24** |
| **M11** | HoneyBees — I'm Going To... | `draft_pending_review` | 1 | 1 | **25** |
| **M12** | HoneyBees — My Little World Challenge | `draft_pending_review` | 1 | 0 | **19** |

---

## 4. Clips previos pendientes de grabación (45 entradas existentes)

Estas entradas ya existían antes de la expansión de *My Little World* (principalmente la Misión 03 *I Am Wearing* y 7 clips de la Clase Muestra *I Am — Feelings*) y requieren sus archivos `.mp3` correspondientes:

| Audio ID | Ruta esperada | Idioma | Guion (`fallbackText`) |
|---|---|---|---|
| `wear_welcome` | `./audio/en/wear_welcome.mp3` | `en-US` | Hello! Watch the video and let's practice saying I am wearing! |
| `wear_match_prompt` | `./audio/en/wear_match_prompt.mp3` | `en-US` | Listen carefully and tap the right clothing picture! |
| `wear_match_retry` | `./audio/en/wear_match_retry.mp3` | `en-US` | Let's listen again! You can do it! |
| `wear_match_done` | `./audio/en/wear_match_done.mp3` | `en-US` | Awesome! You matched all the clothes! |
| `wear_dress_prompt` | `./audio/en/wear_dress_prompt.mp3` | `en-US` | Tap two or three clothes to build your outfit and say I am wearing! |
| `wear_item_tshirt` | `./audio/en/wear_item_tshirt.mp3` | `en-US` | I am wearing a purple t-shirt! |
| `wear_item_pants` | `./audio/en/wear_item_pants.mp3` | `en-US` | I am wearing blue pants! |
| `wear_item_shoes` | `./audio/en/wear_item_shoes.mp3` | `en-US` | I am wearing yellow shoes! |
| `wear_item_dress` | `./audio/en/wear_item_dress.mp3` | `en-US` | I am wearing a pink dress! |
| `wear_item_hat` | `./audio/en/wear_item_hat.mp3` | `en-US` | I am wearing a red hat! |
| `wear_item_jacket` | `./audio/en/wear_item_jacket.mp3` | `en-US` | I am wearing a green jacket! |
| `wear_match_ok_tshirt` | `./audio/en/wear_match_ok_tshirt.mp3` | `en-US` | Yay! A purple t-shirt! |
| `wear_match_ok_pants` | `./audio/en/wear_match_ok_pants.mp3` | `en-US` | Great job! Blue pants! |
| `wear_match_ok_shoes` | `./audio/en/wear_match_ok_shoes.mp3` | `en-US` | Awesome! Yellow shoes! |
| `wear_match_ok_dress` | `./audio/en/wear_match_ok_dress.mp3` | `en-US` | Wonderful! A pink dress! |
| `wear_match_ok_hat` | `./audio/en/wear_match_ok_hat.mp3` | `en-US` | Super! A red hat! |
| `wear_match_ok_jacket` | `./audio/en/wear_match_ok_jacket.mp3` | `en-US` | Fantastic! A green jacket! |
| `wear_q1_prompt` | `./audio/en/wear_q1_prompt.mp3` | `en-US` | In the video, what clothes did you see? |
| `wear_q1_example` | `./audio/en/wear_q1_example.mp3` | `en-US` | You can say: I see a t-shirt! |
| `wear_fb_q1` | `./audio/en/wear_fb_q1.mp3` | `en-US` | Great eyes! You watched the video so carefully! |
| `wear_q2_prompt` | `./audio/en/wear_q2_prompt.mp3` | `en-US` | Did you see shoes in the video? |
| `wear_q2_example` | `./audio/en/wear_q2_example.mp3` | `en-US` | You can say: Yes, I did! |
| `wear_fb_q2_yes` | `./audio/en/wear_fb_q2_yes.mp3` | `en-US` | Yes! Good memory! |
| `wear_fb_q2_no` | `./audio/en/wear_fb_q2_no.mp3` | `en-US` | Good observation! Thank you for telling me! |
| `wear_q3_prompt` | `./audio/en/wear_q3_prompt.mp3` | `en-US` | What color clothes did you see in the video? |
| `wear_q3_example` | `./audio/en/wear_q3_example.mp3` | `en-US` | You can say: Blue pants! |
| `wear_fb_q3` | `./audio/en/wear_fb_q3.mp3` | `en-US` | What a great color! Awesome English! |
| `wear_q4_prompt` | `./audio/en/wear_q4_prompt.mp3` | `en-US` | What are you wearing today? |
| `wear_q4_example` | `./audio/en/wear_q4_example.mp3` | `en-US` | You can say: I am wearing a t-shirt! |
| `wear_fb_q4` | `./audio/en/wear_fb_q4.mp3` | `en-US` | You look amazing today! Great job saying I am wearing! |
| `wear_q5_prompt` | `./audio/en/wear_q5_prompt.mp3` | `en-US` | What are you wearing on your feet? |
| `wear_q5_example` | `./audio/en/wear_q5_example.mp3` | `en-US` | You can say: I am wearing shoes! |
| `wear_fb_q5` | `./audio/en/wear_fb_q5.mp3` | `en-US` | Super! Cool shoes and socks! |
| `wear_q6_prompt` | `./audio/en/wear_q6_prompt.mp3` | `en-US` | Are you wearing a hat? |
| `wear_q6_example` | `./audio/en/wear_q6_example.mp3` | `en-US` | You can say: No, I'm not! |
| `wear_fb_q6_yes` | `./audio/en/wear_fb_q6_yes.mp3` | `en-US` | Ooh, a cool hat! You look great! |
| `wear_fb_q6_no` | `./audio/en/wear_fb_q6_no.mp3` | `en-US` | Haha, no hat today! Fantastic English! |
| `wear_complete` | `./audio/en/wear_complete.mp3` | `en-US` | Hooray! You matched the clothes and practiced saying I am wearing! You are a Honey Speak star! |
| `feel_q3_prompt` | `./audio/en/feel_q3_prompt.mp3` | `en-US` | Yawn! Look at the moon! Can you say: I am sleepy? |
| `feel_q3_example` | `./audio/en/feel_q3_example.mp3` | `en-US` | You can say: I am sleepy. |
| `feel_fb_q3` | `./audio/en/feel_fb_q3.mp3` | `en-US` | Super job! You said I am sleepy so clearly! |
| `feel_complete` | `./audio/en/feel_complete.mp3` | `en-US` | Hooray! You practiced your feelings in English! You are a Honey Speak star! |
| `feel_match_prompt_es` | `./audio/es/feel_match_prompt_es.mp3` | `es-MX` | Escucha a HoneyBot y toca la carita que corresponde. |
| `feel_yn_prompt_es` | `./audio/es/feel_yn_prompt_es.mp3` | `es-MX` | Mira el dibujo, escucha a HoneyBot y dime si tiene razón o está haciendo una broma. |
| `feel_mem_prompt_es` | `./audio/es/feel_mem_prompt_es.mp3` | `es-MX` | Voltea las cartas, escucha la frase en inglés y encuentra las cuatro parejas. |

---

## 5. Guion completo de clips nuevos pendientes por Misión (242 entradas)

### Misión 01 — HoneyBees — Survival English Review (3 clips nuevos)

| Audio ID | Archivo sugerido | Idioma | Guion exacto (`fallbackText`) |
|---|---|---|---|
| `m01_match_prompt` | `./audio/en/m01_match_prompt.mp3` | `en-US` | Listen to Benny and tap the right picture! |
| `m01_match_done` | `./audio/en/m01_match_done.mp3` | `en-US` | Awesome! You remembered so much English! |
| `m01_item_can_jump` | `./audio/en/m01_item_can_jump.mp3` | `en-US` | Yes, I can! I can jump! |

### Misión 02 — HoneyBees — Morning Routines (5 clips nuevos)

| Audio ID | Archivo sugerido | Idioma | Guion exacto (`fallbackText`) |
|---|---|---|---|
| `m02_yn_prompt` | `./audio/en/m02_yn_prompt.mp3` | `en-US` | Look at the picture and listen! Yes or No? |
| `m02_yn_done` | `./audio/en/m02_yn_done.mp3` | `en-US` | Super job! First and then are so easy! |
| `m02_yn_then_school` | `./audio/en/m02_yn_then_school.mp3` | `en-US` | Then, I go to school! |
| `m02_yn_then_breakfast` | `./audio/en/m02_yn_then_breakfast.mp3` | `en-US` | Then, I eat breakfast! |
| `m02_yn_then_wash` | `./audio/en/m02_yn_then_wash.mp3` | `en-US` | Then, I wash my face! |

### Misión 03 — HoneyBees — I Am Wearing (2 clips nuevos)

| Audio ID | Archivo sugerido | Idioma | Guion exacto (`fallbackText`) |
|---|---|---|---|
| `m03_item_socks` | `./audio/en/m03_item_socks.mp3` | `en-US` | I am wearing socks! |
| `m03_item_shorts` | `./audio/en/m03_item_shorts.mp3` | `en-US` | I am wearing blue shorts! |

### Misión 04 — HoneyBees — Weather & Clothes (31 clips nuevos)

| Audio ID | Archivo sugerido | Idioma | Guion exacto (`fallbackText`) |
|---|---|---|---|
| `m04_welcome` | `./audio/en/m04_welcome.mp3` | `en-US` | Hello! Look outside! Let's talk about the weather and the clothes we need! |
| `m04_complete` | `./audio/en/m04_complete.mp3` | `en-US` | Amazing weather watcher! You matched the weather and clothes in English! |
| `m04_match_prompt` | `./audio/en/m04_match_prompt.mp3` | `en-US` | Listen carefully and tap the weather or clothing picture! |
| `m04_match_done` | `./audio/en/m04_match_done.mp3` | `en-US` | Woohoo! You know the weather and clothes! |
| `m04_item_sunny` | `./audio/en/m04_item_sunny.mp3` | `en-US` | It's sunny! |
| `m04_ok_sunny` | `./audio/en/m04_ok_sunny.mp3` | `en-US` | Yes! It's sunny! |
| `m04_item_rainy` | `./audio/en/m04_item_rainy.mp3` | `en-US` | It's rainy! |
| `m04_ok_rainy` | `./audio/en/m04_ok_rainy.mp3` | `en-US` | Great! It's rainy! |
| `m04_item_cloudy` | `./audio/en/m04_item_cloudy.mp3` | `en-US` | It's cloudy! |
| `m04_ok_cloudy` | `./audio/en/m04_ok_cloudy.mp3` | `en-US` | Awesome! It's cloudy! |
| `m04_item_cold` | `./audio/en/m04_item_cold.mp3` | `en-US` | It's cold! |
| `m04_ok_cold` | `./audio/en/m04_ok_cold.mp3` | `en-US` | Brrr! It's cold! |
| `m04_item_umbrella` | `./audio/en/m04_item_umbrella.mp3` | `en-US` | I need an umbrella! |
| `m04_ok_umbrella` | `./audio/en/m04_ok_umbrella.mp3` | `en-US` | Super! I need an umbrella! |
| `m04_yn_prompt` | `./audio/en/m04_yn_prompt.mp3` | `en-US` | Listen! Is this right for the weather? Yes or No? |
| `m04_yn_done` | `./audio/en/m04_yn_done.mp3` | `en-US` | Brilliant! You are ready for any weather! |
| `m04_yn_r1` | `./audio/en/m04_yn_r1.mp3` | `en-US` | It's rainy! I need an umbrella! |
| `m04_yn_r2` | `./audio/en/m04_yn_r2.mp3` | `en-US` | It's sunny and hot! |
| `m04_yn_r3` | `./audio/en/m04_yn_r3.mp3` | `en-US` | It's cold! I need a jacket! |
| `m04_q1_prompt` | `./audio/en/m04_q1_prompt.mp3` | `en-US` | Look at the sun! How is the weather? |
| `m04_fb_q1` | `./audio/en/m04_fb_q1.mp3` | `en-US` | Awesome! Great job describing the weather! |
| `m04_q2_prompt` | `./audio/en/m04_q2_prompt.mp3` | `en-US` | Oh no, it's rainy! What do you need? |
| `m04_fb_q2` | `./audio/en/m04_fb_q2.mp3` | `en-US` | Smart choice! Now you stay nice and dry! |
| `m04_q3_prompt` | `./audio/en/m04_q3_prompt.mp3` | `en-US` | Brrr! It's cold! What do you need? |
| `m04_q3_example` | `./audio/en/m04_q3_example.mp3` | `en-US` | I need a jacket! |
| `m04_fb_q3` | `./audio/en/m04_fb_q3.mp3` | `en-US` | Cozy and warm! Fantastic English! |
| `m04_q4_prompt` | `./audio/en/m04_q4_prompt.mp3` | `en-US` | It's sunny! What are you wearing? |
| `m04_q4_example` | `./audio/en/m04_q4_example.mp3` | `en-US` | I'm wearing a hat! |
| `m04_fb_q4` | `./audio/en/m04_fb_q4.mp3` | `en-US` | You look ready for a sunny day! Yay! |
| `m04_q5_prompt` | `./audio/en/m04_q5_prompt.mp3` | `en-US` | Tell Benny: how is the weather and what do you need? |
| `m04_fb_q5` | `./audio/en/m04_fb_q5.mp3` | `en-US` | Wow! You are a weather and clothes superstar! |

### Misión 05 — HoneyBees — My Family (30 clips nuevos)

| Audio ID | Archivo sugerido | Idioma | Guion exacto (`fallbackText`) |
|---|---|---|---|
| `m05_welcome` | `./audio/en/m05_welcome.mp3` | `en-US` | Hello! Today let's meet your family and say This is my! |
| `m05_complete` | `./audio/en/m05_complete.mp3` | `en-US` | Wonderful! Your family is so special. Great job saying This is my! |
| `m05_match_prompt` | `./audio/en/m05_match_prompt.mp3` | `en-US` | Listen carefully and tap the family member! |
| `m05_match_done` | `./audio/en/m05_match_done.mp3` | `en-US` | Yay! You matched the whole family! |
| `m05_item_mom` | `./audio/en/m05_item_mom.mp3` | `en-US` | This is my mom! |
| `m05_ok_mom` | `./audio/en/m05_ok_mom.mp3` | `en-US` | Yay! This is my mom! |
| `m05_item_dad` | `./audio/en/m05_item_dad.mp3` | `en-US` | This is my dad! |
| `m05_ok_dad` | `./audio/en/m05_ok_dad.mp3` | `en-US` | Awesome! This is my dad! |
| `m05_item_brother` | `./audio/en/m05_item_brother.mp3` | `en-US` | This is my brother! |
| `m05_ok_brother` | `./audio/en/m05_ok_brother.mp3` | `en-US` | Cool! This is my brother! |
| `m05_item_sister` | `./audio/en/m05_item_sister.mp3` | `en-US` | This is my sister! |
| `m05_ok_sister` | `./audio/en/m05_ok_sister.mp3` | `en-US` | Sweet! This is my sister! |
| `m05_item_grandma` | `./audio/en/m05_item_grandma.mp3` | `en-US` | This is my grandma! |
| `m05_ok_grandma` | `./audio/en/m05_ok_grandma.mp3` | `en-US` | Wonderful! This is my grandma! |
| `m05_item_grandpa` | `./audio/en/m05_item_grandpa.mp3` | `en-US` | This is my grandpa! |
| `m05_ok_grandpa` | `./audio/en/m05_ok_grandpa.mp3` | `en-US` | Super! This is my grandpa! |
| `m05_mem_prompt` | `./audio/en/m05_mem_prompt.mp3` | `en-US` | Find the matching family pairs! |
| `m05_mem_match` | `./audio/en/m05_mem_match.mp3` | `en-US` | Great match! |
| `m05_mem_done` | `./audio/en/m05_mem_done.mp3` | `en-US` | Amazing memory! You found all the family pairs! |
| `m05_q1_prompt` | `./audio/en/m05_q1_prompt.mp3` | `en-US` | Look at the picture! Who is this? |
| `m05_fb_q1` | `./audio/en/m05_fb_q1.mp3` | `en-US` | Yay! Hello, Mom! Great job! |
| `m05_q2_prompt` | `./audio/en/m05_q2_prompt.mp3` | `en-US` | Look! Who is this? |
| `m05_fb_q2` | `./audio/en/m05_fb_q2.mp3` | `en-US` | Awesome! Hello, Dad! |
| `m05_q3_prompt` | `./audio/en/m05_q3_prompt.mp3` | `en-US` | Who is this boy? |
| `m05_fb_q3` | `./audio/en/m05_fb_q3.mp3` | `en-US` | Super! This is my brother! |
| `m05_q4_prompt` | `./audio/en/m05_q4_prompt.mp3` | `en-US` | Who is this girl? |
| `m05_fb_q4` | `./audio/en/m05_fb_q4.mp3` | `en-US` | Sweet! This is my sister! |
| `m05_q5_prompt` | `./audio/en/m05_q5_prompt.mp3` | `en-US` | Tell Benny about your family! Who do you have? |
| `m05_q5_example` | `./audio/en/m05_q5_example.mp3` | `en-US` | This is my grandma and my grandpa! |
| `m05_fb_q5` | `./audio/en/m05_fb_q5.mp3` | `en-US` | I love your family! You spoke so beautifully! |

### Misión 06 — HoneyBees — My House (25 clips nuevos)

| Audio ID | Archivo sugerido | Idioma | Guion exacto (`fallbackText`) |
|---|---|---|---|
| `m06_welcome` | `./audio/en/m06_welcome.mp3` | `en-US` | Welcome to my house! Let's play hide and seek and ask Where is everyone? |
| `m06_complete` | `./audio/en/m06_complete.mp3` | `en-US` | You found everyone in the house! Amazing job saying in the kitchen and in the bedroom! |
| `m06_match_prompt` | `./audio/en/m06_match_prompt.mp3` | `en-US` | Listen! Where are they? Tap the right room! |
| `m06_match_done` | `./audio/en/m06_match_done.mp3` | `en-US` | Awesome! You know all the rooms in the house! |
| `m06_item_kitchen` | `./audio/en/m06_item_kitchen.mp3` | `en-US` | Mom is in the kitchen! |
| `m06_ok_kitchen` | `./audio/en/m06_ok_kitchen.mp3` | `en-US` | Yes! In the kitchen! |
| `m06_item_bedroom` | `./audio/en/m06_item_bedroom.mp3` | `en-US` | Sister is in the bedroom! |
| `m06_ok_bedroom` | `./audio/en/m06_ok_bedroom.mp3` | `en-US` | Great! In the bedroom! |
| `m06_item_bathroom` | `./audio/en/m06_item_bathroom.mp3` | `en-US` | Brother is in the bathroom! |
| `m06_ok_bathroom` | `./audio/en/m06_ok_bathroom.mp3` | `en-US` | Super! In the bathroom! |
| `m06_item_living_room` | `./audio/en/m06_item_living_room.mp3` | `en-US` | Dad is in the living room! |
| `m06_ok_living_room` | `./audio/en/m06_ok_living_room.mp3` | `en-US` | Yay! In the living room! |
| `m06_yn_prompt` | `./audio/en/m06_yn_prompt.mp3` | `en-US` | Look at the room! Is Benny right? Yes or No? |
| `m06_yn_done` | `./audio/en/m06_yn_done.mp3` | `en-US` | You are a house detective! Great job! |
| `m06_q1_prompt` | `./audio/en/m06_q1_prompt.mp3` | `en-US` | Where is Mom? |
| `m06_q1_example` | `./audio/en/m06_q1_example.mp3` | `en-US` | In the kitchen! |
| `m06_q2_prompt` | `./audio/en/m06_q2_prompt.mp3` | `en-US` | Where is Dad? |
| `m06_q2_example` | `./audio/en/m06_q2_example.mp3` | `en-US` | In the living room! |
| `m06_q3_prompt` | `./audio/en/m06_q3_prompt.mp3` | `en-US` | Where is Sister? |
| `m06_q3_example` | `./audio/en/m06_q3_example.mp3` | `en-US` | In the bedroom! |
| `m06_q4_prompt` | `./audio/en/m06_q4_prompt.mp3` | `en-US` | Where is Brother? |
| `m06_q4_example` | `./audio/en/m06_q4_example.mp3` | `en-US` | In the bathroom! |
| `m06_q5_prompt` | `./audio/en/m06_q5_prompt.mp3` | `en-US` | Where are you right now? |
| `m06_q5_example` | `./audio/en/m06_q5_example.mp3` | `en-US` | I'm in the living room! |
| `m06_fb_q5` | `./audio/en/m06_fb_q5.mp3` | `en-US` | Awesome! Now Benny knows right where you are! |

### Misión 07 — HoneyBees — Night Routines (22 clips nuevos)

| Audio ID | Archivo sugerido | Idioma | Guion exacto (`fallbackText`) |
|---|---|---|---|
| `m07_welcome` | `./audio/en/m07_welcome.mp3` | `en-US` | Good night! Let's order your bedtime routine and speak English with Benny! |
| `m07_complete` | `./audio/en/m07_complete.mp3` | `en-US` | Sweet dreams! You ordered your night routine and spoke amazing English! |
| `m07_yn_prompt` | `./audio/en/m07_yn_prompt.mp3` | `en-US` | Look at the bedtime picture! Yes or No? |
| `m07_yn_done` | `./audio/en/m07_yn_done.mp3` | `en-US` | Super listener! You know your night routine! |
| `m07_card_take_bath` | `./audio/en/m07_card_take_bath.mp3` | `en-US` | I take a bath! |
| `m07_fb_bath` | `./audio/en/m07_fb_bath.mp3` | `en-US` | Splash, splash! What a great first step! |
| `m07_fb_pajamas` | `./audio/en/m07_fb_pajamas.mp3` | `en-US` | Cozy pajamas! You sound wonderful! |
| `m07_yn_brush` | `./audio/en/m07_yn_brush.mp3` | `en-US` | Then, I brush my teeth! |
| `m07_fb_bed` | `./audio/en/m07_fb_bed.mp3` | `en-US` | Sweet dreams! Great job saying I go to bed! |
| `m07_order_prompt` | `./audio/en/m07_order_prompt.mp3` | `en-US` | Tap three or four pictures to show your night routine! |
| `m07_card_pajamas` | `./audio/en/m07_card_pajamas.mp3` | `en-US` | I put on my pajamas! |
| `m07_card_go_to_bed` | `./audio/en/m07_card_go_to_bed.mp3` | `en-US` | I go to bed! |
| `m07_q1_prompt` | `./audio/en/m07_q1_prompt.mp3` | `en-US` | What do you do first at night? |
| `m07_q1_example` | `./audio/en/m07_q1_example.mp3` | `en-US` | First, I take a bath! |
| `m07_q2_prompt` | `./audio/en/m07_q2_prompt.mp3` | `en-US` | Then, what do you put on? |
| `m07_q2_example` | `./audio/en/m07_q2_example.mp3` | `en-US` | Then, I put on my pajamas! |
| `m07_q3_prompt` | `./audio/en/m07_q3_prompt.mp3` | `en-US` | What do you do before bed? |
| `m07_q4_prompt` | `./audio/en/m07_q4_prompt.mp3` | `en-US` | Now it's late! What do you do next? |
| `m07_q4_example` | `./audio/en/m07_q4_example.mp3` | `en-US` | Then, I go to bed! |
| `m07_q5_prompt` | `./audio/en/m07_q5_prompt.mp3` | `en-US` | Tell Benny two things you do at night! First... then... |
| `m07_q5_example` | `./audio/en/m07_q5_example.mp3` | `en-US` | First, I brush my teeth. Then, I go to bed! |
| `m07_fb_q5` | `./audio/en/m07_fb_q5.mp3` | `en-US` | Bravo! You told your whole night routine in English! |

### Misión 08 — HoneyBees — My Wishes (30 clips nuevos)

| Audio ID | Archivo sugerido | Idioma | Guion exacto (`fallbackText`) |
|---|---|---|---|
| `m08_welcome` | `./audio/en/m08_welcome.mp3` | `en-US` | Look at all these fun toys! Let's make a wish and say I want a! |
| `m08_complete` | `./audio/en/m08_complete.mp3` | `en-US` | Hooray! What awesome wishes! Great job saying I want a in English! |
| `m08_match_prompt` | `./audio/en/m08_match_prompt.mp3` | `en-US` | Listen to Benny's wish and tap the right toy! |
| `m08_match_done` | `./audio/en/m08_match_done.mp3` | `en-US` | Woohoo! You matched all the toys! |
| `m08_item_teddy_bear` | `./audio/en/m08_item_teddy_bear.mp3` | `en-US` | I want a teddy bear! |
| `m08_ok_teddy_bear` | `./audio/en/m08_ok_teddy_bear.mp3` | `en-US` | Aww! A teddy bear! |
| `m08_item_ball` | `./audio/en/m08_item_ball.mp3` | `en-US` | I want a ball! |
| `m08_ok_ball` | `./audio/en/m08_ok_ball.mp3` | `en-US` | Yay! A ball! |
| `m08_item_doll` | `./audio/en/m08_item_doll.mp3` | `en-US` | I want a doll! |
| `m08_ok_doll` | `./audio/en/m08_ok_doll.mp3` | `en-US` | Sweet! A doll! |
| `m08_item_robot` | `./audio/en/m08_item_robot.mp3` | `en-US` | I want a robot! |
| `m08_ok_robot` | `./audio/en/m08_ok_robot.mp3` | `en-US` | Beep boop! A robot! |
| `m08_item_toy_car` | `./audio/en/m08_item_toy_car.mp3` | `en-US` | I want a toy car! |
| `m08_ok_toy_car` | `./audio/en/m08_ok_toy_car.mp3` | `en-US` | Vroom! A toy car! |
| `m08_item_blocks` | `./audio/en/m08_item_blocks.mp3` | `en-US` | I want blocks! |
| `m08_ok_blocks` | `./audio/en/m08_ok_blocks.mp3` | `en-US` | Super! Blocks! |
| `m08_mem_prompt` | `./audio/en/m08_mem_prompt.mp3` | `en-US` | Tap two cards to match the toys! |
| `m08_mem_done` | `./audio/en/m08_mem_done.mp3` | `en-US` | Amazing! You found all the toy pairs! |
| `m08_q1_prompt` | `./audio/en/m08_q1_prompt.mp3` | `en-US` | Look! What do you want? |
| `m08_fb_q1` | `./audio/en/m08_fb_q1.mp3` | `en-US` | Aww, what a fun wish! Great English! |
| `m08_q2_prompt` | `./audio/en/m08_q2_prompt.mp3` | `en-US` | Beep boop! What do you want? |
| `m08_fb_q2` | `./audio/en/m08_fb_q2.mp3` | `en-US` | Beep boop! Awesome job saying I want a! |
| `m08_q3_prompt` | `./audio/en/m08_q3_prompt.mp3` | `en-US` | Make a big wish! What do you want? |
| `m08_fb_q3` | `./audio/en/m08_fb_q3.mp3` | `en-US` | What a wonderful wish! I hope it comes true! |
| `m08_q4_prompt` | `./audio/en/m08_q4_prompt.mp3` | `en-US` | What toy do you like? |
| `m08_q4_example` | `./audio/en/m08_q4_example.mp3` | `en-US` | I like my toy car! |
| `m08_fb_q4` | `./audio/en/m08_fb_q4.mp3` | `en-US` | Yay! That is such a cool toy! |
| `m08_q5_prompt` | `./audio/en/m08_q5_prompt.mp3` | `en-US` | What toy do you have at home? |
| `m08_q5_example` | `./audio/en/m08_q5_example.mp3` | `en-US` | I have blocks! |
| `m08_fb_q5` | `./audio/en/m08_fb_q5.mp3` | `en-US` | Awesome! Playing with your toys sounds so fun! |

### Misión 09 — HoneyBees — It's for My Family (26 clips nuevos)

| Audio ID | Archivo sugerido | Idioma | Guion exacto (`fallbackText`) |
|---|---|---|---|
| `m09_welcome` | `./audio/en/m09_welcome.mp3` | `en-US` | Hello! Let's pick special gifts for your family and say It's for my! |
| `m09_complete` | `./audio/en/m09_complete.mp3` | `en-US` | How sweet! Your family will love your gifts. Amazing job saying It's for my! |
| `m09_match_prompt` | `./audio/en/m09_match_prompt.mp3` | `en-US` | Listen! Who is this gift for? Tap the right family member! |
| `m09_match_done` | `./audio/en/m09_match_done.mp3` | `en-US` | Wonderful! Everyone in the family got a gift! |
| `m09_item_for_mom` | `./audio/en/m09_item_for_mom.mp3` | `en-US` | It's for my mom! |
| `m09_ok_for_mom` | `./audio/en/m09_ok_for_mom.mp3` | `en-US` | Sweet! It's for my mom! |
| `m09_item_for_dad` | `./audio/en/m09_item_for_dad.mp3` | `en-US` | It's for my dad! |
| `m09_ok_for_dad` | `./audio/en/m09_ok_for_dad.mp3` | `en-US` | Awesome! It's for my dad! |
| `m09_item_for_sister` | `./audio/en/m09_item_for_sister.mp3` | `en-US` | It's for my sister! |
| `m09_ok_for_sister` | `./audio/en/m09_ok_for_sister.mp3` | `en-US` | Yay! It's for my sister! |
| `m09_item_for_brother` | `./audio/en/m09_item_for_brother.mp3` | `en-US` | It's for my brother! |
| `m09_ok_for_brother` | `./audio/en/m09_ok_for_brother.mp3` | `en-US` | Cool! It's for my brother! |
| `m09_pick_prompt` | `./audio/en/m09_pick_prompt.mp3` | `en-US` | Tap two or three gifts to put in your family gift bag! |
| `m09_gift_teddy` | `./audio/en/m09_gift_teddy.mp3` | `en-US` | A teddy bear! It's for my family! |
| `m09_gift_ball` | `./audio/en/m09_gift_ball.mp3` | `en-US` | A ball! It's for my brother! |
| `m09_gift_hat` | `./audio/en/m09_gift_hat.mp3` | `en-US` | A hat! It's for my dad! |
| `m09_gift_doll` | `./audio/en/m09_gift_doll.mp3` | `en-US` | A doll! It's for my sister! |
| `m09_gift_robot` | `./audio/en/m09_gift_robot.mp3` | `en-US` | A robot! It's for my grandpa! |
| `m09_gift_umbrella` | `./audio/en/m09_gift_umbrella.mp3` | `en-US` | An umbrella! It's for my mom! |
| `m09_q1_prompt` | `./audio/en/m09_q1_prompt.mp3` | `en-US` | Look at this pretty gift! Who is it for? |
| `m09_q2_prompt` | `./audio/en/m09_q2_prompt.mp3` | `en-US` | Look at this cool gift! Who is it for? |
| `m09_q3_prompt` | `./audio/en/m09_q3_prompt.mp3` | `en-US` | Who is this special toy for? |
| `m09_q4_prompt` | `./audio/en/m09_q4_prompt.mp3` | `en-US` | Who is this fun ball for? |
| `m09_q5_prompt` | `./audio/en/m09_q5_prompt.mp3` | `en-US` | Look at your gift bag! Who is your gift for? |
| `m09_q5_example` | `./audio/en/m09_q5_example.mp3` | `en-US` | It's for my grandma! |
| `m09_fb_q5` | `./audio/en/m09_fb_q5.mp3` | `en-US` | What a big, generous heart! Wonderful English! |

### Misión 10 — HoneyBees — Things I Want to Do (24 clips nuevos)

| Audio ID | Archivo sugerido | Idioma | Guion exacto (`fallbackText`) |
|---|---|---|---|
| `m10_welcome` | `./audio/en/m10_welcome.mp3` | `en-US` | Let's move and have fun! Today we practice I want to and I can! |
| `m10_complete` | `./audio/en/m10_complete.mp3` | `en-US` | Woohoo! You can do so many cool things! Great job saying I want to and I can! |
| `m10_match_prompt` | `./audio/en/m10_match_prompt.mp3` | `en-US` | Listen to the action and tap the right picture! |
| `m10_match_done` | `./audio/en/m10_match_done.mp3` | `en-US` | Awesome! You know all six actions! |
| `m10_item_play` | `./audio/en/m10_item_play.mp3` | `en-US` | I want to play! |
| `m10_ok_play` | `./audio/en/m10_ok_play.mp3` | `en-US` | Yay! Let's play! |
| `m10_item_dance` | `./audio/en/m10_item_dance.mp3` | `en-US` | I want to dance! |
| `m10_ok_dance` | `./audio/en/m10_ok_dance.mp3` | `en-US` | Groovy! I want to dance! |
| `m10_item_run` | `./audio/en/m10_item_run.mp3` | `en-US` | I can run! |
| `m10_ok_run` | `./audio/en/m10_ok_run.mp3` | `en-US` | Zoom! I can run! |
| `m10_item_swim` | `./audio/en/m10_item_swim.mp3` | `en-US` | I want to swim! |
| `m10_ok_swim` | `./audio/en/m10_ok_swim.mp3` | `en-US` | Splash! I want to swim! |
| `m10_item_sing` | `./audio/en/m10_item_sing.mp3` | `en-US` | I can sing! |
| `m10_ok_sing` | `./audio/en/m10_ok_sing.mp3` | `en-US` | La la la! I can sing! |
| `m10_yn_prompt` | `./audio/en/m10_yn_prompt.mp3` | `en-US` | Look at the action picture! Yes or No? |
| `m10_yn_done` | `./audio/en/m10_yn_done.mp3` | `en-US` | Super action hero! You got them all! |
| `m10_q1_prompt` | `./audio/en/m10_q1_prompt.mp3` | `en-US` | What do you want to do today? |
| `m10_q2_prompt` | `./audio/en/m10_q2_prompt.mp3` | `en-US` | Can you dance? |
| `m10_q2_example` | `./audio/en/m10_q2_example.mp3` | `en-US` | Yes, I can dance! |
| `m10_q3_prompt` | `./audio/en/m10_q3_prompt.mp3` | `en-US` | Look how fast! What can you do? |
| `m10_q4_prompt` | `./audio/en/m10_q4_prompt.mp3` | `en-US` | Can you swim or sing? |
| `m10_q4_example` | `./audio/en/m10_q4_example.mp3` | `en-US` | I can swim! |
| `m10_q5_prompt` | `./audio/en/m10_q5_prompt.mp3` | `en-US` | Tell Benny: what do you want to do right now? |
| `m10_q5_example` | `./audio/en/m10_q5_example.mp3` | `en-US` | I want to sing! |

### Misión 11 — HoneyBees — I'm Going To... (25 clips nuevos)

| Audio ID | Archivo sugerido | Idioma | Guion exacto (`fallbackText`) |
|---|---|---|---|
| `m11_welcome` | `./audio/en/m11_welcome.mp3` | `en-US` | Hello planner! Let's talk about your fun plans and say I'm going to! |
| `m11_complete` | `./audio/en/m11_complete.mp3` | `en-US` | What an awesome plan! You are a superstar saying I'm going to! |
| `m11_match_prompt` | `./audio/en/m11_match_prompt.mp3` | `en-US` | Listen to Benny's plan and tap the right picture! |
| `m11_match_done` | `./audio/en/m11_match_done.mp3` | `en-US` | Super! You matched all of Benny's plans! |
| `m11_item_play` | `./audio/en/m11_item_play.mp3` | `en-US` | I'm going to play! |
| `m11_ok_play` | `./audio/en/m11_ok_play.mp3` | `en-US` | Yay! I'm going to play! |
| `m11_item_swim` | `./audio/en/m11_item_swim.mp3` | `en-US` | I'm going to swim! |
| `m11_ok_swim` | `./audio/en/m11_ok_swim.mp3` | `en-US` | Splash! I'm going to swim! |
| `m11_item_bath` | `./audio/en/m11_item_bath.mp3` | `en-US` | I'm going to take a bath! |
| `m11_item_jacket` | `./audio/en/m11_item_jacket.mp3` | `en-US` | I'm going to wear a jacket! |
| `m11_build_prompt` | `./audio/en/m11_build_prompt.mp3` | `en-US` | Tap two or three pictures to build your fun plan! |
| `m11_item_dance` | `./audio/en/m11_item_dance.mp3` | `en-US` | I'm going to dance! |
| `m11_item_sing` | `./audio/en/m11_item_sing.mp3` | `en-US` | I'm going to sing! |
| `m11_item_eat` | `./audio/en/m11_item_eat.mp3` | `en-US` | I'm going to eat! |
| `m11_item_bed` | `./audio/en/m11_item_bed.mp3` | `en-US` | I'm going to go to bed! |
| `m11_q1_prompt` | `./audio/en/m11_q1_prompt.mp3` | `en-US` | What are you going to do today? |
| `m11_q2_prompt` | `./audio/en/m11_q2_prompt.mp3` | `en-US` | Listen to the music! What are you going to do? |
| `m11_fb_q2` | `./audio/en/m11_fb_q2.mp3` | `en-US` | Awesome! Let's dance and sing! |
| `m11_q3_prompt` | `./audio/en/m11_q3_prompt.mp3` | `en-US` | It's sunny outside! What are you going to do? |
| `m11_q4_prompt` | `./audio/en/m11_q4_prompt.mp3` | `en-US` | What are you going to do tonight? |
| `m11_q4_example` | `./audio/en/m11_q4_example.mp3` | `en-US` | I'm going to brush my teeth! |
| `m11_fb_q4` | `./audio/en/m11_fb_q4.mp3` | `en-US` | Great bedtime plan! Sweet dreams later! |
| `m11_q5_prompt` | `./audio/en/m11_q5_prompt.mp3` | `en-US` | Tell Benny your favorite plan with I'm going to! |
| `m11_q5_example` | `./audio/en/m11_q5_example.mp3` | `en-US` | I'm going to play with my family! |
| `m11_fb_q5` | `./audio/en/m11_fb_q5.mp3` | `en-US` | Bravo! You are an amazing English planner! |

### Misión 12 — HoneyBees — My Little World Challenge (19 clips nuevos)

| Audio ID | Archivo sugerido | Idioma | Guion exacto (`fallbackText`) |
|---|---|---|---|
| `m12_welcome` | `./audio/en/m12_welcome.mp3` | `en-US` | Hooray! Welcome to the My Little World Challenge! Let's celebrate all the English you know! |
| `m12_complete` | `./audio/en/m12_complete.mp3` | `en-US` | You did it! You completed My Little World! Benny is so proud of you, champion! |
| `m12_match_prompt` | `./audio/en/m12_match_prompt.mp3` | `en-US` | Listen to Benny and tap the matching picture from My Little World! |
| `m12_match_done` | `./audio/en/m12_match_done.mp3` | `en-US` | Incredible listening! You mastered My Little World! |
| `m12_yn_prompt` | `./audio/en/m12_yn_prompt.mp3` | `en-US` | Challenge time! Look and listen: Yes or No? |
| `m12_yn_done` | `./audio/en/m12_yn_done.mp3` | `en-US` | Woohoo! Now you are ready for your final chat with Benny! |
| `m12_q1_prompt` | `./audio/en/m12_q1_prompt.mp3` | `en-US` | Hi champion! How are you and what are you wearing? |
| `m12_q1_example` | `./audio/en/m12_q1_example.mp3` | `en-US` | I'm happy! I'm wearing a t-shirt! |
| `m12_fb_q1` | `./audio/en/m12_fb_q1.mp3` | `en-US` | Awesome start! You look and sound amazing! |
| `m12_q2_prompt` | `./audio/en/m12_q2_prompt.mp3` | `en-US` | How is the weather today, and what do you need? |
| `m12_q2_example` | `./audio/en/m12_q2_example.mp3` | `en-US` | It's sunny! I need a hat! |
| `m12_q3_prompt` | `./audio/en/m12_q3_prompt.mp3` | `en-US` | Tell Benny about your family! Who is it and where are they? |
| `m12_q3_example` | `./audio/en/m12_q3_example.mp3` | `en-US` | This is my mom! She is in the kitchen! |
| `m12_q4_prompt` | `./audio/en/m12_q4_prompt.mp3` | `en-US` | Tell Benny your routine! First... then... |
| `m12_q5_prompt` | `./audio/en/m12_q5_prompt.mp3` | `en-US` | What toy do you want, or who is a gift for? |
| `m12_q5_example` | `./audio/en/m12_q5_example.mp3` | `en-US` | I want a ball! It's for my brother! |
| `m12_q6_prompt` | `./audio/en/m12_q6_prompt.mp3` | `en-US` | Final challenge! What are you going to do after class? |
| `m12_q6_example` | `./audio/en/m12_q6_example.mp3` | `en-US` | I'm going to play and dance! |
| `m12_fb_q6` | `./audio/en/m12_fb_q6.mp3` | `en-US` | Hooray! You finished My Little World! You are a true HoneyBees Champion! |
