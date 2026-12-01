import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import royalBennyImg from '../assets/images/royal_benny_1795547910922.jpg';
import type { EquippedAccessoryValue } from '../data/lessonRewards';
import type { MascotMood } from '../types/curriculum';
import { BennyAccessoryOverlay } from './BennyAccessoryOverlay';

export type MascotVariant = 'default' | 'royal';

const MascotVariantContext = createContext<MascotVariant>('default');
const MascotAccessoryContext = createContext<EquippedAccessoryValue>('');

export function MascotVariantProvider({
  variant,
  accessory = '',
  children,
}: {
  variant: MascotVariant;
  accessory?: EquippedAccessoryValue;
  children: ReactNode;
}) {
  return (
    <MascotVariantContext.Provider value={variant}>
      <MascotAccessoryContext.Provider value={accessory}>
        {children}
      </MascotAccessoryContext.Provider>
    </MascotVariantContext.Provider>
  );
}

type BennyVisualKey =
  | 'reposo'
  | 'saluda'
  | 'habla'
  | 'escucha'
  | 'celebra'
  | 'anima'
  | 'canta';

const BENNY_SPRITES: Record<BennyVisualKey, string> = {
  reposo: './assets/aistudio/01_benny_reposo_021e7a6f.png',
  saluda: './assets/aistudio/02_benny_saluda_a6b2f574.png',
  habla: './assets/aistudio/03_benny_habla_e242de49.png',
  escucha: './assets/aistudio/04_benny_escucha_0c7bc6a9.png',
  celebra: './assets/aistudio/05_benny_celebra_28ee2f1f.png',
  anima: './assets/aistudio/06_benny_anima_df6d729d.png',
  canta: './assets/aistudio/07_benny_canta_f56543ec.png',
};

const BENNY_STATE_META: Record<
  BennyVisualKey,
  { motionClass: string; ariaEs: string }
> = {
  reposo: {
    motionClass: 'animate-benny-idle',
    ariaEs: 'Benny en reposo, listo para jugar',
  },
  saluda: {
    motionClass: 'animate-benny-greet',
    ariaEs: 'Benny saludando con alegría',
  },
  habla: {
    motionClass: 'animate-benny-speak',
    ariaEs: 'Benny hablando en inglés',
  },
  escucha: {
    motionClass: 'animate-benny-listen',
    ariaEs: 'Benny escuchando tu voz',
  },
  celebra: {
    motionClass: 'animate-benny-celebrate',
    ariaEs: 'Benny celebrando con estrellas',
  },
  anima: {
    motionClass: 'animate-benny-encourage',
    ariaEs: 'Benny animándote a intentarlo otra vez',
  },
  canta: {
    motionClass: 'animate-benny-sing',
    ariaEs: 'Benny cantando y bailando al ritmo de la música',
  },
};

let spritesPreloaded = false;

function preloadBennySprites() {
  if (spritesPreloaded || typeof window === 'undefined') return;
  spritesPreloaded = true;
  Object.values(BENNY_SPRITES).forEach((src) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
  });
}

function resolveBennyVisualKey(mood: MascotMood): BennyVisualKey {
  switch (mood) {
    case 'greeting':
      return 'saluda';
    case 'speaking':
      return 'habla';
    case 'listening':
      return 'escucha';
    case 'celebrating':
    case 'happy':
      return 'celebra';
    case 'retry':
    case 'thinking':
      return 'anima';
    case 'singing':
      return 'canta';
    case 'idle':
    default:
      return 'reposo';
  }
}

interface HoneyBotMascotProps {
  mood: MascotMood;
  size?: 'sm' | 'md' | 'lg';
  audioLevel?: number;
  variant?: MascotVariant;
  accessory?: EquippedAccessoryValue;
}

export function HoneyBotMascot({
  mood,
  size = 'lg',
  audioLevel = 0,
  variant,
  accessory,
}: HoneyBotMascotProps) {
  const contextVariant = useContext(MascotVariantContext);
  const contextAccessory = useContext(MascotAccessoryContext);
  const resolvedVariant = variant ?? contextVariant;
  const resolvedAccessory = accessory !== undefined ? accessory : contextAccessory;
  const isRoyal = resolvedVariant === 'royal';
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    preloadBennySprites();
  }, []);

  useEffect(() => {
    setImageFailed(false);
  }, [isRoyal]);

  const visualKey = resolveBennyVisualKey(mood);
  const spriteSrc = isRoyal ? royalBennyImg : BENNY_SPRITES[visualKey];
  const meta = BENNY_STATE_META[visualKey];

  const dimensions =
    size === 'sm'
      ? 'w-20 h-20 sm:w-24 sm:h-24'
      : size === 'md'
        ? 'w-32 h-32 sm:w-36 sm:h-36'
        : 'w-44 h-44 sm:w-52 sm:h-52';

  const listeningScale =
    visualKey === 'escucha' ? 1 + Math.min(0.14, audioLevel * 0.18) : 1;

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${dimensions}`}
      role="img"
      aria-label={meta.ariaEs}
    >
      {/* Audio-reactive purple aura when Benny is listening via microphone */}
      {visualKey === 'escucha' && (
        <div
          className="absolute inset-1 rounded-full bg-[#663399]/14 ring-2 ring-[#663399]/25 transition-transform duration-100 pointer-events-none"
          style={{ transform: `scale(${listeningScale})` }}
          aria-hidden="true"
        />
      )}

      {/* Subtle sound pulse when Benny is speaking */}
      {visualKey === 'habla' && (
        <div
          className="absolute inset-2 rounded-full bg-[#FFD600]/22 animate-ping pointer-events-none"
          style={{ animationDuration: '1.8s' }}
          aria-hidden="true"
        />
      )}

      {/* Golden celebration halo + twinkling stars when Benny celebrates */}
      {visualKey === 'celebra' && (
        <>
          <div
            className="absolute inset-1 rounded-full bg-[#FFD600]/24 transition-opacity duration-200 pointer-events-none"
            aria-hidden="true"
          />
          <svg
            viewBox="0 0 120 120"
            className="absolute -inset-2 w-[calc(100%+1rem)] h-[calc(100%+1rem)] pointer-events-none overflow-visible"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M16 24 L19 31 L26 32 L21 37 L22 44 L16 40 L10 44 L11 37 L6 32 L13 31 Z"
              fill="#FFD600"
              stroke="#663399"
              strokeWidth="1.8"
              className="animate-benny-sparkle"
              style={{ transformOrigin: '16px 34px' }}
            />
            <path
              d="M104 18 L106.5 23.5 L112 24.5 L108 28.5 L109 34 L104 31 L99 34 L100 28.5 L96 24.5 L101.5 23.5 Z"
              fill="#FFD600"
              stroke="#663399"
              strokeWidth="1.6"
              className="animate-benny-sparkle"
              style={{ transformOrigin: '104px 26px', animationDelay: '0.35s' }}
            />
            <circle
              cx="106"
              cy="92"
              r="3.2"
              fill="#663399"
              fillOpacity="0.55"
              className="animate-benny-sparkle"
              style={{ transformOrigin: '106px 92px', animationDelay: '0.55s' }}
            />
          </svg>
        </>
      )}

      {/* Floating musical accent notes when Benny sings & dances */}
      {visualKey === 'canta' && (
        <svg
          viewBox="0 0 120 120"
          className="absolute -inset-2 w-[calc(100%+1rem)] h-[calc(100%+1rem)] pointer-events-none overflow-visible"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M16 32 V18 L26 15 V28"
            stroke="#663399"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-benny-note"
            style={{ transformOrigin: '20px 24px' }}
          />
          <circle
            cx="13"
            cy="33"
            r="3.5"
            fill="#663399"
            className="animate-benny-note"
            style={{ transformOrigin: '20px 24px' }}
          />
          <path
            d="M102 26 V14 L111 12 V22"
            stroke="#FFD600"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-benny-note"
            style={{ transformOrigin: '106px 20px', animationDelay: '0.45s' }}
          />
          <circle
            cx="99"
            cy="27"
            r="3.2"
            fill="#FFD600"
            className="animate-benny-note"
            style={{ transformOrigin: '106px 20px', animationDelay: '0.45s' }}
          />
        </svg>
      )}

      {/* Official Benny Sprite (or Royal Benny with crown & headphones in Royals) */}
      {!imageFailed ? (
        <div className={`relative z-10 w-full h-full will-change-transform ${meta.motionClass}`}>
          <img
            src={spriteSrc}
            alt={isRoyal ? `Royal ${meta.ariaEs}` : meta.ariaEs}
            draggable={false}
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className={`w-full h-full object-contain pointer-events-none ${
              isRoyal ? 'rounded-full mix-blend-multiply scale-[1.04]' : ''
            }`}
          />
          {resolvedAccessory && <BennyAccessoryOverlay accessoryId={resolvedAccessory} />}
        </div>
      ) : (
        /* Resilient fallback icon if an image asset cannot be loaded */
        <div
          className={`relative z-10 w-full h-full rounded-full bg-[#FFF7CC] border-2 border-[#663399]/25 flex items-center justify-center font-display font-extrabold text-[#663399] ${meta.motionClass}`}
        >
          {isRoyal ? 'Royal Benny' : 'Benny'}
        </div>
      )}
    </div>
  );
}

export { HoneyBotMascot as BennyMascot };
