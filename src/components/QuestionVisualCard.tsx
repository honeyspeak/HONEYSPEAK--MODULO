import { useEffect, useState } from 'react';
import feelingAngryImg from '../assets/images/feeling_angry_card_1795457580339.jpg';
import feelingHappyImg from '../assets/images/feeling_happy_card_1795457579079.jpg';
import feelingSadImg from '../assets/images/feeling_sad_card_1795457579112.jpg';
import feelingSleepyImg from '../assets/images/feeling_sleepy_card_1795457580170.jpg';
import feelingsGroupImg from '../assets/images/feelings_how_are_you_card_1795457580376.jpg';
import royalsCatImg from '../assets/images/royals_cat_card_1795509581926.jpg';
import royalsDogImg from '../assets/images/royals_dog_card_1795509582034.jpg';
import royalsGamesImg from '../assets/images/royals_games_card_1795472913486.jpg';
import royalsGreetingImg from '../assets/images/royals_greeting_card_1795472913401.jpg';
import royalsMusicImg from '../assets/images/royals_music_card_1795472912816.jpg';
import royalsPizzaImg from '../assets/images/royals_pizza_card_1795472914247.jpg';
import royalsSoccerImg from '../assets/images/royals_soccer_card_1795472914238.jpg';
import { HONEYBEES_MYSTERY_BOX_IMG } from '../data/week5VisualAssets';
import type { QuestionVisualType } from '../types/curriculum';
import { renderMyLittleWorldVisual } from './MyLittleWorldVisuals';
import { renderPresencialVisual } from './PresencialVisuals';

const STORYBOOK_ILLUSTRATIONS: Partial<
  Record<QuestionVisualType, { src: string; imgClassName?: string }>
> = {
  feeling_happy: { src: feelingHappyImg, imgClassName: 'object-cover object-center' },
  feeling_sad: { src: feelingSadImg, imgClassName: 'object-cover object-center' },
  feeling_angry: { src: feelingAngryImg, imgClassName: 'object-cover object-center' },
  feeling_sleepy: { src: feelingSleepyImg, imgClassName: 'object-cover object-center' },
  feelings: { src: feelingsGroupImg, imgClassName: 'object-cover object-top scale-[1.09]' },
  royals_greeting: { src: royalsGreetingImg, imgClassName: 'object-cover object-top' },
  royals_music: { src: royalsMusicImg, imgClassName: 'object-cover object-top' },
  royals_soccer: { src: royalsSoccerImg, imgClassName: 'object-cover object-center' },
  royals_games: { src: royalsGamesImg, imgClassName: 'object-cover object-center' },
  royals_pizza: { src: royalsPizzaImg, imgClassName: 'object-cover object-top' },
  royals_dog: { src: royalsDogImg, imgClassName: 'object-cover object-center' },
  royals_cat: { src: royalsCatImg, imgClassName: 'object-cover object-center' },
  mystery_box_closed: { src: HONEYBEES_MYSTERY_BOX_IMG, imgClassName: 'object-cover object-center' },
};

interface QuestionVisualCardProps {
  visualType: QuestionVisualType;
  label: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Large, joyful storybook picture cards tailored for non-reading 4–7 year olds.
 * Uses bespoke bundled storybook illustrations where available with instant inline SVG fallback.
 */
export function QuestionVisualCard({
  visualType,
  label,
  size = 'lg',
}: QuestionVisualCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [visualType]);

  const storybookAsset = STORYBOOK_ILLUSTRATIONS[visualType];

  if (storybookAsset && !imgFailed) {
    const photoWrapperClass =
      size === 'sm'
        ? 'w-16 h-12 rounded-xl bg-[#FFFDF2] border border-[#FFD600]/75 overflow-hidden shrink-0'
        : size === 'md'
          ? 'w-full aspect-[4/3] rounded-2xl bg-[#FFFDF2] border-2 border-[#FFD600]/65 overflow-hidden'
          : 'w-full max-w-[272px] sm:max-w-[300px] aspect-[4/3] rounded-3xl bg-[#FFFDF2] border-2 border-[#FFD600]/70 overflow-hidden shadow-sm';

    return (
      <div className={photoWrapperClass}>
        <img
          src={storybookAsset.src}
          alt={label}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`w-full h-full ${storybookAsset.imgClassName || 'object-cover'}`}
        />
      </div>
    );
  }

  const wrapperClass =
    size === 'sm'
      ? 'w-16 h-12 rounded-xl bg-[#FFFDF2] border border-[#FFD600]/70 p-1.5 flex items-center justify-center shrink-0'
      : size === 'md'
        ? 'w-full aspect-[4/3] rounded-2xl bg-[#FFFDF2] border-2 border-[#FFD600]/60 p-2.5 flex items-center justify-center'
        : 'w-full max-w-[260px] sm:max-w-[280px] aspect-[4/3] rounded-3xl bg-[#FFFDF2] border-2 border-[#FFD600]/60 flex items-center justify-center p-4 shadow-sm';

  const myLittleWorldVisual =
    renderMyLittleWorldVisual(visualType) ?? renderPresencialVisual(visualType);

  return (
    <div className={wrapperClass} role="img" aria-label={label}>
      {myLittleWorldVisual}

      {visualType === 'feelings' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <circle cx="72" cy="75" r="44" fill="#FFD600" stroke="#3D1C5A" strokeWidth="4" />
          <circle cx="57" cy="67" r="5" fill="#2A1442" />
          <circle cx="87" cy="67" r="5" fill="#2A1442" />
          <path d="M55 86 Q72 103 89 86" stroke="#2A1442" strokeWidth="5" strokeLinecap="round" />
          <circle cx="48" cy="80" r="6" fill="#FF8AA8" fillOpacity="0.6" />
          <circle cx="96" cy="80" r="6" fill="#FF8AA8" fillOpacity="0.6" />
          <circle cx="156" cy="84" r="32" fill="#EDE4F7" stroke="#663399" strokeWidth="3.5" />
          <path d="M144 80 Q149 85 154 80" stroke="#663399" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M160 80 Q165 85 170 80" stroke="#663399" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M148 95 Q156 101 164 95" stroke="#663399" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M148 26 L151 34 L159 36 L151 39 L148 47 L145 39 L137 36 L145 34 Z" fill="#FFD600" />
        </svg>
      )}

      {visualType === 'food' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <path d="M40 116 L76 32 L114 116 Z" fill="#FFD600" stroke="#3D1C5A" strokeWidth="4" strokeLinejoin="round" />
          <path d="M36 114 Q76 128 118 114" stroke="#E08B2B" strokeWidth="10" strokeLinecap="round" />
          <circle cx="76" cy="68" r="7" fill="#E64A4A" />
          <circle cx="64" cy="94" r="7" fill="#E64A4A" />
          <circle cx="89" cy="96" r="6.5" fill="#E64A4A" />
          <path
            d="M158 58 C142 54, 130 68, 132 88 C134 108, 146 118, 158 115 C170 118, 182 108, 184 88 C186 68, 174 54, 158 58 Z"
            fill="#F05252"
            stroke="#3D1C5A"
            strokeWidth="4"
          />
          <path d="M158 58 C158 45, 165 38, 172 36" stroke="#3D1C5A" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="171" cy="46" rx="10" ry="6" transform="rotate(-20 171 46)" fill="#4CAF50" stroke="#3D1C5A" strokeWidth="3" />
        </svg>
      )}

      {visualType === 'drink' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <path d="M48 48 L56 120 Q57 126 64 126 L94 126 Q101 126 102 120 L110 48 Z" fill="#E0F4FF" stroke="#3D1C5A" strokeWidth="4" strokeLinejoin="round" />
          <path d="M52 76 Q79 68 106 76 L102 120 Q101 124 94 124 L64 124 Q57 124 56 120 Z" fill="#5CC8FF" />
          <path d="M64 88 L66 112" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.8" />
          <path d="M168 24 L156 54" stroke="#663399" strokeWidth="6" strokeLinecap="round" />
          <path d="M132 54 L138 120 Q139 126 146 126 L172 126 Q179 126 180 120 L186 54 Z" fill="#FFD600" stroke="#3D1C5A" strokeWidth="4" strokeLinejoin="round" />
          <rect x="128" y="48" width="62" height="10" rx="5" fill="#FFFFFF" stroke="#3D1C5A" strokeWidth="3.5" />
          <circle cx="159" cy="92" r="12" fill="#FF9F1C" />
        </svg>
      )}

      {visualType === 'have_got' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="44" y="44" width="76" height="84" rx="24" fill="#663399" stroke="#2A1442" strokeWidth="4" />
          <path d="M66 44 C66 28, 98 28, 98 44" stroke="#2A1442" strokeWidth="5" strokeLinecap="round" />
          <rect x="58" y="84" width="48" height="30" rx="10" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
          <line x1="68" y1="95" x2="96" y2="95" stroke="#2A1442" strokeWidth="3.5" strokeLinecap="round" />
          <g transform="rotate(24 158 76)">
            <rect x="148" y="34" width="20" height="72" rx="4" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
            <rect x="148" y="24" width="20" height="14" rx="4" fill="#FF8AA8" stroke="#2A1442" strokeWidth="3.5" />
            <path d="M148 106 L158 124 L168 106 Z" fill="#FFE6B3" stroke="#2A1442" strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M155 118 L158 124 L161 118 Z" fill="#2A1442" />
          </g>
        </svg>
      )}

      {visualType === 'need' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <path d="M36 52 Q72 42 104 58 L104 118 Q72 106 36 116 Z" fill="#FFFFFF" stroke="#3D1C5A" strokeWidth="4" strokeLinejoin="round" />
          <path d="M172 52 Q136 42 104 58 L104 118 Q136 106 172 116 Z" fill="#FFF7CC" stroke="#3D1C5A" strokeWidth="4" strokeLinejoin="round" />
          <line x1="52" y1="74" x2="88" y2="74" stroke="#663399" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.45" />
          <line x1="52" y1="90" x2="82" y2="90" stroke="#663399" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.45" />
          <circle cx="152" cy="40" r="22" fill="#663399" />
          <path
            d="M152 49 C152 49 140 41 140 34 C140 30 143 27 147 27 C149.5 27 151.3 28.5 152 30.2 C152.7 28.5 154.5 27 157 27 C161 27 164 30 164 34 C164 41 152 49 152 49 Z"
            fill="#FFD600"
          />
        </svg>
      )}

      {visualType === 'jump' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <path d="M56 126 Q110 138 164 126" stroke="#663399" strokeOpacity="0.2" strokeWidth="6" strokeLinecap="round" />
          <path d="M68 110 C72 122, 82 126, 92 122" stroke="#FFD600" strokeWidth="4" strokeLinecap="round" />
          <path d="M152 110 C148 122, 138 126, 128 122" stroke="#FFD600" strokeWidth="4" strokeLinecap="round" />
          <circle cx="110" cy="42" r="18" fill="#FFD600" stroke="#3D1C5A" strokeWidth="4" />
          <circle cx="104" cy="40" r="2.5" fill="#2A1442" />
          <circle cx="116" cy="40" r="2.5" fill="#2A1442" />
          <path d="M104 47 Q110 53 116 47" stroke="#2A1442" strokeWidth="3" strokeLinecap="round" />
          <rect x="94" y="60" width="32" height="36" rx="14" fill="#663399" stroke="#2A1442" strokeWidth="4" />
          <path d="M94 68 L68 48" stroke="#2A1442" strokeWidth="6" strokeLinecap="round" />
          <path d="M126 68 L152 48" stroke="#2A1442" strokeWidth="6" strokeLinecap="round" />
          <path d="M102 96 L84 114" stroke="#2A1442" strokeWidth="6" strokeLinecap="round" />
          <path d="M118 96 L138 112" stroke="#2A1442" strokeWidth="6" strokeLinecap="round" />
          <path d="M46 86 L46 46 M38 56 L46 46 L54 56" stroke="#663399" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}

      {(visualType === 'wearing' || visualType === 'get_dressed') && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <path
            d="M44 46 L68 34 L84 44 C92 48 100 48 108 44 L124 34 L148 46 L138 72 L124 66 L124 122 L68 122 L68 66 L54 72 Z"
            fill="#663399"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M96 64 L99.5 73 L109 74 L102 80 L104 89 L96 84.5 L88 89 L90 80 L83 74 L92.5 73 Z"
            fill="#FFD600"
          />
          <path
            d="M144 102 L152 84 L168 88 C176 96 186 98 192 104 C196 108 194 118 186 118 L146 118 C140 118 140 110 144 102 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <line x1="142" y1="112" x2="192" y2="112" stroke="#FFFFFF" strokeWidth="3.5" />
        </svg>
      )}

      {visualType === 'morning_routine' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Rising golden morning sun */}
          <path d="M24 118 Q110 92 196 118" stroke="#663399" strokeOpacity="0.22" strokeWidth="6" strokeLinecap="round" />
          <circle cx="110" cy="84" r="38" fill="#FFD600" stroke="#3D1C5A" strokeWidth="4" />
          <path d="M110 22 V36 M52 46 L63 56 M168 46 L157 56 M34 84 H48 M172 84 H186" stroke="#FFD600" strokeWidth="6" strokeLinecap="round" />
          <circle cx="97" cy="78" r="4.5" fill="#2A1442" />
          <circle cx="123" cy="78" r="4.5" fill="#2A1442" />
          <path d="M96 94 Q110 106 124 94" stroke="#2A1442" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="88" cy="89" r="5" fill="#FF8AA8" fillOpacity="0.6" />
          <circle cx="132" cy="89" r="5" fill="#FF8AA8" fillOpacity="0.6" />
        </svg>
      )}

      {visualType === 'wake_up' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Smiling sun in window */}
          <circle cx="166" cy="40" r="20" fill="#FFD600" stroke="#3D1C5A" strokeWidth="3.5" />
          <path d="M166 12 V17 M194 40 H199 M140 24 L144 28 M188 24 L184 28" stroke="#FFD600" strokeWidth="4" strokeLinecap="round" />
          {/* Cozy bed */}
          <rect x="34" y="88" width="144" height="34" rx="10" fill="#663399" stroke="#2A1442" strokeWidth="4" />
          <rect x="34" y="64" width="18" height="68" rx="8" fill="#4B2273" stroke="#2A1442" strokeWidth="4" />
          <rect x="54" y="76" width="38" height="16" rx="8" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3.5" />
          {/* Happy waking child stretching */}
          <circle cx="96" cy="64" r="18" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3.5" />
          <circle cx="90" cy="62" r="2.5" fill="#2A1442" />
          <circle cx="102" cy="62" r="2.5" fill="#2A1442" />
          <path d="M90 70 Q96 75 102 70" stroke="#2A1442" strokeWidth="3" strokeLinecap="round" />
          <path d="M78 72 L60 50 M114 72 L132 50" stroke="#2A1442" strokeWidth="5" strokeLinecap="round" />
          {/* Blanket */}
          <path d="M88 88 H168 C174 88 178 92 178 98 V114 H88 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
        </svg>
      )}

      {visualType === 'wash_face' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Sparkling water droplets */}
          <path d="M52 44 C52 44 40 60 40 68 C40 75 45 80 52 80 C59 80 64 75 64 68 C64 60 52 44 52 44 Z" fill="#5CC8FF" stroke="#3D1C5A" strokeWidth="3.5" />
          <path d="M170 48 C170 48 160 62 160 69 C160 75 164 79 170 79 C176 79 180 75 180 69 C180 62 170 48 170 48 Z" fill="#5CC8FF" stroke="#3D1C5A" strokeWidth="3.5" />
          {/* Clean happy face + soap bubbles */}
          <circle cx="110" cy="76" r="40" fill="#FFE0A3" stroke="#3D1C5A" strokeWidth="4" />
          <circle cx="96" cy="70" r="4.5" fill="#2A1442" />
          <circle cx="124" cy="70" r="4.5" fill="#2A1442" />
          <path d="M95 88 Q110 100 125 88" stroke="#2A1442" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="78" cy="100" r="10" fill="#E0F4FF" stroke="#5CC8FF" strokeWidth="3" />
          <circle cx="144" cy="98" r="12" fill="#E0F4FF" stroke="#5CC8FF" strokeWidth="3" />
          <circle cx="134" cy="112" r="7" fill="#FFFFFF" stroke="#5CC8FF" strokeWidth="2.5" />
        </svg>
      )}

      {visualType === 'brush_teeth' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Big bright smiling tooth */}
          <path
            d="M78 36 C60 36, 48 52, 52 74 C56 96, 62 118, 74 118 C82 118, 86 102, 92 102 C98 102, 102 118, 110 118 C122 118, 128 96, 132 74 C136 52, 124 36, 106 36 C98 36, 95 42, 92 42 C89 42, 86 36, 78 36 Z"
            fill="#FFFFFF"
            stroke="#3D1C5A"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="80" cy="68" r="4" fill="#2A1442" />
          <circle cx="104" cy="68" r="4" fill="#2A1442" />
          <path d="M82 82 Q92 91 102 82" stroke="#2A1442" strokeWidth="4" strokeLinecap="round" />
          {/* Purple & yellow toothbrush */}
          <g transform="rotate(-18 158 84)">
            <rect x="114" y="84" width="84" height="14" rx="7" fill="#663399" stroke="#2A1442" strokeWidth="3.5" />
            <rect x="116" y="70" width="26" height="16" rx="4" fill="#FFD600" stroke="#2A1442" strokeWidth="3" />
            <path d="M116 66 Q129 56 142 66" fill="#5CC8FF" stroke="#2A1442" strokeWidth="2.5" />
          </g>
          {/* Sparkle */}
          <path d="M44 30 L47 38 L55 40 L47 43 L44 51 L41 43 L33 40 L41 38 Z" fill="#FFD600" />
        </svg>
      )}

      {visualType === 'eat_breakfast' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Cereal bowl */}
          <path d="M38 78 H142 C142 110 120 124 90 124 C60 124 38 110 38 78 Z" fill="#663399" stroke="#2A1442" strokeWidth="4" strokeLinejoin="round" />
          <ellipse cx="90" cy="78" rx="52" ry="12" fill="#FFF7CC" stroke="#2A1442" strokeWidth="3.5" />
          <circle cx="72" cy="76" r="6" fill="#FFD600" stroke="#E08B2B" strokeWidth="2" />
          <circle cx="92" cy="80" r="6" fill="#FF9F1C" stroke="#E08B2B" strokeWidth="2" />
          <circle cx="110" cy="75" r="6" fill="#FFD600" stroke="#E08B2B" strokeWidth="2" />
          {/* Spoon */}
          <path d="M112 72 L138 38" stroke="#2A1442" strokeWidth="6" strokeLinecap="round" />
          {/* Milk cup */}
          <rect x="154" y="60" width="36" height="58" rx="8" fill="#FFFFFF" stroke="#2A1442" strokeWidth="4" />
          <rect x="158" y="78" width="28" height="36" rx="4" fill="#E0F4FF" />
        </svg>
      )}

      {visualType === 'go_to_school' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Cheerful yellow school bus */}
          <rect x="30" y="42" width="156" height="72" rx="18" fill="#FFD600" stroke="#2A1442" strokeWidth="4" />
          <rect x="44" y="54" width="32" height="26" rx="6" fill="#E0F4FF" stroke="#2A1442" strokeWidth="3.5" />
          <rect x="86" y="54" width="32" height="26" rx="6" fill="#E0F4FF" stroke="#2A1442" strokeWidth="3.5" />
          <rect x="128" y="54" width="44" height="26" rx="6" fill="#E0F4FF" stroke="#2A1442" strokeWidth="3.5" />
          <rect x="30" y="88" width="156" height="10" fill="#663399" />
          {/* Wheels */}
          <circle cx="68" cy="116" r="16" fill="#2A1442" />
          <circle cx="68" cy="116" r="7" fill="#FFFFFF" />
          <circle cx="152" cy="116" r="16" fill="#2A1442" />
          <circle cx="152" cy="116" r="7" fill="#FFFFFF" />
        </svg>
      )}

      {visualType === 'tshirt' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <path
            d="M46 42 L76 26 L94 36 C104 41 116 41 126 36 L144 26 L174 42 L162 72 L146 65 L146 126 L74 126 L74 65 L58 72 Z"
            fill="#663399"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M110 56 L114.5 68 L127 69 L117.5 77.5 L120.5 90 L110 83.5 L99.5 90 L102.5 77.5 L93 69 L105.5 68 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {visualType === 'pants' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <path
            d="M66 24 H154 L162 128 H124 L110 68 L96 128 H58 Z"
            fill="#3B82F6"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <line x1="68" y1="38" x2="152" y2="38" stroke="#FFD600" strokeWidth="4" strokeLinecap="round" />
          <path d="M72 46 Q84 56 90 46" stroke="#1E3A8A" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M130 46 Q136 56 148 46" stroke="#1E3A8A" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="110" cy="31" r="4" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
        </svg>
      )}

      {visualType === 'shoes' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Left yellow sneaker */}
          <path
            d="M32 94 L46 66 L68 72 C78 82 92 84 100 92 C104 97 102 108 92 108 L36 108 C28 108 28 100 32 94 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <line x1="31" y1="101" x2="100" y2="101" stroke="#FFFFFF" strokeWidth="4" />
          <line x1="66" y1="78" x2="76" y2="75" stroke="#663399" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="72" y1="84" x2="82" y2="81" stroke="#663399" strokeWidth="3.5" strokeLinecap="round" />
          {/* Right yellow sneaker */}
          <path
            d="M118 82 L132 54 L154 60 C164 70 178 72 186 80 C190 85 188 96 178 96 L122 96 C114 96 114 88 118 82 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <line x1="117" y1="89" x2="186" y2="89" stroke="#FFFFFF" strokeWidth="4" />
          <line x1="152" y1="66" x2="162" y2="63" stroke="#663399" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="158" y1="72" x2="168" y2="69" stroke="#663399" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      )}

      {visualType === 'dress' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <path
            d="M84 24 L94 40 C104 45 116 45 126 40 L136 24 L148 34 L136 66 L166 126 H54 L84 66 L72 34 Z"
            fill="#EC4899"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect x="82" y="62" width="56" height="10" rx="5" fill="#FFD600" stroke="#2A1442" strokeWidth="3" />
          <circle cx="94" cy="96" r="5" fill="#FFF7CC" />
          <circle cx="114" cy="108" r="5" fill="#FFF7CC" />
          <circle cx="132" cy="94" r="5" fill="#FFF7CC" />
        </svg>
      )}

      {visualType === 'hat' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <path
            d="M52 94 C52 54, 78 38, 110 38 C142 38, 164 54, 164 94 Z"
            fill="#EF4444"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M44 94 C44 88, 130 86, 174 92 C192 95, 194 108, 174 110 C138 114, 56 108, 44 94 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="108" cy="36" r="7" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
          <path d="M108 42 C100 58, 98 74, 98 92" stroke="#2A1442" strokeWidth="3" strokeOpacity="0.35" />
        </svg>
      )}

      {visualType === 'jacket' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <path
            d="M40 48 L72 28 L94 34 L110 46 L126 34 L148 28 L180 48 L166 116 L146 110 L146 126 H74 V110 L54 116 Z"
            fill="#10B981"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <line x1="110" y1="46" x2="110" y2="126" stroke="#FFD600" strokeWidth="5" strokeLinecap="round" />
          <rect x="82" y="88" width="18" height="16" rx="4" fill="#059669" stroke="#2A1442" strokeWidth="3" />
          <rect x="120" y="88" width="18" height="16" rx="4" fill="#059669" stroke="#2A1442" strokeWidth="3" />
        </svg>
      )}

      {visualType === 'video_clothes' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Tablet / Video player screen */}
          <rect x="28" y="26" width="164" height="100" rx="18" fill="#663399" stroke="#2A1442" strokeWidth="4" />
          <rect x="40" y="38" width="140" height="76" rx="10" fill="#FFFDF2" stroke="#2A1442" strokeWidth="3" />
          {/* Play button in center */}
          <circle cx="88" cy="76" r="22" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
          <path d="M82 66 L100 76 L82 86 Z" fill="#2A1442" />
          {/* Mini clothing icons inside video */}
          <path
            d="M124 56 L136 50 L146 54 L156 50 L168 56 L163 68 L156 65 L156 96 H136 V65 L129 68 Z"
            fill="#EC4899"
            stroke="#2A1442"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {visualType === 'colors_clothes' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Colorful swatches + shirt */}
          <circle cx="52" cy="46" r="16" fill="#EF4444" stroke="#2A1442" strokeWidth="3.5" />
          <circle cx="52" cy="86" r="16" fill="#3B82F6" stroke="#2A1442" strokeWidth="3.5" />
          <circle cx="84" cy="112" r="16" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
          <circle cx="174" cy="46" r="16" fill="#10B981" stroke="#2A1442" strokeWidth="3.5" />
          <circle cx="174" cy="96" r="16" fill="#EC4899" stroke="#2A1442" strokeWidth="3.5" />
          <path
            d="M84 44 L104 34 L116 40 C122 43 128 43 134 40 L146 34 L164 44 L156 64 L146 59 L146 106 H102 V59 L92 64 Z"
            fill="#663399"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {visualType === 'feet_shoes' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Striped socks + sneakers */}
          <rect x="52" y="24" width="28" height="58" rx="10" fill="#FFFFFF" stroke="#2A1442" strokeWidth="4" />
          <line x1="54" y1="40" x2="78" y2="40" stroke="#663399" strokeWidth="5" />
          <line x1="54" y1="54" x2="78" y2="54" stroke="#FFD600" strokeWidth="5" />
          <path
            d="M44 82 H88 C100 82 110 92 110 104 C110 112 104 116 94 116 H46 C38 116 36 108 38 96 Z"
            fill="#3B82F6"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <line x1="38" y1="108" x2="108" y2="108" stroke="#FFFFFF" strokeWidth="4" />

          <rect x="128" y="34" width="28" height="58" rx="10" fill="#FFFFFF" stroke="#2A1442" strokeWidth="4" />
          <line x1="130" y1="50" x2="154" y2="50" stroke="#663399" strokeWidth="5" />
          <line x1="130" y1="64" x2="154" y2="64" stroke="#FFD600" strokeWidth="5" />
          <path
            d="M120 92 H164 C176 92 186 102 186 114 C186 122 180 126 170 126 H122 C114 126 112 118 114 106 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <line x1="114" y1="118" x2="184" y2="118" stroke="#FFFFFF" strokeWidth="4" />
        </svg>
      )}

      {visualType === 'feeling_happy' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Warm sunny sparkles */}
          <path d="M40 34 L43 43 L52 46 L43 49 L40 58 L37 49 L28 46 L37 43 Z" fill="#FFD600" />
          <path d="M180 28 L183 36 L191 39 L183 42 L180 50 L177 42 L169 39 L177 36 Z" fill="#663399" />
          <circle cx="176" cy="112" r="5" fill="#FFD600" />
          <circle cx="44" cy="116" r="4" fill="#FF8AA8" />
          {/* Radiant Happy Face */}
          <circle cx="110" cy="78" r="52" fill="#FFD600" stroke="#2A1442" strokeWidth="4.5" />
          {/* Joyful curved eyes */}
          <path d="M84 68 Q92 58 100 68" stroke="#2A1442" strokeWidth="4.8" strokeLinecap="round" />
          <path d="M120 68 Q128 58 136 68" stroke="#2A1442" strokeWidth="4.8" strokeLinecap="round" />
          {/* Rosy cheeks */}
          <ellipse cx="78" cy="84" rx="9" ry="6" fill="#FF8AA8" fillOpacity="0.65" />
          <ellipse cx="142" cy="84" rx="9" ry="6" fill="#FF8AA8" fillOpacity="0.65" />
          {/* Big open happy smile */}
          <path
            d="M84 86 Q110 118 136 86 Z"
            fill="#FFFFFF"
            stroke="#2A1442"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <path d="M97 101 Q110 95 123 101" stroke="#FF6B8B" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      )}

      {visualType === 'feeling_sad' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Gentle rain cloud */}
          <path
            d="M150 40 C150 32 157 26 165 27 C168 20 179 20 183 27 C190 27 195 33 195 40 C195 46 190 50 184 50 H158 C153 50 150 46 150 40 Z"
            fill="#D8ECFF"
            stroke="#663399"
            strokeWidth="3"
          />
          {/* Soft blue-lavender sad face */}
          <circle cx="106" cy="80" r="50" fill="#BFE2FF" stroke="#2A1442" strokeWidth="4.5" />
          {/* Gentle worried eyebrows */}
          <path d="M78 58 Q88 53 96 56" stroke="#2A1442" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M134 58 Q124 53 116 56" stroke="#2A1442" strokeWidth="3.8" strokeLinecap="round" />
          {/* Expressive round eyes */}
          <circle cx="88" cy="72" r="5.5" fill="#2A1442" />
          <circle cx="124" cy="72" r="5.5" fill="#2A1442" />
          <circle cx="86" cy="70" r="2" fill="#FFFFFF" />
          <circle cx="122" cy="70" r="2" fill="#FFFFFF" />
          {/* Cute glistening teardrop */}
          <path
            d="M78 82 C78 82 70 94 70 99 C70 103.5 73.6 107 78 107 C82.4 107 86 103.5 86 99 C86 94 78 82 78 82 Z"
            fill="#5CC8FF"
            stroke="#2A1442"
            strokeWidth="3"
          />
          {/* Gentle sad frown */}
          <path d="M90 104 Q106 90 122 104" stroke="#2A1442" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      )}

      {visualType === 'feeling_angry' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Playful cartoon steam puffs */}
          <circle cx="42" cy="54" r="10" fill="#FFE2D9" stroke="#E64A4A" strokeWidth="3" />
          <circle cx="32" cy="40" r="6" fill="#FFE2D9" stroke="#E64A4A" strokeWidth="2.5" />
          <circle cx="178" cy="54" r="10" fill="#FFE2D9" stroke="#E64A4A" strokeWidth="3" />
          <circle cx="188" cy="40" r="6" fill="#FFE2D9" stroke="#E64A4A" strokeWidth="2.5" />
          {/* Warm coral-red face */}
          <circle cx="110" cy="80" r="50" fill="#FF7B6B" stroke="#2A1442" strokeWidth="4.5" />
          {/* Furrowed V-shaped eyebrows */}
          <path d="M78 58 L100 68" stroke="#2A1442" strokeWidth="5" strokeLinecap="round" />
          <path d="M142 58 L120 68" stroke="#2A1442" strokeWidth="5" strokeLinecap="round" />
          {/* Determined eyes */}
          <circle cx="91" cy="76" r="5.5" fill="#2A1442" />
          <circle cx="129" cy="76" r="5.5" fill="#2A1442" />
          {/* Puffed cheeks */}
          <circle cx="76" cy="92" r="7" fill="#FF4D4D" fillOpacity="0.45" />
          <circle cx="144" cy="92" r="7" fill="#FF4D4D" fillOpacity="0.45" />
          {/* Zigzag / grumpy mouth */}
          <path
            d="M90 105 Q110 92 130 105"
            stroke="#2A1442"
            strokeWidth="4.8"
            strokeLinecap="round"
          />
        </svg>
      )}

      {visualType === 'feeling_sleepy' && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Cozy yellow crescent moon */}
          <path
            d="M44 24 C32 28 28 42 35 52 C42 62 56 64 64 56 C52 57 44 48 44 37 C44 32 45 28 44 24 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Floating Zzz letters */}
          <text x="156" y="42" fill="#663399" fontWeight="900" fontSize="22" fontFamily="sans-serif">
            Z
          </text>
          <text x="174" y="60" fill="#663399" fontWeight="800" fontSize="16" fontFamily="sans-serif">
            z
          </text>
          <text x="186" y="74" fill="#9B72C9" fontWeight="800" fontSize="13" fontFamily="sans-serif">
            z
          </text>
          {/* Soft lavender cozy face */}
          <circle cx="108" cy="82" r="50" fill="#E6D8FA" stroke="#2A1442" strokeWidth="4.5" />
          {/* Peaceful closed sleepy eyes */}
          <path d="M80 76 Q90 85 100 76" stroke="#2A1442" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M116 76 Q126 85 136 76" stroke="#2A1442" strokeWidth="4.5" strokeLinecap="round" />
          {/* Soft pink blush */}
          <ellipse cx="76" cy="89" rx="7" ry="4.5" fill="#FF8AA8" fillOpacity="0.5" />
          <ellipse cx="140" cy="89" rx="7" ry="4.5" fill="#FF8AA8" fillOpacity="0.5" />
          {/* Cute round yawning mouth */}
          <ellipse cx="108" cy="102" rx="10" ry="12" fill="#663399" stroke="#2A1442" strokeWidth="3.8" />
          <ellipse cx="108" cy="108" rx="6" ry="4" fill="#FF8AA8" />
        </svg>
      )}

      {(visualType === 'generic' ||
        visualType === 'royals_greeting' ||
        visualType === 'royals_music' ||
        visualType === 'royals_soccer' ||
        visualType === 'royals_games' ||
        visualType === 'royals_pizza' ||
        visualType === 'royals_dog' ||
        visualType === 'royals_cat') && (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <path
            d="M110 26 L124 58 L158 62 L132 85 L140 118 L110 100 L80 118 L88 85 L62 62 L96 58 Z"
            fill="#FFD600"
            stroke="#663399"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
}
