import type { BennyAccessoryId, EquippedAccessoryValue } from '../data/lessonRewards';

/**
 * Crisp, custom-illustrated SVG artwork for each of Benny's 8 unlockable accessories.
 * Used both as a standalone icon inside the Rewards Wardrobe / Chest and as a live
 * wearable overlay on HoneyBotMascot during normal lessons.
 */
export function AccessoryArtSvg({
  id,
  className = 'w-12 h-12',
}: {
  id: BennyAccessoryId;
  className?: string;
}) {
  switch (id) {
    case 'party_hat':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path d="M40 12 L62 60 Q40 68 18 60 Z" fill="#663399" stroke="#2A1442" strokeWidth="3" strokeLinejoin="round" />
          <path d="M31 32 L54 41" stroke="#FFD600" strokeWidth="5" strokeLinecap="round" />
          <path d="M24 48 L58 55" stroke="#FF7AA2" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="40" cy="11" r="7" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
          <circle cx="38" cy="24" r="3" fill="#FFF7CC" />
          <circle cx="48" cy="48" r="3" fill="#FFF7CC" />
        </svg>
      );

    case 'star_shades':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path d="M33 41 H47" stroke="#2A1442" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M22 25 L26 35 L36 36 L28.5 42.5 L31 53 L22 47 L13 53 L15.5 42.5 L8 36 L18 35 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M58 25 L62 35 L72 36 L64.5 42.5 L67 53 L58 47 L49 53 L51.5 42.5 L44 36 L54 35 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="22" cy="40" r="6" fill="#663399" />
          <circle cx="58" cy="40" r="6" fill="#663399" />
          <circle cx="20" cy="38" r="2" fill="#FFFFFF" />
          <circle cx="56" cy="38" r="2" fill="#FFFFFF" />
        </svg>
      );

    case 'headphones':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M16 46 C16 24 64 24 64 46"
            stroke="#663399"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M22 42 C22 28 58 28 58 42"
            stroke="#FFD600"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <rect x="8" y="40" width="14" height="24" rx="7" fill="#FFD600" stroke="#2A1442" strokeWidth="2.8" />
          <rect x="58" y="40" width="14" height="24" rx="7" fill="#FFD600" stroke="#2A1442" strokeWidth="2.8" />
          <rect x="13" y="45" width="4" height="14" rx="2" fill="#663399" />
          <rect x="63" y="45" width="4" height="14" rx="2" fill="#663399" />
        </svg>
      );

    case 'golden_crown':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M13 56 L17 26 L30 39 L40 19 L50 39 L63 26 L67 56 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect x="13" y="54" width="54" height="8" rx="3" fill="#F2B800" stroke="#2A1442" strokeWidth="2.8" />
          <circle cx="40" cy="43" r="4.5" fill="#663399" />
          <circle cx="25" cy="46" r="3" fill="#EC4899" />
          <circle cx="55" cy="46" r="3" fill="#10B981" />
          <circle cx="40" cy="18" r="3.5" fill="#FFF7CC" stroke="#2A1442" strokeWidth="2" />
        </svg>
      );

    case 'flower_crown':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 48 Q40 34 68 48"
            stroke="#15803D"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Left flower */}
          <circle cx="21" cy="43" r="8" fill="#FB7185" stroke="#2A1442" strokeWidth="2.2" />
          <circle cx="21" cy="43" r="3.2" fill="#FFD600" />
          {/* Center flower */}
          <circle cx="40" cy="36" r="10" fill="#FFD600" stroke="#2A1442" strokeWidth="2.4" />
          <circle cx="40" cy="36" r="4" fill="#663399" />
          {/* Right flower */}
          <circle cx="59" cy="43" r="8" fill="#A78BFA" stroke="#2A1442" strokeWidth="2.2" />
          <circle cx="59" cy="43" r="3.2" fill="#FFD600" />
          {/* Leaves */}
          <ellipse cx="30" cy="41" rx="4.5" ry="2.5" transform="rotate(-25 30 41)" fill="#22C55E" />
          <ellipse cx="50" cy="41" rx="4.5" ry="2.5" transform="rotate(25 50 41)" fill="#22C55E" />
        </svg>
      );

    case 'super_mask':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M9 36 C17 26 30 28 40 34 C50 28 63 26 71 36 C68 50 54 54 44 46 L40 43 L36 46 C26 54 12 50 9 36 Z"
            fill="#663399"
            stroke="#2A1442"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <ellipse cx="25" cy="40" rx="7" ry="4.8" fill="#FFFFFF" stroke="#2A1442" strokeWidth="2" />
          <ellipse cx="55" cy="40" rx="7" ry="4.8" fill="#FFFFFF" stroke="#2A1442" strokeWidth="2" />
          <path d="M40 28 L42 33 L47 33.5 L43 37 L44 42 L40 39.5 L36 42 L37 37 L33 33.5 L38 33 Z" fill="#FFD600" />
        </svg>
      );

    case 'wizard_hat':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <ellipse cx="40" cy="60" rx="30" ry="8" fill="#4B2273" stroke="#2A1442" strokeWidth="2.8" />
          <path
            d="M20 57 L38 14 C40 11 45 12 47 16 L60 57 Z"
            fill="#663399"
            stroke="#2A1442"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M23 50 Q40 55 57 50" stroke="#FFD600" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M40 27 L42 32 L47 32.5 L43.5 36 L44.5 41 L40 38.5 L35.5 41 L36.5 36 L33 32.5 L38 32 Z" fill="#FFD600" />
          <circle cx="32" cy="43" r="2.2" fill="#FFF7CC" />
        </svg>
      );

    case 'grad_cap':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M10 34 L40 20 L70 34 L40 48 Z"
            fill="#2A1442"
            stroke="#1A0B2B"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M22 41 V54 C22 59 58 59 58 54 V41"
            fill="#4B2273"
            stroke="#2A1442"
            strokeWidth="2.6"
          />
          <path d="M40 34 L63 40 V55" stroke="#FFD600" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="63" cy="57" r="4.5" fill="#FFD600" stroke="#2A1442" strokeWidth="2" />
        </svg>
      );
  }
}

/**
 * Positioned wearable overlay rendered right on top of HoneyBotMascot during normal lessons.
 */
export function BennyAccessoryOverlay({
  accessoryId,
}: {
  accessoryId: EquippedAccessoryValue;
}) {
  if (!accessoryId) return null;

  // Position each accessory naturally relative to Benny's sprite proportions
  const positionClass =
    accessoryId === 'star_shades'
      ? 'top-[25%] left-1/2 -translate-x-1/2 w-[54%]'
      : accessoryId === 'super_mask'
        ? 'top-[24%] left-1/2 -translate-x-1/2 w-[56%]'
        : accessoryId === 'headphones'
          ? 'top-[4%] left-1/2 -translate-x-1/2 w-[66%]'
          : accessoryId === 'flower_crown'
            ? 'top-[2%] left-1/2 -translate-x-1/2 w-[54%]'
            : accessoryId === 'grad_cap'
              ? '-top-[7%] left-1/2 -translate-x-1/2 w-[54%]'
              : accessoryId === 'wizard_hat'
                ? '-top-[14%] left-1/2 -translate-x-1/2 w-[52%]'
                : accessoryId === 'party_hat'
                  ? '-top-[12%] left-[52%] -translate-x-1/2 w-[44%] rotate-[6deg]'
                  : '-top-[9%] left-1/2 -translate-x-1/2 w-[46%]';

  return (
    <span
      className={`absolute z-20 pointer-events-none drop-shadow-sm ${positionClass}`}
      aria-hidden="true"
    >
      <AccessoryArtSvg id={accessoryId} className="w-full h-auto" />
    </span>
  );
}
