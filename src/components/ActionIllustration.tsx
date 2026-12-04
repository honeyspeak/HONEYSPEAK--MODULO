export type ActionIllustrationKind =
  | 'listen'
  | 'speak'
  | 'stop_mic'
  | 'example'
  | 'my_voice'
  | 'next_star'
  | 'match_cards'
  | 'fill_blanks'
  | 'yes_no'
  | 'memory_cards'
  | 'build_outfit'
  | 'help_benny'
  | 'spot_it'
  | 'connect_pairs'
  | 'magic_box'
  | 'ask_benny'
  | 'parent_help'
  | 'send_teacher';

interface ActionIllustrationProps {
  kind: ActionIllustrationKind;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  animated?: boolean;
}

/**
 * Storybook-style custom vector illustrations crafted for non-reading 4–7 year olds
 * and their parents. 100% offline, instant render, matching HoneyBot & QuestionVisualCard.
 */
export function ActionIllustration({
  kind,
  size = 'md',
  animated = false,
}: ActionIllustrationProps) {
  const sizeClass =
    size === 'xs'
      ? 'w-7 h-7'
      : size === 'sm'
        ? 'w-10 h-10'
        : size === 'lg'
          ? 'w-16 h-16'
          : 'w-12 h-12';

  const pulseClass = animated ? 'animate-pulse' : '';

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 select-none ${sizeClass} ${pulseClass}`}
      aria-hidden="true"
    >
      {kind === 'listen' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <circle cx="40" cy="40" r="36" fill="#FFF7CC" stroke="#FFD600" strokeWidth="3" />
          {/* Friendly purple+gold speaker */}
          <path
            d="M19 33 H29 L44 21 V59 L29 47 H19 C16.5 47 15 45.2 15 43 V37 C15 34.8 16.5 33 19 33 Z"
            fill="#663399"
            stroke="#2A1442"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect x="20" y="37" width="5" height="6" rx="2" fill="#FFD600" />
          {/* Sound waves */}
          <path
            d="M51 31 C55.5 35.5 55.5 44.5 51 49"
            stroke="#663399"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M58 24 C65.5 32 65.5 48 58 56"
            stroke="#FF9F1C"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Tiny joyful music sparkle */}
          <circle cx="57" cy="17" r="3.5" fill="#FFD600" stroke="#2A1442" strokeWidth="1.8" />
        </svg>
      )}

      {kind === 'speak' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <circle cx="40" cy="40" r="36" fill="#F3E8FF" stroke="#663399" strokeOpacity="0.3" strokeWidth="3" />
          {/* Cute cartoon microphone */}
          <rect x="29" y="15" width="22" height="32" rx="11" fill="#663399" stroke="#2A1442" strokeWidth="3" />
          {/* Smile on mic */}
          <circle cx="36" cy="28" r="2.2" fill="#FFFFFF" />
          <circle cx="44" cy="28" r="2.2" fill="#FFFFFF" />
          <path d="M36 34 Q40 38 44 34" stroke="#FFD600" strokeWidth="2.8" strokeLinecap="round" />
          {/* Stand */}
          <path
            d="M22 39 C22 50 30 56 40 56 C50 56 58 50 58 39"
            stroke="#2A1442"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <line x1="40" y1="56" x2="40" y2="65" stroke="#2A1442" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="30" y1="65" x2="50" y2="65" stroke="#2A1442" strokeWidth="3.5" strokeLinecap="round" />
          {/* Voice waves */}
          <path d="M16 28 Q13 33 16 38" stroke="#FFD600" strokeWidth="3" strokeLinecap="round" />
          <path d="M64 28 Q67 33 64 38" stroke="#FFD600" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}

      {kind === 'stop_mic' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <circle cx="40" cy="40" r="36" fill="#FFD600" stroke="#2A1442" strokeWidth="3" />
          <rect x="25" y="25" width="30" height="30" rx="8" fill="#663399" stroke="#2A1442" strokeWidth="3" />
        </svg>
      )}

      {kind === 'example' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <circle cx="40" cy="40" r="36" fill="#FFF7CC" stroke="#FFD600" strokeWidth="3" />
          {/* Glowing bulb */}
          <path
            d="M40 16 C28 16 21 24 21 34 C21 41 25 46 30 50 L31 55 H49 L50 50 C55 46 59 41 59 34 C59 24 52 16 40 16 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Cute happy face inside bulb */}
          <circle cx="34" cy="34" r="2.2" fill="#2A1442" />
          <circle cx="46" cy="34" r="2.2" fill="#2A1442" />
          <path d="M35 40 Q40 45 45 40" stroke="#2A1442" strokeWidth="2.8" strokeLinecap="round" />
          {/* Bulb base */}
          <rect x="32" y="55" width="16" height="8" rx="3" fill="#663399" stroke="#2A1442" strokeWidth="2.5" />
          {/* Spark rays */}
          <line x1="40" y1="8" x2="40" y2="12" stroke="#663399" strokeWidth="3" strokeLinecap="round" />
          <line x1="14" y1="22" x2="18" y2="25" stroke="#663399" strokeWidth="3" strokeLinecap="round" />
          <line x1="66" y1="22" x2="62" y2="25" stroke="#663399" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}

      {kind === 'my_voice' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <circle cx="40" cy="40" r="36" fill="#F3E8FF" stroke="#663399" strokeOpacity="0.28" strokeWidth="3" />
          {/* Cute purple headphones */}
          <path
            d="M18 44 V38 C18 25 27 16 40 16 C53 16 62 25 62 38 V44"
            stroke="#663399"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect x="13" y="40" width="13" height="22" rx="6" fill="#FFD600" stroke="#2A1442" strokeWidth="3" />
          <rect x="54" y="40" width="13" height="22" rx="6" fill="#FFD600" stroke="#2A1442" strokeWidth="3" />
          {/* Sound wave bars in center */}
          <line x1="33" y1="44" x2="33" y2="54" stroke="#663399" strokeWidth="4" strokeLinecap="round" />
          <line x1="40" y1="38" x2="40" y2="58" stroke="#663399" strokeWidth="4" strokeLinecap="round" />
          <line x1="47" y1="44" x2="47" y2="54" stroke="#663399" strokeWidth="4" strokeLinecap="round" />
        </svg>
      )}

      {kind === 'next_star' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <circle cx="40" cy="40" r="36" fill="#FFF7CC" stroke="#FFD600" strokeWidth="3" />
          {/* Golden Star */}
          <path
            d="M32 18 L36.5 27.5 L47 29 L39.5 36.2 L41.2 46.5 L32 41.5 L22.8 46.5 L24.5 36.2 L17 29 L27.5 27.5 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Bold forward arrow */}
          <path
            d="M42 54 H61 M53 46 L62 54 L53 62"
            stroke="#663399"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {kind === 'match_cards' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <circle cx="40" cy="40" r="36" fill="#FFF7CC" stroke="#FFD600" strokeWidth="3" />
          {/* Left audio card */}
          <rect x="13" y="24" width="24" height="30" rx="6" fill="#663399" stroke="#2A1442" strokeWidth="2.6" />
          <path d="M21 36 H25 L31 31 V47 L25 42 H21 Z" fill="#FFD600" />
          {/* Connecting arrow */}
          <path d="M38 39 H44" stroke="#2A1442" strokeWidth="3" strokeLinecap="round" />
          {/* Right picture card (mini shirt) */}
          <rect x="44" y="24" width="24" height="30" rx="6" fill="#FFFFFF" stroke="#2A1442" strokeWidth="2.6" />
          <path
            d="M49 34 L53 31 H59 L63 34 L61 38 L59 37 V47 H53 V37 L51 38 Z"
            fill="#5CC8FF"
            stroke="#2A1442"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Check badge */}
          <circle cx="62" cy="24" r="7" fill="#FFD600" stroke="#2A1442" strokeWidth="2" />
          <path d="M59 24 L61.2 26.2 L65.5 21.8" stroke="#2A1442" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}

      {kind === 'fill_blanks' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <circle cx="40" cy="40" r="36" fill="#F3E8FF" stroke="#663399" strokeOpacity="0.28" strokeWidth="3" />
          {/* Rounded answer card */}
          <rect x="14" y="21" width="44" height="38" rx="8" fill="#FFFFFF" stroke="#2A1442" strokeWidth="2.8" />
          {/* Top text line */}
          <line x1="21" y1="32" x2="45" y2="32" stroke="#663399" strokeWidth="3.5" strokeLinecap="round" />
          {/* Highlighted blank slot */}
          <rect x="20" y="40" width="28" height="11" rx="4" fill="#FFF7CC" stroke="#FFD600" strokeWidth="2.4" />
          <line x1="25" y1="46" x2="43" y2="46" stroke="#663399" strokeWidth="2.4" strokeDasharray="3 3" strokeLinecap="round" />
          {/* Friendly golden pencil writing in */}
          <g transform="translate(46 20) rotate(32)">
            <rect x="0" y="0" width="11" height="28" rx="3" fill="#FFD600" stroke="#2A1442" strokeWidth="2.6" />
            <rect x="0" y="0" width="11" height="7" rx="2.5" fill="#663399" stroke="#2A1442" strokeWidth="2.2" />
            <path d="M0 26 L5.5 36 L11 26 Z" fill="#FFFDF7" stroke="#2A1442" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M3.7 32.5 L5.5 36 L7.3 32.5 Z" fill="#2A1442" />
          </g>
        </svg>
      )}

      {kind === 'yes_no' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <circle cx="40" cy="40" r="36" fill="#FFF7CC" stroke="#FFD600" strokeWidth="3" />
          {/* Emerald YES badge */}
          <circle cx="29" cy="33" r="16" fill="#10B981" stroke="#2A1442" strokeWidth="2.8" />
          <path
            d="M22 33.5 L27 38.5 L36.5 28"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Coral NO badge */}
          <circle cx="51" cy="48" r="15" fill="#E14B4B" stroke="#2A1442" strokeWidth="2.8" />
          <path
            d="M45.5 42.5 L56.5 53.5 M56.5 42.5 L45.5 53.5"
            stroke="#FFFFFF"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          {/* Little golden sparkle */}
          <circle cx="56" cy="22" r="4" fill="#FFD600" stroke="#2A1442" strokeWidth="1.8" />
        </svg>
      )}

      {kind === 'memory_cards' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <circle cx="40" cy="40" r="36" fill="#F3E8FF" stroke="#663399" strokeOpacity="0.28" strokeWidth="3" />
          {/* Back purple card (tilted left) */}
          <g transform="rotate(-10 28 42)">
            <rect x="14" y="23" width="26" height="34" rx="6" fill="#663399" stroke="#2A1442" strokeWidth="2.6" />
            <circle cx="27" cy="40" r="5" fill="#FFD600" />
          </g>
          {/* Front white matching card (tilted right) */}
          <g transform="rotate(8 52 40)">
            <rect x="38" y="21" width="26" height="34" rx="6" fill="#FFFFFF" stroke="#2A1442" strokeWidth="2.6" />
            <path
              d="M51 29 L53.8 34.8 L60 35.6 L55.4 39.9 L56.6 46 L51 43 L45.4 46 L46.6 39.9 L42 35.6 L48.2 34.8 Z"
              fill="#FFD600"
              stroke="#2A1442"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      )}

      {kind === 'build_outfit' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <circle cx="40" cy="40" r="36" fill="#F3E8FF" stroke="#663399" strokeOpacity="0.28" strokeWidth="3" />
          {/* Card 1 */}
          <rect x="12" y="26" width="20" height="28" rx="5" fill="#FFFFFF" stroke="#2A1442" strokeWidth="2.4" />
          <circle cx="22" cy="34" r="5" fill="#FFD600" />
          <rect x="16" y="42" width="12" height="6" rx="2" fill="#663399" />
          {/* Card 2 */}
          <rect x="30" y="20" width="22" height="32" rx="6" fill="#FFF7CC" stroke="#663399" strokeWidth="2.8" />
          <path
            d="M35 31 L39 28 H43 L47 31 L45 35 L44 34 V44 H38 V34 L37 35 Z"
            fill="#FF8AA8"
            stroke="#2A1442"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Card 3 */}
          <rect x="50" y="28" width="18" height="26" rx="5" fill="#FFFFFF" stroke="#2A1442" strokeWidth="2.4" />
          <circle cx="59" cy="41" r="5" fill="#5CC8FF" stroke="#2A1442" strokeWidth="2" />
          {/* Star */}
          <circle cx="58" cy="18" r="4" fill="#FFD600" stroke="#2A1442" strokeWidth="1.8" />
        </svg>
      )}

      {kind === 'parent_help' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <circle cx="40" cy="40" r="36" fill="#FFF7CC" stroke="#FFD600" strokeWidth="3" />
          {/* Big adult + little child */}
          <circle cx="30" cy="27" r="8" fill="#663399" stroke="#2A1442" strokeWidth="2.6" />
          <path d="M18 56 C18 44 23 39 30 39 C37 39 42 44 42 56 Z" fill="#663399" stroke="#2A1442" strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="52" cy="36" r="6.5" fill="#FFD600" stroke="#2A1442" strokeWidth="2.6" />
          <path d="M42 56 C42 48 46 44 52 44 C58 44 62 48 62 56 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="2.6" strokeLinejoin="round" />
          {/* Heart above */}
          <path
            d="M44 25 C44 25 38 20.8 38 17.2 C38 15.2 39.6 13.8 41.5 13.8 C42.8 13.8 43.6 14.5 44 15.4 C44.4 14.5 45.2 13.8 46.5 13.8 C48.4 13.8 50 15.2 50 17.2 C50 20.8 44 25 44 25 Z"
            fill="#FF8AA8"
            stroke="#2A1442"
            strokeWidth="1.8"
          />
        </svg>
      )}

      {kind === 'help_benny' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <circle cx="40" cy="40" r="36" fill="#FFF7CC" stroke="#FFD600" strokeWidth="3" />
          {/* Friendly heart-star shield */}
          <path
            d="M40 59 C40 59 19 46.5 19 32.5 C19 24.5 25 19 32 19 C36.2 19 38.8 21.2 40 23.8 C41.2 21.2 43.8 19 48 19 C55 19 61 24.5 61 32.5 C61 46.5 40 59 40 59 Z"
            fill="#663399"
            stroke="#2A1442"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M40 28 L42.8 34 L49.4 34.8 L44.5 39.2 L45.8 45.6 L40 42.4 L34.2 45.6 L35.5 39.2 L30.6 34.8 L37.2 34 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {kind === 'magic_box' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <circle cx="40" cy="40" r="36" fill="#F3E8FF" stroke="#663399" strokeOpacity="0.3" strokeWidth="3" />
          {/* Gift / Magic box base */}
          <rect x="20" y="37" width="40" height="25" rx="6" fill="#663399" stroke="#2A1442" strokeWidth="2.8" />
          <rect x="36" y="37" width="8" height="25" fill="#FFD600" />
          {/* Slightly popped magic lid */}
          <g transform="rotate(-10 40 32)">
            <rect x="17" y="27" width="46" height="10" rx="4" fill="#FFD600" stroke="#2A1442" strokeWidth="2.8" />
          </g>
          {/* Floating stars popping out */}
          <path
            d="M40 12 L42.4 17.4 L48.2 18 L43.8 21.8 L45 27.4 L40 24.4 L35 27.4 L36.2 21.8 L31.8 18 L37.6 17.4 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="57" cy="20" r="3.2" fill="#FF8AA8" stroke="#2A1442" strokeWidth="1.6" />
        </svg>
      )}

      {kind === 'ask_benny' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <circle cx="40" cy="40" r="36" fill="#FFF7CC" stroke="#FFD600" strokeWidth="3" />
          {/* Kid question bubble */}
          <rect x="15" y="18" width="34" height="26" rx="10" fill="#663399" stroke="#2A1442" strokeWidth="2.6" />
          <path d="M24 44 L20 52 L31 44 Z" fill="#663399" stroke="#2A1442" strokeWidth="2.4" strokeLinejoin="round" />
          <text x="32" y="37" textAnchor="middle" fill="#FFD600" fontSize="19" fontWeight="900" fontFamily="sans-serif">
            ?
          </text>
          {/* Benny reply bubble */}
          <rect x="34" y="37" width="31" height="22" rx="9" fill="#FFFFFF" stroke="#2A1442" strokeWidth="2.6" />
          <path d="M55 59 L60 65 L49 59 Z" fill="#FFFFFF" stroke="#2A1442" strokeWidth="2.4" strokeLinejoin="round" />
          <text x="49.5" y="53" textAnchor="middle" fill="#663399" fontSize="16" fontWeight="900" fontFamily="sans-serif">
            !
          </text>
        </svg>
      )}

      {kind === 'spot_it' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <circle cx="40" cy="40" r="36" fill="#FFF7CC" stroke="#FFD600" strokeWidth="3" />
          {/* Storybook magnifying glass finding a glowing star */}
          <circle cx="35" cy="34" r="16" fill="#FFFFFF" stroke="#663399" strokeWidth="4" />
          <path
            d="M35 24 L37.7 30 L44.2 30.8 L39.4 35.1 L40.7 41.5 L35 38.3 L29.3 41.5 L30.6 35.1 L25.8 30.8 L32.3 30 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <line x1="47" y1="46" x2="60" y2="59" stroke="#2A1442" strokeWidth="6" strokeLinecap="round" />
          <line x1="47" y1="46" x2="60" y2="59" stroke="#FFD600" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}

      {kind === 'connect_pairs' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <circle cx="40" cy="40" r="36" fill="#F3E8FF" stroke="#663399" strokeOpacity="0.3" strokeWidth="3" />
          {/* Left dots */}
          <circle cx="21" cy="27" r="7" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
          <circle cx="21" cy="53" r="7" fill="#FF8AA8" stroke="#2A1442" strokeWidth="2.5" />
          {/* Right dots */}
          <circle cx="59" cy="27" r="7" fill="#5CC8FF" stroke="#2A1442" strokeWidth="2.5" />
          <circle cx="59" cy="53" r="7" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
          {/* Glowing connecting lines */}
          <path d="M28 28 C38 30 42 50 52 52" stroke="#663399" strokeWidth="4" strokeLinecap="round" />
          <path d="M28 52 C38 50 42 30 52 28" stroke="#10B981" strokeWidth="4" strokeLinecap="round" />
        </svg>
      )}

      {kind === 'send_teacher' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" fill="none">
          <circle cx="40" cy="40" r="36" fill="#F3E8FF" stroke="#663399" strokeOpacity="0.28" strokeWidth="3" />
          {/* Happy paper plane carrying a gold star */}
          <path
            d="M16 39 L63 20 L51 60 L38 47 L16 39 Z"
            fill="#663399"
            stroke="#2A1442"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M63 20 L38 47" stroke="#FFD600" strokeWidth="3" strokeLinecap="round" />
          <circle cx="24" cy="56" r="5" fill="#FFD600" stroke="#2A1442" strokeWidth="2" />
        </svg>
      )}
    </span>
  );
}
