import type { ReactElement } from 'react';
import type { QuestionVisualType } from '../types/curriculum';
import { renderExplorersRoyalsVisual } from './ExplorersRoyalsVisuals';

function renderConsistentToy(toy: 'teddy' | 'ball' | 'car') {
  if (toy === 'teddy') {
    return (
      <g>
        <circle cx="-18" cy="-24" r="10" fill="#C68642" stroke="#2A1442" strokeWidth="3.2" />
        <circle cx="18" cy="-24" r="10" fill="#C68642" stroke="#2A1442" strokeWidth="3.2" />
        <circle cx="-18" cy="-24" r="4.5" fill="#FFE0B5" />
        <circle cx="18" cy="-24" r="4.5" fill="#FFE0B5" />
        <ellipse cx="0" cy="18" rx="22" ry="19" fill="#C68642" stroke="#2A1442" strokeWidth="3.2" />
        <ellipse cx="0" cy="20" rx="11" ry="10" fill="#FFE0B5" />
        <circle cx="0" cy="-8" r="18" fill="#C68642" stroke="#2A1442" strokeWidth="3.2" />
        <ellipse cx="0" cy="-3" rx="8.5" ry="6.5" fill="#FFE0B5" />
        <circle cx="-6.5" cy="-12" r="2.5" fill="#2A1442" />
        <circle cx="6.5" cy="-12" r="2.5" fill="#2A1442" />
        <ellipse cx="0" cy="-6" rx="3.5" ry="2.5" fill="#2A1442" />
        <path
          d="M-8 7 L0 11 L8 7 L8 15 L0 11 L-8 15 Z"
          fill="#FF6B9D"
          stroke="#2A1442"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </g>
    );
  }
  if (toy === 'ball') {
    return (
      <g>
        <circle cx="0" cy="0" r="24" fill="#FFD600" stroke="#2A1442" strokeWidth="3.6" />
        <path d="M-17 -16 Q0 0 -17 16" stroke="#663399" strokeWidth="5" strokeLinecap="round" />
        <path d="M17 -16 Q0 0 17 16" stroke="#FF6B6B" strokeWidth="5" strokeLinecap="round" />
        <circle cx="0" cy="0" r="7.5" fill="#FFFFFF" stroke="#2A1442" strokeWidth="2.5" />
        <circle cx="0" cy="0" r="3" fill="#663399" />
      </g>
    );
  }
  return (
    <g>
      <path
        d="M-26 2 L-16 -14 H16 L26 2 H34 C37 2 39 5 39 8 V16 H-39 V8 C-39 4 -36 2 -32 2 Z"
        fill="#FF5C5C"
        stroke="#2A1442"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path d="M-14 -10 H-1 V0 H-20 Z" fill="#BFE8FF" stroke="#2A1442" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M3 -10 H14 L20 0 H3 Z" fill="#BFE8FF" stroke="#2A1442" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="-19" cy="17" r="8.5" fill="#2A1442" />
      <circle cx="-19" cy="17" r="3.8" fill="#FFD600" />
      <circle cx="19" cy="17" r="8.5" fill="#2A1442" />
      <circle cx="19" cy="17" r="3.8" fill="#FFD600" />
    </g>
  );
}

function renderToyBoxPrepositionScene(
  toy: 'teddy' | 'ball' | 'car',
  position: 'in' | 'on' | 'under',
): ReactElement {
  if (position === 'in') {
    const toyOffsetY = toy === 'car' ? 54 : toy === 'ball' ? 58 : 56;
    return (
      <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
        <rect x="12" y="12" width="196" height="126" rx="22" fill="#F6EEFF" />
        {/* Warm workshop floor */}
        <path d="M22 124 H198" stroke="#D8C4EC" strokeWidth="5" strokeLinecap="round" />
        {/* Open box interior back */}
        <path
          d="M54 64 L70 46 H150 L166 64 Z"
          fill="#4B2273"
          stroke="#2A1442"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Open side flaps */}
        <path d="M54 64 L36 50 L50 40 L68 52 Z" fill="#8A4FC7" stroke="#2A1442" strokeWidth="3.2" strokeLinejoin="round" />
        <path d="M166 64 L184 50 L170 40 L152 52 Z" fill="#8A4FC7" stroke="#2A1442" strokeWidth="3.2" strokeLinejoin="round" />
        {/* Consistent toy sitting INSIDE the open box */}
        <g transform={`translate(110, ${toyOffsetY}) scale(0.95)`}>{renderConsistentToy(toy)}</g>
        {/* Front purple gift box wall covering lower half of toy */}
        <rect x="54" y="64" width="112" height="58" rx="9" fill="#663399" stroke="#2A1442" strokeWidth="3.8" />
        {/* Signature golden ribbon on box */}
        <rect x="102" y="64" width="16" height="58" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
        <rect x="54" y="88" width="112" height="12" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
      </svg>
    );
  }

  if (position === 'on') {
    const toyOffsetY = toy === 'car' ? 50 : toy === 'ball' ? 46 : 42;
    return (
      <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
        <rect x="12" y="12" width="196" height="126" rx="22" fill="#FFFDF0" />
        <path d="M22 126 H198" stroke="#EAD9A6" strokeWidth="5" strokeLinecap="round" />
        {/* Closed purple gift box on floor */}
        <rect x="54" y="76" width="112" height="48" rx="9" fill="#663399" stroke="#2A1442" strokeWidth="3.8" />
        <rect x="48" y="68" width="124" height="14" rx="6" fill="#7D42B8" stroke="#2A1442" strokeWidth="3.5" />
        <rect x="102" y="68" width="16" height="56" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
        <rect x="54" y="96" width="112" height="10" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
        {/* Consistent toy perched squarely ON TOP of the closed box */}
        <g transform={`translate(110, ${toyOffsetY}) scale(0.88)`}>{renderConsistentToy(toy)}</g>
      </svg>
    );
  }

  // position === 'under'
  const toyOffsetY = toy === 'car' ? 102 : toy === 'ball' ? 100 : 98;
  return (
    <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
      <rect x="12" y="12" width="196" height="126" rx="22" fill="#EEF8FF" />
      {/* Workshop wooden floor */}
      <path d="M22 126 H198" stroke="#BFD8EC" strokeWidth="5" strokeLinecap="round" />
      {/* Raised purple & gold box propped on twin wooden blocks so space UNDER the box is unmistakable */}
      <rect x="56" y="70" width="14" height="54" rx="4" fill="#D9A86C" stroke="#2A1442" strokeWidth="3" />
      <rect x="150" y="70" width="14" height="54" rx="4" fill="#D9A86C" stroke="#2A1442" strokeWidth="3" />
      {/* Soft shadow beneath the box */}
      <ellipse cx="110" cy="122" rx="44" ry="6" fill="#2A1442" fillOpacity="0.14" />
      {/* Purple & gold gift box ABOVE the toy */}
      <rect x="52" y="24" width="116" height="46" rx="9" fill="#663399" stroke="#2A1442" strokeWidth="3.8" />
      <rect x="46" y="20" width="128" height="12" rx="5" fill="#7D42B8" stroke="#2A1442" strokeWidth="3.2" />
      <rect x="102" y="20" width="16" height="50" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
      <rect x="52" y="42" width="116" height="9" fill="#FFD600" stroke="#2A1442" strokeWidth="2.2" />
      {/* Consistent toy tucked clearly UNDER the box */}
      <g transform={`translate(110, ${toyOffsetY}) scale(0.84)`}>{renderConsistentToy(toy)}</g>
    </svg>
  );
}

/**
 * Custom offline inline SVG visual cards for the Presencial "My Environment" curriculum
 * across HoneyBees (4-7), Explorers (7-9), and Royals (10-13).
 * Clean silhouettes, zero external URLs, zero text baked into Week 5 illustrations.
 */
export function renderPresencialVisual(visualType: QuestionVisualType): ReactElement | null {
  const explorersRoyals = renderExplorersRoyalsVisual(visualType);
  if (explorersRoyals) return explorersRoyals;

  switch (visualType) {
    case 'gift_book':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#EEF4FF" />
          {/* Closed hardcover storybook with bookmark & star */}
          <rect x="64" y="28" width="92" height="96" rx="12" fill="#663399" stroke="#2A1442" strokeWidth="4" />
          <rect x="64" y="28" width="18" height="96" rx="6" fill="#4B2273" stroke="#2A1442" strokeWidth="4" />
          <rect x="92" y="42" width="52" height="32" rx="8" fill="#FFF7E6" stroke="#2A1442" strokeWidth="3" />
          <polygon
            points="118,48 121,55 129,56 123,61 125,68 118,64 111,68 113,61 107,56 115,55"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <line x1="94" y1="88" x2="142" y2="88" stroke="#FFD600" strokeWidth="4" strokeLinecap="round" />
          <line x1="94" y1="100" x2="132" y2="100" stroke="#E2D4F4" strokeWidth="3.5" strokeLinecap="round" />
          {/* Ribbon bookmark */}
          <path d="M132 124 V136 L138 131 L144 136 V124 Z" fill="#F43F5E" stroke="#2A1442" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );

    case 'toy_train':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#FFF7E6" />
          <line x1="26" y1="120" x2="194" y2="120" stroke="#663399" strokeWidth="4" strokeLinecap="round" />
          <circle cx="64" cy="34" r="10" fill="#FFFFFF" stroke="#663399" strokeWidth="3" />
          <circle cx="80" cy="28" r="8" fill="#FFFFFF" stroke="#663399" strokeWidth="3" />
          <rect x="56" y="48" width="16" height="24" rx="4" fill="#FF9F1C" stroke="#2A1442" strokeWidth="3.5" />
          <rect x="44" y="70" width="76" height="36" rx="10" fill="#663399" stroke="#2A1442" strokeWidth="4" />
          <rect x="108" y="46" width="58" height="60" rx="10" fill="#FFD600" stroke="#2A1442" strokeWidth="4" />
          <rect x="120" y="56" width="34" height="24" rx="6" fill="#E0F4FF" stroke="#2A1442" strokeWidth="3.5" />
          <path d="M44 96 L30 108 H48 Z" fill="#FF5D8F" stroke="#2A1442" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="66" cy="110" r="12" fill="#FFFFFF" stroke="#2A1442" strokeWidth="4" />
          <circle cx="66" cy="110" r="4.5" fill="#663399" />
          <circle cx="104" cy="110" r="12" fill="#FFFFFF" stroke="#2A1442" strokeWidth="4" />
          <circle cx="104" cy="110" r="4.5" fill="#663399" />
          <circle cx="144" cy="110" r="14" fill="#FFFFFF" stroke="#2A1442" strokeWidth="4" />
          <circle cx="144" cy="110" r="5" fill="#FF5D8F" />
        </svg>
      );

    /* ── Toy-specific unambiguous preposition cards (same toy + same box, ONLY position changes, ZERO text) ── */
    case 'teddy_in_box':
    case 'toy_in_box':
      return renderToyBoxPrepositionScene('teddy', 'in');

    case 'teddy_on_box':
      return renderToyBoxPrepositionScene('teddy', 'on');

    case 'teddy_under_box':
      return renderToyBoxPrepositionScene('teddy', 'under');

    case 'ball_in_box':
      return renderToyBoxPrepositionScene('ball', 'in');

    case 'ball_on_box':
    case 'toy_on_box':
      return renderToyBoxPrepositionScene('ball', 'on');

    case 'ball_under_box':
      return renderToyBoxPrepositionScene('ball', 'under');

    case 'car_in_box':
      return renderToyBoxPrepositionScene('car', 'in');

    case 'car_on_box':
      return renderToyBoxPrepositionScene('car', 'on');

    case 'car_under_box':
    case 'toy_under_box':
      return renderToyBoxPrepositionScene('car', 'under');

    case 'mystery_box_closed':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#FAF5FF" />
          <rect x="64" y="54" width="92" height="68" rx="12" fill="#663399" stroke="#2A1442" strokeWidth="4" />
          <rect x="58" y="44" width="104" height="16" rx="7" fill="#7D42B8" stroke="#2A1442" strokeWidth="3.8" />
          <rect x="102" y="44" width="16" height="78" fill="#FFD600" stroke="#2A1442" strokeWidth="2.8" />
          <rect x="64" y="82" width="92" height="12" fill="#FFD600" stroke="#2A1442" strokeWidth="2.8" />
          <path d="M110 44 C92 22 72 30 90 44 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M110 44 C128 22 148 30 130 44 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M44 40 L47 47 L54 49 L47 52 L44 59 L41 52 L34 49 L41 47 Z" fill="#FFD600" />
          <path d="M176 34 L179 41 L186 43 L179 46 L176 53 L173 46 L166 43 L173 41 Z" fill="#FFD600" />
        </svg>
      );

    case 'christmas_wishlist':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#FFF7F8" />
          <rect x="54" y="26" width="84" height="100" rx="12" fill="#FFFFFF" stroke="#2A1442" strokeWidth="4" />
          <rect x="78" y="18" width="36" height="14" rx="6" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
          <circle cx="72" cy="54" r="5" fill="#10B981" />
          <line x1="84" y1="54" x2="124" y2="54" stroke="#663399" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="72" cy="76" r="5" fill="#FF5D8F" />
          <line x1="84" y1="76" x2="120" y2="76" stroke="#663399" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="72" cy="98" r="5" fill="#FFD600" />
          <line x1="84" y1="98" x2="116" y2="98" stroke="#663399" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="144" y="74" width="46" height="46" rx="8" fill="#10B981" stroke="#2A1442" strokeWidth="3.8" />
          <rect x="162" y="74" width="10" height="46" fill="#FFD600" />
          <rect x="144" y="92" width="46" height="10" fill="#FFD600" />
          <path d="M167 32 L171 42 L182 44 L173 51 L176 62 L167 56 L158 62 L161 51 L152 44 L163 42 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );

    /* ── Explorers & Royals Week 5: Action Scenes showing characters actively performing each activity (ZERO text) ── */
    case 'xmas_cookies':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#FFF7EB" />
          {/* Kitchen counter */}
          <rect x="18" y="88" width="184" height="44" rx="12" fill="#FDE6C4" stroke="#2A1442" strokeWidth="3.2" />
          {/* Cheerful baker character in purple apron & chef hat frosting cookies */}
          <path
            d="M46 42 C38 40 38 28 48 26 C52 18 68 18 72 26 C82 28 82 40 74 42 Z"
            fill="#FFFFFF"
            stroke="#2A1442"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="60" cy="54" r="16" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3.2" />
          <circle cx="55" cy="52" r="2.2" fill="#2A1442" />
          <circle cx="65" cy="52" r="2.2" fill="#2A1442" />
          <path d="M55 60 Q60 65 65 60" stroke="#2A1442" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M40 90 C40 74 80 74 80 90 Z" fill="#663399" stroke="#2A1442" strokeWidth="3.2" />
          {/* Hand holding piping bag decorating star cookie */}
          <path d="M74 78 L98 84" stroke="#FFE0A3" strokeWidth="7" strokeLinecap="round" />
          <path d="M94 74 L112 86 L92 90 Z" fill="#FF6B9D" stroke="#2A1442" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Baking tray with star & tree cookies */}
          <rect x="92" y="92" width="98" height="32" rx="8" fill="#E2E8F0" stroke="#2A1442" strokeWidth="3.2" />
          <path
            d="M118 96 L122 103 L130 104 L124 109 L126 117 L118 113 L110 117 L112 109 L106 104 L114 103 Z"
            fill="#D97706"
            stroke="#2A1442"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M160 95 L174 117 H146 Z" fill="#10B981" stroke="#2A1442" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="160" cy="106" r="2.2" fill="#FFD600" />
          <circle cx="155" cy="112" r="2.2" fill="#FF5D8F" />
          <circle cx="165" cy="112" r="2.2" fill="#FFFFFF" />
        </svg>
      );

    case 'xmas_tree':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#ECFDF5" />
          {/* Evergreen tree on right */}
          <rect x="128" y="108" width="20" height="20" rx="4" fill="#92400E" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M138 30 L168 64 H108 Z" fill="#10B981" stroke="#2A1442" strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M138 52 L176 88 H100 Z" fill="#059669" stroke="#2A1442" strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M138 74 L184 112 H92 Z" fill="#047857" stroke="#2A1442" strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M138 18 L141 25 L149 26 L143 31 L145 38 L138 34 L131 38 L133 31 L127 26 L135 25 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Ornaments already on tree */}
          <circle cx="148" cy="72" r="5" fill="#FFD600" stroke="#2A1442" strokeWidth="2" />
          <circle cx="128" cy="94" r="5" fill="#663399" stroke="#2A1442" strokeWidth="2" />
          <circle cx="156" cy="98" r="5" fill="#FF5D8F" stroke="#2A1442" strokeWidth="2" />
          {/* Character reaching up to hang a purple ornament on the tree */}
          <circle cx="62" cy="58" r="16" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M47 52 C49 38 75 38 77 52 Z" fill="#4B2273" stroke="#2A1442" strokeWidth="2.8" />
          <circle cx="58" cy="57" r="2.2" fill="#2A1442" />
          <circle cx="68" cy="57" r="2.2" fill="#2A1442" />
          <path d="M58 64 Q64 69 69 64" stroke="#2A1442" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="46" y="75" width="32" height="36" rx="10" fill="#663399" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M74 82 L106 60" stroke="#FFE0A3" strokeWidth="7" strokeLinecap="round" />
          {/* Hanging ornament in hand */}
          <circle cx="110" cy="60" r="7.5" fill="#FFD600" stroke="#2A1442" strokeWidth="2.8" />
          <path d="M100 46 L102 51 M118 46 L116 51" stroke="#FFD600" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'xmas_wrap_presents':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#FDF2F8" />
          {/* Table surface */}
          <rect x="18" y="92" width="184" height="38" rx="12" fill="#FDE6C4" stroke="#2A1442" strokeWidth="3.2" />
          {/* Smiling character leaning over table tying a golden bow */}
          <circle cx="62" cy="48" r="16" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M46 44 C48 28 76 28 78 44 Z" fill="#663399" stroke="#2A1442" strokeWidth="2.8" />
          <circle cx="57" cy="48" r="2.2" fill="#2A1442" />
          <circle cx="67" cy="48" r="2.2" fill="#2A1442" />
          <path d="M57 55 Q62 60 67 55" stroke="#2A1442" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M42 92 C42 68 82 68 82 92 Z" fill="#10B981" stroke="#2A1442" strokeWidth="3.2" />
          {/* Hands tying ribbon on gift */}
          <path d="M72 78 L98 70" stroke="#FFE0A3" strokeWidth="7" strokeLinecap="round" />
          <path d="M160 80 L132 70" stroke="#FFE0A3" strokeWidth="7" strokeLinecap="round" />
          {/* Gift box being wrapped */}
          <rect x="86" y="72" width="64" height="50" rx="8" fill="#663399" stroke="#2A1442" strokeWidth="3.6" />
          <rect x="112" y="72" width="12" height="50" fill="#FFD600" />
          <rect x="86" y="92" width="64" height="11" fill="#FFD600" />
          <path d="M118 72 C104 54 90 62 104 72 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="2.8" />
          <path d="M118 72 C132 54 146 62 132 72 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="2.8" />
          {/* Wrapping paper roll beside box */}
          <rect x="164" y="64" width="20" height="58" rx="8" fill="#EF4444" stroke="#2A1442" strokeWidth="3" />
          <ellipse cx="174" cy="64" rx="10" ry="4" fill="#FECACA" stroke="#2A1442" strokeWidth="2.4" />
        </svg>
      );

    case 'xmas_exchange_gifts':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#F5EEFF" />
          {/* Friend 1 on left handing purple gift */}
          <circle cx="52" cy="52" r="16" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M36 48 C38 32 66 32 68 48 Z" fill="#4B2273" stroke="#2A1442" strokeWidth="2.8" />
          <circle cx="56" cy="52" r="2.2" fill="#2A1442" />
          <path d="M51 59 Q56 63 60 58" stroke="#2A1442" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="34" y="70" width="36" height="54" rx="14" fill="#663399" stroke="#2A1442" strokeWidth="3.2" />
          {/* Friend 2 on right handing green gift */}
          <circle cx="168" cy="52" r="16" fill="#F1C27D" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M152 48 C154 32 182 32 184 48 Z" fill="#2A1442" stroke="#2A1442" strokeWidth="2.8" />
          <circle cx="164" cy="52" r="2.2" fill="#2A1442" />
          <path d="M160 58 Q164 63 169 59" stroke="#2A1442" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="150" y="70" width="36" height="54" rx="14" fill="#10B981" stroke="#2A1442" strokeWidth="3.2" />
          {/* Outstretched arms holding exchanged gifts */}
          <path d="M66 84 L92 78" stroke="#FFE0A3" strokeWidth="7" strokeLinecap="round" />
          <path d="M154 96 L128 102" stroke="#F1C27D" strokeWidth="7" strokeLinecap="round" />
          {/* Top gift going right */}
          <rect x="88" y="56" width="36" height="32" rx="7" fill="#FFD600" stroke="#2A1442" strokeWidth="3" />
          <rect x="102" y="56" width="8" height="32" fill="#663399" />
          <rect x="88" y="68" width="36" height="7" fill="#663399" />
          {/* Bottom gift going left */}
          <rect x="96" y="92" width="36" height="32" rx="7" fill="#FF5D8F" stroke="#2A1442" strokeWidth="3" />
          <rect x="110" y="92" width="8" height="32" fill="#FFD600" />
          <rect x="96" y="104" width="36" height="7" fill="#FFD600" />
          {/* Joyful sparkle between friends */}
          <path d="M110 24 L113 31 L120 33 L113 36 L110 43 L107 36 L100 33 L107 31 Z" fill="#FFD600" />
        </svg>
      );

    case 'xmas_hot_chocolate':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#FFF7EB" />
          {/* Cozy smiling character wearing purple scarf holding steaming cocoa mug */}
          <circle cx="88" cy="52" r="20" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3.5" />
          <path d="M68 48 C70 28 106 28 108 48 Z" fill="#663399" stroke="#2A1442" strokeWidth="3" />
          <circle cx="81" cy="51" r="2.5" fill="#2A1442" />
          <circle cx="95" cy="51" r="2.5" fill="#2A1442" />
          <path d="M82 60 Q88 66 94 60" stroke="#2A1442" strokeWidth="2.8" strokeLinecap="round" />
          {/* Cozy sweater & scarf */}
          <rect x="62" y="74" width="52" height="52" rx="18" fill="#663399" stroke="#2A1442" strokeWidth="3.5" />
          <rect x="68" y="70" width="40" height="12" rx="6" fill="#FFD600" stroke="#2A1442" strokeWidth="2.8" />
          {/* Arms holding warm steaming mug */}
          <path d="M108 88 L128 94" stroke="#FFE0A3" strokeWidth="8" strokeLinecap="round" />
          {/* Warm steam swirls */}
          <path d="M138 56 Q133 44 140 34" stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M154 52 Q149 40 156 30" stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
          {/* Hot cocoa mug */}
          <path d="M168 76 H178 C184 76 184 98 178 98 H168" stroke="#2A1442" strokeWidth="4" strokeLinecap="round" />
          <rect x="122" y="66" width="48" height="46" rx="12" fill="#EF4444" stroke="#2A1442" strokeWidth="3.6" />
          <ellipse cx="146" cy="70" rx="20" ry="6" fill="#78350F" stroke="#2A1442" strokeWidth="2.6" />
          <rect x="134" y="64" width="9" height="7" rx="3" fill="#FFFFFF" stroke="#2A1442" strokeWidth="2" />
          <rect x="148" y="63" width="9" height="7" rx="3" fill="#FFFFFF" stroke="#2A1442" strokeWidth="2" />
        </svg>
      );

    case 'xmas_movie':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#EEF2FF" />
          {/* Glowing holiday movie screen */}
          <rect x="26" y="24" width="112" height="66" rx="11" fill="#1E1B4B" stroke="#2A1442" strokeWidth="3.6" />
          <path d="M72 44 L96 57 L72 70 Z" fill="#FFD600" stroke="#FFFFFF" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="42" cy="38" r="2.5" fill="#FFFFFF" />
          <circle cx="122" cy="36" r="2.5" fill="#FFD600" />
          {/* Cozy couch with two happy friends watching & eating popcorn */}
          <rect x="44" y="96" width="136" height="32" rx="12" fill="#663399" stroke="#2A1442" strokeWidth="3.4" />
          {/* Friend 1 */}
          <circle cx="80" cy="86" r="14" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3" />
          <circle cx="76" cy="85" r="2" fill="#2A1442" />
          <circle cx="84" cy="85" r="2" fill="#2A1442" />
          <path d="M76 91 Q80 95 84 91" stroke="#2A1442" strokeWidth="2.2" strokeLinecap="round" />
          {/* Friend 2 */}
          <circle cx="136" cy="86" r="14" fill="#F1C27D" stroke="#2A1442" strokeWidth="3" />
          <circle cx="132" cy="85" r="2" fill="#2A1442" />
          <circle cx="140" cy="85" r="2" fill="#2A1442" />
          <path d="M132 91 Q136 95 140 91" stroke="#2A1442" strokeWidth="2.2" strokeLinecap="round" />
          {/* Popcorn bucket shared between them */}
          <path d="M98 94 H120 L116 122 H102 Z" fill="#EF4444" stroke="#2A1442" strokeWidth="2.8" strokeLinejoin="round" />
          <line x1="109" y1="94" x2="109" y2="122" stroke="#FFFFFF" strokeWidth="3.5" />
          <circle cx="104" cy="90" r="5.5" fill="#FEF08A" stroke="#2A1442" strokeWidth="2" />
          <circle cx="114" cy="89" r="5.5" fill="#FEF08A" stroke="#2A1442" strokeWidth="2" />
        </svg>
      );

    /* ── Clean text-free iconic fallbacks for calendar & chat (full interactive UI renders via React components!) ── */
    case 'calendar_sat_free':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#F8FAFC" />
          <rect x="34" y="24" width="152" height="102" rx="14" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3.6" />
          <rect x="34" y="24" width="152" height="24" rx="10" fill="#663399" />
          <circle cx="62" cy="36" r="4" fill="#FFD600" />
          <circle cx="158" cy="36" r="4" fill="#FFD600" />
          <rect x="46" y="58" width="60" height="56" rx="10" fill="#DCFCE7" stroke="#16A34A" strokeWidth="3" />
          <path d="M64 86 L73 95 L90 76" stroke="#15803D" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="114" y="58" width="60" height="56" rx="10" fill="#FEE2E2" stroke="#DC2626" strokeWidth="3" />
          <path d="M134 76 L154 96 M154 76 L134 96" stroke="#B91C1C" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'calendar_sat_busy_sun_free':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#F8FAFC" />
          <rect x="34" y="24" width="152" height="102" rx="14" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3.6" />
          <rect x="34" y="24" width="152" height="24" rx="10" fill="#663399" />
          <circle cx="62" cy="36" r="4" fill="#FFD600" />
          <circle cx="158" cy="36" r="4" fill="#FFD600" />
          <rect x="46" y="58" width="60" height="56" rx="10" fill="#FEE2E2" stroke="#DC2626" strokeWidth="3" />
          <path d="M66 76 L86 96 M86 76 L66 96" stroke="#B91C1C" strokeWidth="5" strokeLinecap="round" />
          <rect x="114" y="58" width="60" height="56" rx="10" fill="#DCFCE7" stroke="#16A34A" strokeWidth="3" />
          <path d="M132 86 L141 95 L158 76" stroke="#15803D" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'chat_friends_plans':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#F3E8FF" />
          <rect x="36" y="22" width="148" height="106" rx="16" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3.5" />
          {/* Text-free chat bubbles */}
          <circle cx="54" cy="46" r="10" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
          <rect x="70" y="36" width="84" height="20" rx="10" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="82" y1="46" x2="140" y2="46" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
          <rect x="66" y="64" width="84" height="20" rx="10" fill="#663399" />
          <line x1="78" y1="74" x2="136" y2="74" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          <circle cx="164" cy="74" r="10" fill="#10B981" stroke="#2A1442" strokeWidth="2.5" />
          <circle cx="54" cy="102" r="10" fill="#663399" stroke="#2A1442" strokeWidth="2.5" />
          <rect x="70" y="92" width="90" height="20" rx="10" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
          <line x1="82" y1="102" x2="146" y2="102" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'outfit_detective':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#F5F3FF" />
          <path
            d="M44 48 L68 34 H102 L126 48 L116 74 L106 70 V120 H64 V70 L54 74 Z"
            fill="#663399"
            stroke="#2A1442"
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <rect x="74" y="88" width="22" height="16" rx="5" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
          <circle cx="156" cy="68" r="24" fill="#E0F2FE" stroke="#2A1442" strokeWidth="4" />
          <line x1="174" y1="86" x2="192" y2="108" stroke="#2A1442" strokeWidth="7" strokeLinecap="round" />
          <path d="M146 68 L154 76 L168 60" stroke="#10B981" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    default:
      return null;
  }
}
