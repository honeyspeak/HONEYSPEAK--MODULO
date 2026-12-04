import type { ReactElement } from 'react';
import type { QuestionVisualType } from '../types/curriculum';

/**
 * Original character-driven inline SVG illustrations for Explorers (7–9 yrs)
 * and Royals (10–13 yrs) Presencial Module 2 (Weeks 1–5).
 * Rules strictly enforced:
 * - ZERO <text> inside illustrations
 * - ZERO Santa Claus imagery
 * - Distinct age styling: lively illustrated kids (7–9) for Explorers; modern stylish preteens (10–13) for Royals
 * - Brand harmony with Happy English purple (#663399), gold (#FFD600), and crisp scene palettes
 */
export function renderExplorersRoyalsVisual(visualType: QuestionVisualType): ReactElement | null {
  switch (visualType) {
    /* ═══════════════════════════════════════════════════════════════════════
       EXPLORERS WEEK 1 — I'm Wearing (Characters 7–9 years)
       ═══════════════════════════════════════════════════════════════════════ */
    case 'exp_outfit_blue_tshirt':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#EFF6FF" />
          <ellipse cx="110" cy="130" rx="44" ry="7" fill="#CBD5E1" />
          {/* Shoes & jeans */}
          <rect x="92" y="96" width="15" height="28" rx="6" fill="#475569" stroke="#2A1442" strokeWidth="3" />
          <rect x="113" y="96" width="15" height="28" rx="6" fill="#475569" stroke="#2A1442" strokeWidth="3" />
          <rect x="88" y="120" width="21" height="10" rx="5" fill="#F8FAFC" stroke="#2A1442" strokeWidth="2.8" />
          <rect x="111" y="120" width="21" height="10" rx="5" fill="#F8FAFC" stroke="#2A1442" strokeWidth="2.8" />
          {/* Arms */}
          <path d="M84 68 L66 86" stroke="#FFE0A3" strokeWidth="9" strokeLinecap="round" />
          <path d="M136 68 L154 86" stroke="#FFE0A3" strokeWidth="9" strokeLinecap="round" />
          {/* Bright Blue T-shirt */}
          <path
            d="M84 60 L66 72 L75 86 L88 79 V100 H132 V79 L145 86 L154 72 L136 60 H84 Z"
            fill="#2563EB"
            stroke="#2A1442"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          {/* Yellow star emblem on blue T-shirt */}
          <polygon
            points="110,70 113,77 121,78 115,83 117,90 110,86 103,90 105,83 99,78 107,77"
            fill="#FFD600"
          />
          {/* Smiling 8-year-old boy head */}
          <circle cx="110" cy="42" r="18" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M92 38 C93 20 127 20 128 38 C122 30 98 30 92 38 Z" fill="#451A03" stroke="#2A1442" strokeWidth="2.8" />
          <circle cx="104" cy="42" r="2.4" fill="#2A1442" />
          <circle cx="116" cy="42" r="2.4" fill="#2A1442" />
          <path d="M104 49 Q110 55 116 49" stroke="#2A1442" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'exp_outfit_black_pants':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#FAF5FF" />
          <ellipse cx="110" cy="130" rx="44" ry="7" fill="#D8C4EC" />
          {/* Distinct Black Pants */}
          <path
            d="M90 88 H130 L134 125 H116 L110 102 L104 125 H86 Z"
            fill="#1E293B"
            stroke="#0F172A"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          {/* Yellow shoes */}
          <rect x="83" y="122" width="22" height="9" rx="4.5" fill="#FFD600" stroke="#2A1442" strokeWidth="2.6" />
          <rect x="115" y="122" width="22" height="9" rx="4.5" fill="#FFD600" stroke="#2A1442" strokeWidth="2.6" />
          {/* Arms & soft lavender top */}
          <path d="M88 64 L72 82" stroke="#F1C27D" strokeWidth="8.5" strokeLinecap="round" />
          <path d="M132 64 L148 82" stroke="#F1C27D" strokeWidth="8.5" strokeLinecap="round" />
          <rect x="88" y="58" width="44" height="32" rx="10" fill="#A855F7" stroke="#2A1442" strokeWidth="3.2" />
          {/* Smiling 8-year-old girl with twin puffs */}
          <circle cx="88" cy="34" r="9" fill="#2A1442" />
          <circle cx="132" cy="34" r="9" fill="#2A1442" />
          <circle cx="110" cy="40" r="17" fill="#F1C27D" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M93 36 C96 22 124 22 127 36 Z" fill="#2A1442" />
          <circle cx="104" cy="41" r="2.3" fill="#2A1442" />
          <circle cx="116" cy="41" r="2.3" fill="#2A1442" />
          <path d="M104 48 Q110 53 116 48" stroke="#2A1442" strokeWidth="2.5" strokeLinecap="round" />
          {/* Subtle focus ring highlighting black pants */}
          <path d="M62 106 H76 M144 106 H158" stroke="#663399" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'exp_outfit_red_jacket':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#FEF2F2" />
          <ellipse cx="110" cy="130" rx="44" ry="7" fill="#FECACA" />
          {/* Jeans & sneakers */}
          <rect x="92" y="96" width="15" height="28" rx="6" fill="#1D4ED8" stroke="#2A1442" strokeWidth="3" />
          <rect x="113" y="96" width="15" height="28" rx="6" fill="#1D4ED8" stroke="#2A1442" strokeWidth="3" />
          <rect x="88" y="121" width="21" height="9" rx="4.5" fill="#2A1442" />
          <rect x="111" y="121" width="21" height="9" rx="4.5" fill="#2A1442" />
          {/* Bold Red Jacket with gold zipper & sleeves */}
          <path
            d="M82 58 L62 84 L74 92 L86 78 V100 H134 V78 L146 92 L158 84 L138 58 H82 Z"
            fill="#EF4444"
            stroke="#2A1442"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          {/* White inner tee strip + zipper */}
          <rect x="103" y="58" width="14" height="42" fill="#FFFFFF" />
          <line x1="103" y1="58" x2="103" y2="100" stroke="#FFD600" strokeWidth="3" />
          <line x1="117" y1="58" x2="117" y2="100" stroke="#FFD600" strokeWidth="3" />
          <rect x="89" y="83" width="10" height="8" rx="2" fill="#B91C1C" />
          <rect x="121" y="83" width="10" height="8" rx="2" fill="#B91C1C" />
          {/* Cheerful kid head */}
          <circle cx="110" cy="41" r="17" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M92 38 C93 20 127 20 128 38 C122 30 98 30 92 38 Z" fill="#92400E" stroke="#2A1442" strokeWidth="2.8" />
          <circle cx="104" cy="41" r="2.3" fill="#2A1442" />
          <circle cx="116" cy="41" r="2.3" fill="#2A1442" />
          <path d="M104 48 Q110 54 116 48" stroke="#2A1442" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'exp_outfit_white_shoes':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#F0FDF4" />
          <ellipse cx="110" cy="128" rx="56" ry="7" fill="#BBF7D0" />
          {/* Kid stepping happily forward to show bright crisp White Shoes */}
          <circle cx="106" cy="36" r="15" fill="#F1C27D" stroke="#2A1442" strokeWidth="3" />
          <path d="M91 33 C92 18 120 18 121 33 Z" fill="#2A1442" />
          <circle cx="101" cy="36" r="2" fill="#2A1442" />
          <circle cx="111" cy="36" r="2" fill="#2A1442" />
          <path d="M102 42 Q106 46 110 42" stroke="#2A1442" strokeWidth="2.3" strokeLinecap="round" />
          <rect x="90" y="52" width="32" height="32" rx="10" fill="#663399" stroke="#2A1442" strokeWidth="3" />
          <path d="M95 84 L80 112" stroke="#334155" strokeWidth="11" strokeLinecap="round" />
          <path d="M117 84 L132 108" stroke="#334155" strokeWidth="11" strokeLinecap="round" />
          {/* Big clear White Shoes with subtle sparkle */}
          <path
            d="M54 112 L74 102 L92 110 C98 113 98 124 88 124 H56 C48 124 48 116 54 112 Z"
            fill="#FFFFFF"
            stroke="#2A1442"
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
          <line x1="54" y1="119" x2="94" y2="119" stroke="#CBD5E1" strokeWidth="2.5" />
          <path
            d="M122 108 L138 98 L160 108 C168 112 168 124 156 124 H124 C116 124 116 114 122 108 Z"
            fill="#FFFFFF"
            stroke="#2A1442"
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
          <line x1="122" y1="119" x2="164" y2="119" stroke="#CBD5E1" strokeWidth="2.5" />
          <path d="M174 96 L177 103 L184 105 L177 108 L174 115 L171 108 L164 105 L171 103 Z" fill="#FFD600" />
        </svg>
      );

    case 'exp_outfit_dress':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#FDF2F8" />
          <ellipse cx="110" cy="130" rx="46" ry="7" fill="#FBCFE8" />
          <line x1="100" y1="110" x2="100" y2="124" stroke="#FFE0A3" strokeWidth="8" strokeLinecap="round" />
          <line x1="120" y1="110" x2="120" y2="124" stroke="#FFE0A3" strokeWidth="8" strokeLinecap="round" />
          <rect x="90" y="121" width="18" height="8" rx="4" fill="#663399" />
          <rect x="112" y="121" width="18" height="8" rx="4" fill="#663399" />
          <path d="M90 66 L72 84" stroke="#FFE0A3" strokeWidth="8" strokeLinecap="round" />
          <path d="M130 66 L148 84" stroke="#FFE0A3" strokeWidth="8" strokeLinecap="round" />
          {/* Flowing pink & gold dress */}
          <path
            d="M92 58 H128 L148 112 H72 Z"
            fill="#EC4899"
            stroke="#2A1442"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          <rect x="88" y="78" width="44" height="8" rx="4" fill="#FFD600" stroke="#2A1442" strokeWidth="2.4" />
          <circle cx="96" cy="98" r="3.5" fill="#FFF7CC" />
          <circle cx="110" cy="102" r="3.5" fill="#FFF7CC" />
          <circle cx="124" cy="98" r="3.5" fill="#FFF7CC" />
          {/* Smiling girl head */}
          <path d="M88 42 C88 22 132 22 132 42 V58 H88 Z" fill="#78350F" stroke="#2A1442" strokeWidth="3" />
          <circle cx="110" cy="40" r="16" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3.2" />
          <circle cx="104" cy="40" r="2.2" fill="#2A1442" />
          <circle cx="116" cy="40" r="2.2" fill="#2A1442" />
          <path d="M104 47 Q110 52 116 47" stroke="#2A1442" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'exp_outfit_shorts_hat':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#FEFCE8" />
          <ellipse cx="110" cy="130" rx="44" ry="7" fill="#FDE68A" />
          <line x1="99" y1="104" x2="99" y2="124" stroke="#FFE0A3" strokeWidth="9" strokeLinecap="round" />
          <line x1="121" y1="104" x2="121" y2="124" stroke="#FFE0A3" strokeWidth="9" strokeLinecap="round" />
          <rect x="89" y="120" width="20" height="9" rx="4.5" fill="#3B82F6" stroke="#2A1442" strokeWidth="2.5" />
          <rect x="111" y="120" width="20" height="9" rx="4.5" fill="#3B82F6" stroke="#2A1442" strokeWidth="2.5" />
          {/* Sporty green shorts */}
          <path d="M88 86 H132 L136 108 H115 L110 96 L105 108 H84 Z" fill="#10B981" stroke="#2A1442" strokeWidth="3.2" strokeLinejoin="round" />
          {/* White & purple tee */}
          <rect x="88" y="60" width="44" height="28" rx="9" fill="#663399" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M88 66 L72 82 M132 66 L148 82" stroke="#FFE0A3" strokeWidth="8" strokeLinecap="round" />
          {/* Kid head wearing bright Yellow Hat */}
          <circle cx="110" cy="44" r="16" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3.2" />
          <circle cx="104" cy="45" r="2.2" fill="#2A1442" />
          <circle cx="116" cy="45" r="2.2" fill="#2A1442" />
          <path d="M104 51 Q110 56 116 51" stroke="#2A1442" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M92 36 C94 20 126 20 128 36 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M88 36 H142" stroke="#2A1442" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );

    case 'exp_outfit_lineup':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#F5F3FF" />
          <path d="M22 124 H198" stroke="#DDD6FE" strokeWidth="5" strokeLinecap="round" />
          {/* Kid 1 (left): Blue T-shirt */}
          <circle cx="54" cy="48" r="13" fill="#FFE0A3" stroke="#2A1442" strokeWidth="2.8" />
          <path d="M41 45 C42 32 66 32 67 45 Z" fill="#451A03" />
          <rect x="40" y="62" width="28" height="32" rx="8" fill="#2563EB" stroke="#2A1442" strokeWidth="2.8" />
          <rect x="43" y="94" width="10" height="26" rx="4" fill="#1E293B" />
          <rect x="55" y="94" width="10" height="26" rx="4" fill="#1E293B" />
          {/* Kid 2 (center): Red Jacket */}
          <circle cx="110" cy="44" r="14" fill="#F1C27D" stroke="#2A1442" strokeWidth="2.8" />
          <path d="M96 40 C98 26 122 26 124 40 Z" fill="#2A1442" />
          <rect x="94" y="59" width="32" height="36" rx="9" fill="#EF4444" stroke="#2A1442" strokeWidth="2.8" />
          <line x1="110" y1="59" x2="110" y2="95" stroke="#FFD600" strokeWidth="3" />
          <rect x="98" y="95" width="10" height="26" rx="4" fill="#1D4ED8" />
          <rect x="112" y="95" width="10" height="26" rx="4" fill="#1D4ED8" />
          {/* Kid 3 (right): Yellow Hat + Pink Dress */}
          <circle cx="166" cy="48" r="13" fill="#FFE0A3" stroke="#2A1442" strokeWidth="2.8" />
          <path d="M152 40 C154 28 178 28 180 40 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
          <path d="M148 40 H184" stroke="#2A1442" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M154 62 H178 L188 106 H144 Z" fill="#EC4899" stroke="#2A1442" strokeWidth="2.8" strokeLinejoin="round" />
          <rect x="157" y="106" width="7" height="14" rx="3" fill="#FFE0A3" />
          <rect x="168" y="106" width="7" height="14" rx="3" fill="#FFE0A3" />
        </svg>
      );

    /* ═══════════════════════════════════════════════════════════════════════
       EXPLORERS WEEK 2 — Dream Jobs (Characters in their real workplaces!)
       ═══════════════════════════════════════════════════════════════════════ */
    case 'job_doctor':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#ECFDF5" />
          {/* Clinic cross emblem on wall */}
          <rect x="154" y="26" width="38" height="38" rx="10" fill="#FFFFFF" stroke="#A7F3D0" strokeWidth="2.8" />
          <rect x="169" y="34" width="8" height="22" rx="2" fill="#EF4444" />
          <rect x="162" y="41" width="22" height="8" rx="2" fill="#EF4442" />
          {/* Friendly Doctor character */}
          <circle cx="96" cy="44" r="18" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M78 40 C80 22 112 22 114 40 Z" fill="#4B2273" stroke="#2A1442" strokeWidth="2.8" />
          <circle cx="90" cy="44" r="2.3" fill="#2A1442" />
          <circle cx="102" cy="44" r="2.3" fill="#2A1442" />
          <path d="M90 52 Q96 57 102 52" stroke="#2A1442" strokeWidth="2.5" strokeLinecap="round" />
          {/* White lab coat over teal scrubs */}
          <path
            d="M66 126 V78 C66 66 78 62 96 62 C114 62 126 66 126 78 V126 Z"
            fill="#FFFFFF"
            stroke="#2A1442"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          <path d="M86 62 L96 86 L106 62 Z" fill="#14B8A6" stroke="#2A1442" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Stethoscope around neck */}
          <path d="M82 64 C78 86 96 96 108 88 C114 84 114 70 110 64" stroke="#2A1442" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="106" cy="96" r="6" fill="#38BDF8" stroke="#2A1442" strokeWidth="2.8" />
          {/* Medical bag */}
          <rect x="136" y="84" width="52" height="38" rx="10" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3.4" />
          <path d="M152 84 V76 H172 V84" stroke="#2A1442" strokeWidth="3.4" />
          <rect x="158" y="94" width="8" height="18" rx="2" fill="#EF4444" />
          <rect x="153" y="99" width="18" height="8" rx="2" fill="#EF4444" />
        </svg>
      );

    case 'job_teacher':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#FFFDF0" />
          {/* Green classroom chalkboard with geometric stars & shapes (ZERO text!) */}
          <rect x="96" y="24" width="100" height="72" rx="10" fill="#1F6F54" stroke="#9A5B25" strokeWidth="5" />
          <polygon
            points="132,42 135,50 144,51 137,56 139,65 132,60 125,65 127,56 120,51 129,50"
            fill="#FFD600"
          />
          <circle cx="166" cy="54" r="11" stroke="#FFFFFF" strokeWidth="3.5" />
          <line x1="112" y1="78" x2="180" y2="78" stroke="#A7F3D0" strokeWidth="4" strokeLinecap="round" />
          {/* Teacher character pointing warmly at the board */}
          <circle cx="62" cy="46" r="17" fill="#F1C27D" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M44 44 C44 24 80 24 80 44 V56 H44 Z" fill="#2A1442" />
          <circle cx="62" cy="46" r="15" fill="#F1C27D" stroke="#2A1442" strokeWidth="3" />
          <circle cx="57" cy="46" r="2.2" fill="#2A1442" />
          <circle cx="67" cy="46" r="2.2" fill="#2A1442" />
          <path d="M57 53 Q62 58 67 53" stroke="#2A1442" strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M36 126 V80 C36 68 48 64 62 64 C76 64 88 68 88 80 V126 Z"
            fill="#663399"
            stroke="#2A1442"
            strokeWidth="3.4"
          />
          {/* Pointer stick reaching toward board */}
          <path d="M78 78 L118 58" stroke="#C98A4B" strokeWidth="4.5" strokeLinecap="round" />
          {/* Classroom desk with red apple */}
          <rect x="108" y="106" width="84" height="22" rx="6" fill="#D97706" stroke="#2A1442" strokeWidth="3.2" />
          <circle cx="166" cy="98" r="10" fill="#EF4444" stroke="#2A1442" strokeWidth="2.8" />
          <path d="M166 88 Q171 82 176 85" stroke="#10B981" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'job_chef':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#FFF7EB" />
          {/* Kitchen counter */}
          <rect x="18" y="102" width="184" height="30" rx="10" fill="#FDE6C4" stroke="#2A1442" strokeWidth="3.2" />
          {/* Chef hat */}
          <path
            d="M68 44 V38 C58 36 56 24 66 22 C72 14 90 14 96 22 C106 24 104 36 94 38 V44 Z"
            fill="#FFFFFF"
            stroke="#2A1442"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect x="66" y="42" width="30" height="8" rx="3" fill="#FFD600" stroke="#2A1442" strokeWidth="2.6" />
          {/* Smiling Chef character */}
          <circle cx="81" cy="60" r="15" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3" />
          <circle cx="76" cy="59" r="2.2" fill="#2A1442" />
          <circle cx="86" cy="59" r="2.2" fill="#2A1442" />
          <path d="M76 66 Q81 71 86 66" stroke="#2A1442" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M56 102 C56 78 106 78 106 102 Z" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3.2" />
          <circle cx="76" cy="88" r="2.4" fill="#663399" />
          <circle cx="86" cy="88" r="2.4" fill="#663399" />
          {/* Wooden spoon stirring steaming pot */}
          <path d="M100 84 L132 76" stroke="#C98A4B" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M144 58 Q139 48 146 38" stroke="#94A3B8" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M162 56 Q157 46 164 36" stroke="#94A3B8" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="122" y="72" width="60" height="36" rx="9" fill="#663399" stroke="#2A1442" strokeWidth="3.4" />
          <rect x="116" y="76" width="8" height="10" rx="3" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
          <rect x="180" y="76" width="8" height="10" rx="3" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
        </svg>
      );

    case 'job_firefighter':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#FEF2F2" />
          {/* Red Fire Truck in background */}
          <rect x="118" y="64" width="76" height="46" rx="10" fill="#EF4444" stroke="#2A1442" strokeWidth="3.2" />
          <rect x="156" y="72" width="28" height="18" rx="4" fill="#E0F2FE" stroke="#2A1442" strokeWidth="2.5" />
          <rect x="124" y="56" width="46" height="8" rx="3" fill="#CBD5E1" stroke="#2A1442" strokeWidth="2.4" />
          <circle cx="138" cy="112" r="10" fill="#1E293B" />
          <circle cx="138" cy="112" r="4" fill="#FFD600" />
          <circle cx="176" cy="112" r="10" fill="#1E293B" />
          <circle cx="176" cy="112" r="4" fill="#FFD600" />
          {/* Heroic Firefighter character */}
          <circle cx="72" cy="56" r="16" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3.2" />
          <circle cx="67" cy="56" r="2.2" fill="#2A1442" />
          <circle cx="77" cy="56" r="2.2" fill="#2A1442" />
          <path d="M67 63 Q72 68 77 63" stroke="#2A1442" strokeWidth="2.4" strokeLinecap="round" />
          {/* Red helmet with gold badge */}
          <path d="M52 46 C54 26 90 26 92 46 L98 51 H46 Z" fill="#DC2626" stroke="#2A1442" strokeWidth="3.2" strokeLinejoin="round" />
          <rect x="66" y="34" width="12" height="11" rx="3" fill="#FFD600" stroke="#2A1442" strokeWidth="2.2" />
          {/* Yellow-striped turnout coat */}
          <rect x="48" y="74" width="48" height="52" rx="12" fill="#1E293B" stroke="#2A1442" strokeWidth="3.4" />
          <rect x="48" y="96" width="48" height="8" fill="#FFD600" />
          <rect x="48" y="112" width="48" height="6" fill="#FFD600" />
          {/* Water spray */}
          <path d="M96 92 Q112 82 126 92" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'job_pilot':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#E0F2FE" />
          {/* Clouds & Airplane in bright sky */}
          <circle cx="152" cy="40" r="12" fill="#FFFFFF" />
          <circle cx="166" cy="40" r="10" fill="#FFFFFF" />
          <path d="M126 74 L178 56 C188 54 194 58 194 63 C194 68 186 72 178 74 L128 84 Z" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3" strokeLinejoin="round" />
          <path d="M150 64 L138 46 L150 46 L166 62 Z" fill="#663399" stroke="#2A1442" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Pilot character in navy uniform & cap */}
          <circle cx="76" cy="58" r="17" fill="#F1C27D" stroke="#2A1442" strokeWidth="3.2" />
          <circle cx="70" cy="58" r="2.3" fill="#2A1442" />
          <circle cx="82" cy="58" r="2.3" fill="#2A1442" />
          <path d="M70 65 Q76 70 82 65" stroke="#2A1442" strokeWidth="2.5" strokeLinecap="round" />
          {/* Pilot cap with gold wing emblem */}
          <path d="M56 44 C58 28 94 28 96 44 Z" fill="#1E3A8A" stroke="#2A1442" strokeWidth="3" />
          <rect x="54" y="42" width="44" height="7" rx="3.5" fill="#0F172A" />
          <path d="M68 37 H84" stroke="#FFD600" strokeWidth="3.5" strokeLinecap="round" />
          {/* Uniform jacket & gold tie */}
          <path d="M48 126 V84 C48 74 60 72 76 72 C92 72 104 74 104 84 V126 Z" fill="#1E3A8A" stroke="#2A1442" strokeWidth="3.4" />
          <path d="M68 72 L76 92 L84 72 Z" fill="#FFFFFF" />
          <line x1="76" y1="74" x2="76" y2="96" stroke="#FFD600" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    /* ═══════════════════════════════════════════════════════════════════════
       EXPLORERS WEEK 3 — I Help at Home (Kids actively performing chores)
       ═══════════════════════════════════════════════════════════════════════ */
    case 'chore_make_bed':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#F5EEFF" />
          {/* Cozy bed */}
          <rect x="74" y="54" width="14" height="70" rx="5" fill="#9A5B25" stroke="#2A1442" strokeWidth="3.2" />
          <rect x="184" y="80" width="12" height="44" rx="5" fill="#9A5B25" stroke="#2A1442" strokeWidth="3.2" />
          <rect x="90" y="66" width="32" height="18" rx="8" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3" />
          <rect x="88" y="82" width="98" height="32" rx="8" fill="#663399" stroke="#2A1442" strokeWidth="3.4" />
          <rect x="88" y="82" width="24" height="32" rx="5" fill="#FFD600" stroke="#2A1442" strokeWidth="3" />
          {/* Kid smiling & smoothing the blanket */}
          <circle cx="52" cy="54" r="16" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M36 50 C38 34 66 34 68 50 Z" fill="#451A03" />
          <circle cx="48" cy="54" r="2.2" fill="#2A1442" />
          <circle cx="57" cy="54" r="2.2" fill="#2A1442" />
          <path d="M48 61 Q53 66 58 61" stroke="#2A1442" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="34" y="72" width="34" height="48" rx="12" fill="#3B82F6" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M64 84 L96 88" stroke="#FFE0A3" strokeWidth="8" strokeLinecap="round" />
          <path d="M162 42 L166 50 L174 52 L166 55 L162 63 L158 55 L150 52 L158 50 Z" fill="#FFD600" />
        </svg>
      );

    case 'chore_water_plants':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#ECFDF5" />
          {/* Kid holding blue watering can */}
          <circle cx="62" cy="48" r="16" fill="#F1C27D" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M46 44 C48 28 76 28 78 44 Z" fill="#2A1442" />
          <circle cx="58" cy="48" r="2.2" fill="#2A1442" />
          <circle cx="67" cy="48" r="2.2" fill="#2A1442" />
          <path d="M58 55 Q63 60 68 55" stroke="#2A1442" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="44" y="66" width="36" height="58" rx="14" fill="#663399" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M76 80 L98 82" stroke="#F1C27D" strokeWidth="8" strokeLinecap="round" />
          {/* Watering can + drops */}
          <rect x="92" y="66" width="34" height="26" rx="8" fill="#38BDF8" stroke="#2A1442" strokeWidth="3" />
          <path d="M126 76 L146 66 L150 74 L126 86 Z" fill="#38BDF8" stroke="#2A1442" strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="152" cy="80" r="3" fill="#0EA5E9" />
          <circle cx="158" cy="88" r="3" fill="#0EA5E9" />
          <circle cx="148" cy="92" r="3" fill="#0EA5E9" />
          {/* Lush potted plant */}
          <path d="M144 102 H186 L178 128 H152 Z" fill="#D97706" stroke="#2A1442" strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M165 102 V78" stroke="#10B981" strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="152" cy="84" rx="12" ry="7" transform="rotate(-24 152 84)" fill="#10B981" stroke="#2A1442" strokeWidth="2.6" />
          <ellipse cx="178" cy="84" rx="12" ry="7" transform="rotate(24 178 84)" fill="#34D399" stroke="#2A1442" strokeWidth="2.6" />
          <circle cx="165" cy="70" r="7" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
        </svg>
      );

    case 'chore_put_away_toys':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#FFF7EB" />
          {/* Smiling kid placing colorful ball into purple toy bin */}
          <circle cx="64" cy="48" r="16" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M48 44 C50 28 78 28 80 44 Z" fill="#92400E" />
          <circle cx="60" cy="48" r="2.2" fill="#2A1442" />
          <circle cx="69" cy="48" r="2.2" fill="#2A1442" />
          <path d="M60 55 Q65 60 70 55" stroke="#2A1442" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="46" y="66" width="36" height="58" rx="14" fill="#10B981" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M78 80 L114 70" stroke="#FFE0A3" strokeWidth="8" strokeLinecap="round" />
          {/* Toy ball being placed in bin */}
          <circle cx="122" cy="66" r="12" fill="#FF5D8F" stroke="#2A1442" strokeWidth="3" />
          {/* Purple & gold toy chest */}
          <path d="M108 88 H186 L180 126 H114 Z" fill="#663399" stroke="#2A1442" strokeWidth="3.4" strokeLinejoin="round" />
          <rect x="102" y="80" width="90" height="12" rx="5" fill="#FFD600" stroke="#2A1442" strokeWidth="3" />
          <rect x="148" y="64" width="18" height="16" rx="4" fill="#38BDF8" stroke="#2A1442" strokeWidth="2.6" />
        </svg>
      );

    case 'chore_feed_pet':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#FEFCE8" />
          {/* Smiling kid kneeling to pour food for happy puppy */}
          <circle cx="64" cy="46" r="16" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M48 42 C50 26 78 26 80 42 Z" fill="#4B2273" />
          <circle cx="60" cy="46" r="2.2" fill="#2A1442" />
          <circle cx="69" cy="46" r="2.2" fill="#2A1442" />
          <path d="M60 53 Q65 58 70 53" stroke="#2A1442" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="46" y="64" width="36" height="58" rx="14" fill="#EC4899" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M78 82 L106 96" stroke="#FFE0A3" strokeWidth="8" strokeLinecap="round" />
          {/* Puppy food bowl */}
          <path d="M98 110 H148 L154 126 H92 Z" fill="#663399" stroke="#2A1442" strokeWidth="3.2" strokeLinejoin="round" />
          <circle cx="114" cy="106" r="4" fill="#92400E" />
          <circle cx="124" cy="104" r="4" fill="#92400E" />
          <circle cx="134" cy="106" r="4" fill="#92400E" />
          {/* Happy golden puppy sitting beside bowl */}
          <ellipse cx="146" cy="74" rx="7" ry="14" fill="#B45309" stroke="#2A1442" strokeWidth="2.8" />
          <ellipse cx="182" cy="74" rx="7" ry="14" fill="#B45309" stroke="#2A1442" strokeWidth="2.8" />
          <rect x="148" y="88" width="32" height="36" rx="14" fill="#F59E0B" stroke="#2A1442" strokeWidth="3" />
          <circle cx="164" cy="74" r="17" fill="#F59E0B" stroke="#2A1442" strokeWidth="3.2" />
          <circle cx="158" cy="72" r="2.4" fill="#2A1442" />
          <circle cx="170" cy="72" r="2.4" fill="#2A1442" />
          <ellipse cx="164" cy="78" rx="4" ry="2.8" fill="#2A1442" />
        </svg>
      );

    /* ═══════════════════════════════════════════════════════════════════════
       ROYALS WEEK 1 — I'm Wearing (Preteen characters 10–13 years)
       ═══════════════════════════════════════════════════════════════════════ */
    case 'roy_outfit_black_hoodie_jeans':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#F1F5F9" />
          <ellipse cx="110" cy="132" rx="42" ry="6" fill="#CBD5E1" />
          {/* Blue Jeans */}
          <path d="M92 92 H128 L131 128 H115 L110 106 L105 128 H89 Z" fill="#2563EB" stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
          {/* Sleek Black Hoodie */}
          <path
            d="M84 54 L66 84 L78 90 L88 74 V94 H132 V74 L142 90 L154 84 L136 54 H84 Z"
            fill="#1E293B"
            stroke="#0F172A"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <rect x="96" y="76" width="28" height="14" rx="5" fill="#334155" stroke="#0F172A" strokeWidth="2" />
          <line x1="103" y1="54" x2="103" y2="70" stroke="#FFD600" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="117" y1="54" x2="117" y2="70" stroke="#FFD600" strokeWidth="2.5" strokeLinecap="round" />
          {/* Stylish preteen head */}
          <circle cx="110" cy="36" r="15" fill="#FFE0A3" stroke="#0F172A" strokeWidth="3" />
          <path d="M95 33 C96 17 124 17 126 33 C120 26 102 26 95 33 Z" fill="#0F172A" />
          <circle cx="105" cy="36" r="2" fill="#0F172A" />
          <circle cx="115" cy="36" r="2" fill="#0F172A" />
          <path d="M105 43 Q110 47 115 43" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'roy_outfit_white_tshirt_sneakers':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#FAF5FF" />
          <ellipse cx="110" cy="132" rx="46" ry="6" fill="#DDD6FE" />
          {/* Dark athletic joggers */}
          <path d="M93 88 H127 L130 118 H115 L110 100 L105 118 H90 Z" fill="#334155" stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
          {/* Crisp Sneakers (white + purple accent) */}
          <rect x="81" y="116" width="27" height="12" rx="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
          <line x1="86" y1="122" x2="102" y2="122" stroke="#663399" strokeWidth="3" strokeLinecap="round" />
          <rect x="112" y="116" width="27" height="12" rx="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
          <line x1="118" y1="122" x2="134" y2="122" stroke="#663399" strokeWidth="3" strokeLinecap="round" />
          {/* Clean White T-shirt */}
          <path
            d="M84 54 L68 68 L77 80 L88 72 V90 H132 V72 L143 80 L152 68 L136 54 H84 Z"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <rect x="100" y="68" width="20" height="6" rx="3" fill="#663399" />
          {/* Preteen girl with ponytail */}
          <circle cx="127" cy="36" r="7" fill="#78350F" stroke="#0F172A" strokeWidth="2.4" />
          <circle cx="110" cy="36" r="15" fill="#F1C27D" stroke="#0F172A" strokeWidth="3" />
          <path d="M95 33 C96 18 124 18 125 33 Z" fill="#78350F" />
          <circle cx="105" cy="36" r="2" fill="#0F172A" />
          <circle cx="115" cy="36" r="2" fill="#0F172A" />
          <path d="M105 43 Q110 47 115 43" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'roy_outfit_red_jacket':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#FFF1F2" />
          <ellipse cx="110" cy="132" rx="42" ry="6" fill="#FECDD3" />
          {/* Black slim jeans */}
          <path d="M92 92 H128 L131 128 H115 L110 106 L105 128 H89 Z" fill="#0F172A" />
          {/* Modern Red Bomber Jacket */}
          <path
            d="M84 54 L66 84 L78 90 L88 74 V94 H132 V74 L142 90 L154 84 L136 54 H84 Z"
            fill="#DC2626"
            stroke="#0F172A"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <rect x="104" y="54" width="12" height="40" fill="#FFFFFF" />
          <line x1="104" y1="54" x2="104" y2="94" stroke="#FFD600" strokeWidth="2.6" />
          <line x1="116" y1="54" x2="116" y2="94" stroke="#FFD600" strokeWidth="2.6" />
          {/* Confident preteen head */}
          <circle cx="110" cy="36" r="15" fill="#F1C27D" stroke="#0F172A" strokeWidth="3" />
          <path d="M94 34 C95 16 126 16 126 34 C120 26 100 26 94 34 Z" fill="#1E293B" />
          <circle cx="105" cy="36" r="2" fill="#0F172A" />
          <circle cx="115" cy="36" r="2" fill="#0F172A" />
          <path d="M105 43 Q110 47 115 43" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'roy_outfit_lineup':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#EEF2FF" />
          <path d="M22 126 H198" stroke="#C7D2FE" strokeWidth="5" strokeLinecap="round" />
          {/* Preteen 1: Black hoodie + blue jeans */}
          <circle cx="56" cy="40" r="12" fill="#FFE0A3" stroke="#0F172A" strokeWidth="2.6" />
          <path d="M44 37 C45 26 67 26 68 37 Z" fill="#0F172A" />
          <rect x="42" y="54" width="28" height="36" rx="8" fill="#1E293B" stroke="#0F172A" strokeWidth="2.6" />
          <rect x="45" y="90" width="9" height="32" rx="4" fill="#2563EB" />
          <rect x="57" y="90" width="9" height="32" rx="4" fill="#2563EB" />
          {/* Preteen 2: White tee + sneakers */}
          <circle cx="110" cy="38" r="12.5" fill="#F1C27D" stroke="#0F172A" strokeWidth="2.6" />
          <path d="M97 35 C99 24 121 24 123 35 Z" fill="#78350F" />
          <rect x="96" y="52" width="28" height="36" rx="8" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.6" />
          <rect x="99" y="88" width="9" height="28" rx="4" fill="#334155" />
          <rect x="112" y="88" width="9" height="28" rx="4" fill="#334155" />
          <rect x="95" y="114" width="14" height="8" rx="4" fill="#FFFFFF" stroke="#663399" strokeWidth="2.4" />
          <rect x="111" y="114" width="14" height="8" rx="4" fill="#FFFFFF" stroke="#663399" strokeWidth="2.4" />
          {/* Preteen 3: Red jacket */}
          <circle cx="164" cy="40" r="12" fill="#FFE0A3" stroke="#0F172A" strokeWidth="2.6" />
          <path d="M152 37 C153 26 175 26 176 37 Z" fill="#4B2273" />
          <rect x="150" y="54" width="28" height="36" rx="8" fill="#DC2626" stroke="#0F172A" strokeWidth="2.6" />
          <line x1="164" y1="54" x2="164" y2="90" stroke="#FFD600" strokeWidth="2.5" />
          <rect x="153" y="90" width="9" height="32" rx="4" fill="#0F172A" />
          <rect x="166" y="90" width="9" height="32" rx="4" fill="#0F172A" />
        </svg>
      );

    /* ═══════════════════════════════════════════════════════════════════════
       ROYALS WEEK 2 — Daily Chores (Preteens performing chores realistically)
       ═══════════════════════════════════════════════════════════════════════ */
    case 'roy_chore_make_bed':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#F1F5F9" />
          {/* Modern teen bed */}
          <rect x="78" y="64" width="12" height="58" rx="4" fill="#334155" stroke="#0F172A" strokeWidth="3" />
          <rect x="90" y="72" width="32" height="16" rx="7" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.8" />
          <rect x="88" y="86" width="102" height="28" rx="7" fill="#4B2273" stroke="#0F172A" strokeWidth="3.2" />
          <rect x="88" y="86" width="24" height="28" rx="4" fill="#FFD600" stroke="#0F172A" strokeWidth="2.6" />
          {/* Preteen adjusting pillows */}
          <circle cx="52" cy="48" r="14" fill="#F1C27D" stroke="#0F172A" strokeWidth="3" />
          <path d="M38 45 C40 31 64 31 66 45 Z" fill="#0F172A" />
          <rect x="36" y="64" width="32" height="58" rx="11" fill="#1E293B" stroke="#0F172A" strokeWidth="3" />
          <path d="M64 78 L98 84" stroke="#F1C27D" strokeWidth="7.5" strokeLinecap="round" />
        </svg>
      );

    case 'chore_clean_room':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#F0FDF4" />
          {/* Tidy bookshelf */}
          <rect x="124" y="34" width="66" height="88" rx="9" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" />
          <line x1="124" y1="62" x2="190" y2="62" stroke="#0F172A" strokeWidth="3" />
          <line x1="124" y1="90" x2="190" y2="90" stroke="#0F172A" strokeWidth="3" />
          <rect x="132" y="42" width="10" height="18" rx="2" fill="#663399" />
          <rect x="145" y="44" width="10" height="16" rx="2" fill="#FFD600" />
          <rect x="158" y="42" width="10" height="18" rx="2" fill="#38BDF8" />
          {/* Preteen sweeping room with broom */}
          <circle cx="58" cy="46" r="14" fill="#FFE0A3" stroke="#0F172A" strokeWidth="3" />
          <path d="M44 43 C46 28 70 28 72 43 Z" fill="#78350F" />
          <circle cx="54" cy="46" r="2" fill="#0F172A" />
          <circle cx="63" cy="46" r="2" fill="#0F172A" />
          <path d="M54 52 Q58 56 63 52" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="42" y="62" width="32" height="58" rx="11" fill="#663399" stroke="#0F172A" strokeWidth="3" />
          <line x1="74" y1="54" x2="96" y2="100" stroke="#C98A4B" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M84 98 H110 L116 124 H78 Z" fill="#FFD600" stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );

    case 'chore_wash_dishes':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#E0F2FE" />
          {/* Kitchen sink counter */}
          <rect x="92" y="88" width="104" height="40" rx="10" fill="#CBD5E1" stroke="#0F172A" strokeWidth="3.2" />
          <path d="M168 88 V66 C168 58 156 58 156 66" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
          {/* Sparkling plate & yellow sponge */}
          <circle cx="132" cy="82" r="20" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
          <circle cx="122" cy="60" r="8" fill="#FFFFFF" fillOpacity="0.85" stroke="#38BDF8" strokeWidth="2.5" />
          <circle cx="146" cy="54" r="6" fill="#FFFFFF" fillOpacity="0.85" stroke="#38BDF8" strokeWidth="2.5" />
          {/* Preteen at sink washing dishes */}
          <circle cx="58" cy="46" r="15" fill="#F1C27D" stroke="#0F172A" strokeWidth="3" />
          <path d="M43 43 C45 28 71 28 73 43 Z" fill="#0F172A" />
          <circle cx="54" cy="46" r="2" fill="#0F172A" />
          <circle cx="63" cy="46" r="2" fill="#0F172A" />
          <path d="M54 53 Q59 57 64 53" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="40" y="63" width="36" height="62" rx="12" fill="#2563EB" stroke="#0F172A" strokeWidth="3.2" />
          <path d="M72 80 L114 82" stroke="#F1C27D" strokeWidth="8" strokeLinecap="round" />
          <rect x="108" y="74" width="18" height="12" rx="4" fill="#FFD600" stroke="#0F172A" strokeWidth="2.5" />
        </svg>
      );

    case 'chore_take_out_trash':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#F1F5F9" />
          {/* Outdoor bin on right */}
          <path d="M138 66 H184 L178 126 H144 Z" fill="#475569" stroke="#0F172A" strokeWidth="3.2" strokeLinejoin="round" />
          <rect x="132" y="56" width="58" height="11" rx="5" fill="#64748B" stroke="#0F172A" strokeWidth="3" />
          {/* Preteen carrying tied trash bag */}
          <circle cx="60" cy="46" r="15" fill="#FFE0A3" stroke="#0F172A" strokeWidth="3" />
          <path d="M45 43 C47 28 73 28 75 43 Z" fill="#4B2273" />
          <circle cx="56" cy="46" r="2" fill="#0F172A" />
          <circle cx="65" cy="46" r="2" fill="#0F172A" />
          <path d="M56 52 Q61 56 66 52" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="42" y="63" width="36" height="60" rx="12" fill="#10B981" stroke="#0F172A" strokeWidth="3.2" />
          <path d="M74 82 L102 88" stroke="#FFE0A3" strokeWidth="8" strokeLinecap="round" />
          {/* Tied trash bag */}
          <path
            d="M100 84 C88 94 86 122 104 124 C122 126 124 94 110 84 Z"
            fill="#1E293B"
            stroke="#0F172A"
            strokeWidth="3"
          />
          <path d="M98 84 L112 84" stroke="#FFD600" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    /* ═══════════════════════════════════════════════════════════════════════
       ROYALS WEEK 3 & 4 — Dual Calendar Graphic & Acoustic Guitar Gift
       ═══════════════════════════════════════════════════════════════════════ */
    case 'calendar_dual_compare':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#F8FAFC" />
          {/* Left Calendar */}
          <rect x="24" y="28" width="80" height="94" rx="12" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3" />
          <rect x="24" y="28" width="80" height="20" rx="8" fill="#663399" />
          <rect x="32" y="56" width="28" height="24" rx="6" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
          <rect x="68" y="56" width="28" height="24" rx="6" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2" />
          <rect x="32" y="88" width="64" height="24" rx="6" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2.4" />
          {/* Right Calendar */}
          <rect x="116" y="28" width="80" height="94" rx="12" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3" />
          <rect x="116" y="28" width="80" height="20" rx="8" fill="#2563EB" />
          <rect x="124" y="56" width="28" height="24" rx="6" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2" />
          <rect x="160" y="56" width="28" height="24" rx="6" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
          <rect x="124" y="88" width="64" height="24" rx="6" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2.4" />
          {/* Match Star in center */}
          <circle cx="110" cy="100" r="14" fill="#FFD600" stroke="#2A1442" strokeWidth="3" />
          <path d="M104 100 L108 104 L117 95" stroke="#2A1442" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'gift_guitar':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="12" y="12" width="196" height="126" rx="22" fill="#FFFBEB" />
          {/* Acoustic Guitar tilted stylishly */}
          <g transform="rotate(-32 110 78)">
            <rect x="104" y="18" width="12" height="58" rx="4" fill="#78350F" stroke="#2A1442" strokeWidth="3" />
            <rect x="100" y="12" width="20" height="14" rx="4" fill="#451A03" stroke="#2A1442" strokeWidth="2.8" />
            <circle cx="110" cy="84" r="22" fill="#F59E0B" stroke="#2A1442" strokeWidth="3.4" />
            <circle cx="110" cy="112" r="28" fill="#D97706" stroke="#2A1442" strokeWidth="3.4" />
            <circle cx="110" cy="84" r="20" fill="#F59E0B" />
            <circle cx="110" cy="112" r="26" fill="#F59E0B" />
            <circle cx="110" cy="92" r="9" fill="#451A03" stroke="#FFD600" strokeWidth="2.5" />
            <rect x="98" y="114" width="24" height="6" rx="2" fill="#451A03" />
            <line x1="108" y1="22" x2="108" y2="114" stroke="#FFF7CC" strokeWidth="1.5" />
            <line x1="112" y1="22" x2="112" y2="114" stroke="#FFF7CC" strokeWidth="1.5" />
          </g>
          {/* Floating music notes */}
          <circle cx="164" cy="48" r="6" fill="#663399" />
          <path d="M170 48 V28 L184 24 V44" stroke="#663399" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="178" cy="44" r="6" fill="#663399" />
        </svg>
      );

    default:
      return null;
  }
}
