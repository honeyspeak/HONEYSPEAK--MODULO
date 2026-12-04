import type { ReactElement } from 'react';
import type { QuestionVisualType } from '../types/curriculum';

/**
 * Storybook-style inline SVG picture cards for HoneyBees "My Little World" (Missions 03–12).
 * Built specifically for non-reading 4–7 year olds with bold contours, warm HoneySpeak colors,
 * and unmistakable silhouettes so every activity can be completed visually + auditorily.
 */
export function renderMyLittleWorldVisual(visualType: QuestionVisualType): ReactElement | null {
  switch (visualType) {
    case 'socks':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Left striped sock */}
          <path
            d="M52 28 H84 V84 L104 98 C112 104 110 118 98 122 L72 126 C58 128 50 116 52 100 Z"
            fill="#663399"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect x="52" y="42" width="32" height="10" fill="#FFD600" />
          <rect x="52" y="60" width="32" height="8" fill="#FFFFFF" />
          {/* Right striped sock */}
          <path
            d="M126 32 H158 V88 L178 102 C186 108 184 122 172 126 L146 130 C132 132 124 120 126 104 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect x="126" y="46" width="32" height="10" fill="#663399" />
          <rect x="126" y="64" width="32" height="8" fill="#FFFFFF" />
        </svg>
      );

    case 'shorts':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <path
            d="M54 34 H166 L176 116 H124 L110 78 L96 116 H44 Z"
            fill="#47A8F5"
            stroke="#2A1442"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <rect x="54" y="34" width="112" height="16" rx="4" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
          <path d="M110 50 V66" stroke="#2A1442" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="110" cy="42" r="3.5" fill="#663399" />
          <path d="M68 62 Q78 72 86 64" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <path d="M152 62 Q142 72 134 64" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'weather_sunny':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#E6F6FF" />
          <path
            d="M110 18 V32 M110 118 V132 M44 75 H58 M162 75 H176 M63 34 L73 44 M147 106 L157 116 M157 34 L147 44 M73 106 L63 116"
            stroke="#FFB800"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <circle cx="110" cy="75" r="36" fill="#FFD600" stroke="#3D1C5A" strokeWidth="4" />
          <circle cx="98" cy="70" r="4" fill="#2A1442" />
          <circle cx="122" cy="70" r="4" fill="#2A1442" />
          <path d="M97 84 Q110 96 123 84" stroke="#2A1442" strokeWidth="4" strokeLinecap="round" />
          <circle cx="88" cy="80" r="5" fill="#FF8AA8" fillOpacity="0.6" />
          <circle cx="132" cy="80" r="5" fill="#FF8AA8" fillOpacity="0.6" />
        </svg>
      );

    case 'weather_rainy':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#EEF4FF" />
          <path
            d="M64 84 H156 C170 84 178 74 178 62 C178 50 169 42 156 42 C152 28 138 20 122 22 C110 16 92 22 86 36 C70 36 58 48 58 62 C58 74 60 84 64 84 Z"
            fill="#C7DBFF"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M78 96 L72 114 M104 98 L98 118 M130 96 L124 114 M154 98 L148 118" stroke="#3A9EF5" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="96" cy="58" r="3.5" fill="#2A1442" />
          <circle cx="126" cy="58" r="3.5" fill="#2A1442" />
          <path d="M104 68 Q111 73 118 68" stroke="#2A1442" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'weather_cloudy':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#F0F5FA" />
          {/* Soft peeking sun behind clouds */}
          <circle cx="152" cy="48" r="22" fill="#FFD600" stroke="#3D1C5A" strokeWidth="3.5" />
          {/* Main fluffy cloud */}
          <path
            d="M52 108 H162 C176 108 186 98 186 85 C186 73 176 63 163 63 C158 46 142 36 123 39 C108 32 88 40 82 56 C65 56 50 68 50 85 C50 98 48 108 52 108 Z"
            fill="#FFFFFF"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="102" cy="78" r="3.8" fill="#2A1442" />
          <circle cx="132" cy="78" r="3.8" fill="#2A1442" />
          <path d="M110 88 Q117 94 124 88" stroke="#2A1442" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'weather_cold':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#E6F6FF" />
          {/* Big bright snowflake */}
          <g stroke="#3A9EF5" strokeWidth="5.5" strokeLinecap="round">
            <line x1="110" y1="24" x2="110" y2="126" />
            <line x1="60" y1="75" x2="160" y2="75" />
            <line x1="74" y1="39" x2="146" y2="111" />
            <line x1="146" y1="39" x2="74" y2="111" />
          </g>
          <circle cx="110" cy="75" r="16" fill="#FFFFFF" stroke="#2A1442" strokeWidth="4" />
          <circle cx="105" cy="73" r="2.5" fill="#2A1442" />
          <circle cx="115" cy="73" r="2.5" fill="#2A1442" />
          <path d="M105 80 Q110 84 115 80" stroke="#2A1442" strokeWidth="2.8" strokeLinecap="round" />
          {/* Small warm scarf hint */}
          <circle cx="50" cy="40" r="6" fill="#FFFFFF" stroke="#3A9EF5" strokeWidth="3" />
          <circle cx="172" cy="112" r="6" fill="#FFFFFF" stroke="#3A9EF5" strokeWidth="3" />
        </svg>
      );

    case 'umbrella':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <path
            d="M44 82 C44 42 74 22 110 22 C146 22 176 42 176 82 Q154 72 138 82 Q122 72 110 82 Q98 72 82 82 Q66 72 44 82 Z"
            fill="#663399"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M110 22 C94 36 86 58 82 82 M110 22 C126 36 134 58 138 82" stroke="#FFD600" strokeWidth="4" />
          <path d="M110 82 V118 C110 128 124 128 126 118" stroke="#2A1442" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M110 14 V22" stroke="#2A1442" strokeWidth="5" strokeLinecap="round" />
          <path d="M40 34 L36 46 M182 36 L178 48" stroke="#3A9EF5" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'weather_clothes':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Left sunny half */}
          <circle cx="64" cy="48" r="22" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
          <path d="M64 16 V22 M36 48 H42 M86 48 H92" stroke="#FFB800" strokeWidth="4" strokeLinecap="round" />
          {/* Right rainy half */}
          <path
            d="M126 58 H178 C186 58 190 52 190 45 C190 38 184 34 177 34 C174 24 164 20 154 24 C144 22 134 28 132 38 C124 38 120 44 120 50 C120 55 122 58 126 58 Z"
            fill="#C7DBFF"
            stroke="#2A1442"
            strokeWidth="3.5"
          />
          <path d="M142 66 L138 78 M164 66 L160 78" stroke="#3A9EF5" strokeWidth="4" strokeLinecap="round" />
          {/* Hat + Jacket below */}
          <ellipse cx="66" cy="114" rx="34" ry="10" fill="#FF6B6B" stroke="#2A1442" strokeWidth="3.5" />
          <path d="M44 112 C44 92 88 92 88 112 Z" fill="#FF6B6B" stroke="#2A1442" strokeWidth="3.5" />
          <path
            d="M128 90 L144 82 H168 L184 90 L178 106 L170 102 V128 H142 V102 L134 106 Z"
            fill="#4CAF50"
            stroke="#2A1442"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <line x1="156" y1="84" x2="156" y2="128" stroke="#2A1442" strokeWidth="3" />
        </svg>
      );

    case 'family_group':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Warm heart behind family */}
          <path
            d="M110 38 C110 38 96 22 82 26 C70 29 68 44 78 54 L110 82 L142 54 C152 44 150 29 138 26 C124 22 110 38 110 38 Z"
            fill="#FFE2EC"
            stroke="#FF6B9D"
            strokeWidth="3"
          />
          {/* Dad (left) */}
          <circle cx="58" cy="64" r="18" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3.5" />
          <path d="M42 58 C44 44 72 44 74 58" fill="#4A2E1B" stroke="#2A1442" strokeWidth="3" />
          <rect x="40" y="84" width="36" height="42" rx="14" fill="#47A8F5" stroke="#2A1442" strokeWidth="3.5" />
          {/* Mom (right) */}
          <circle cx="162" cy="64" r="18" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3.5" />
          <path d="M142 66 C142 42 182 42 182 66" fill="#6B3A1E" stroke="#2A1442" strokeWidth="3" />
          <path d="M144 86 H180 L186 126 H138 Z" fill="#663399" stroke="#2A1442" strokeWidth="3.5" strokeLinejoin="round" />
          {/* Child in center */}
          <circle cx="110" cy="80" r="16" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3.5" />
          <circle cx="105" cy="78" r="2.2" fill="#2A1442" />
          <circle cx="115" cy="78" r="2.2" fill="#2A1442" />
          <path d="M105 85 Q110 90 115 85" stroke="#2A1442" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="94" y="98" width="32" height="30" rx="12" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
        </svg>
      );

    case 'family_mom':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <path d="M72 64 C66 26 154 26 148 64 L154 96 H66 Z" fill="#5C3317" stroke="#2A1442" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="110" cy="64" r="28" fill="#FFE0A3" stroke="#2A1442" strokeWidth="4" />
          <circle cx="100" cy="61" r="3.5" fill="#2A1442" />
          <circle cx="120" cy="61" r="3.5" fill="#2A1442" />
          <path d="M100 73 Q110 82 120 73" stroke="#2A1442" strokeWidth="3.8" strokeLinecap="round" />
          <circle cx="91" cy="70" r="4.5" fill="#FF8AA8" fillOpacity="0.6" />
          <circle cx="129" cy="70" r="4.5" fill="#FF8AA8" fillOpacity="0.6" />
          <path d="M74 96 H146 L156 132 H64 Z" fill="#663399" stroke="#2A1442" strokeWidth="4" strokeLinejoin="round" />
          <path d="M110 104 C110 104 101 98 101 93 C101 90 104 88 106.5 88 C108.5 88 109.5 89.5 110 90.5 C110.5 89.5 111.5 88 113.5 88 C116 88 119 90 119 93 C119 98 110 104 110 104 Z" fill="#FFD600" />
        </svg>
      );

    case 'family_dad':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <path d="M82 54 C84 30 136 30 138 54 Z" fill="#3B2314" stroke="#2A1442" strokeWidth="4" />
          <circle cx="110" cy="64" r="28" fill="#FFE0A3" stroke="#2A1442" strokeWidth="4" />
          <circle cx="100" cy="61" r="3.5" fill="#2A1442" />
          <circle cx="120" cy="61" r="3.5" fill="#2A1442" />
          <path d="M98 73 Q110 83 122 73" stroke="#2A1442" strokeWidth="3.8" strokeLinecap="round" />
          <rect x="72" y="94" width="76" height="38" rx="18" fill="#47A8F5" stroke="#2A1442" strokeWidth="4" />
          <path d="M110 94 L102 108 L110 124 L118 108 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );

    case 'family_brother':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Baseball cap */}
          <path d="M82 54 C84 32 136 32 138 54 Z" fill="#FF6B6B" stroke="#2A1442" strokeWidth="4" />
          <path d="M126 52 H152" stroke="#2A1442" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="110" cy="70" r="26" fill="#FFE0A3" stroke="#2A1442" strokeWidth="4" />
          <circle cx="101" cy="67" r="3.5" fill="#2A1442" />
          <circle cx="119" cy="67" r="3.5" fill="#2A1442" />
          <path d="M100 79 Q110 88 120 79" stroke="#2A1442" strokeWidth="3.8" strokeLinecap="round" />
          <rect x="78" y="98" width="64" height="34" rx="16" fill="#4CAF50" stroke="#2A1442" strokeWidth="4" />
          <path d="M110 107 L113 114 L120 115 L115 120 L116 127 L110 123 L104 127 L105 120 L100 115 L107 114 Z" fill="#FFD600" />
        </svg>
      );

    case 'family_sister':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Pigtails */}
          <circle cx="72" cy="66" r="14" fill="#6B3A1E" stroke="#2A1442" strokeWidth="3.8" />
          <circle cx="148" cy="66" r="14" fill="#6B3A1E" stroke="#2A1442" strokeWidth="3.8" />
          <circle cx="82" cy="56" r="6" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
          <circle cx="138" cy="56" r="6" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
          <circle cx="110" cy="70" r="26" fill="#FFE0A3" stroke="#2A1442" strokeWidth="4" />
          <circle cx="101" cy="67" r="3.5" fill="#2A1442" />
          <circle cx="119" cy="67" r="3.5" fill="#2A1442" />
          <path d="M100 79 Q110 88 120 79" stroke="#2A1442" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M80 98 H140 L148 132 H72 Z" fill="#FF7EA8" stroke="#2A1442" strokeWidth="4" strokeLinejoin="round" />
        </svg>
      );

    case 'family_grandma':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Silver bun */}
          <circle cx="110" cy="28" r="14" fill="#E6E1EE" stroke="#2A1442" strokeWidth="3.8" />
          <path d="M78 64 C78 36 142 36 142 64 Z" fill="#E6E1EE" stroke="#2A1442" strokeWidth="3.8" />
          <circle cx="110" cy="68" r="27" fill="#FFE0A3" stroke="#2A1442" strokeWidth="4" />
          {/* Cute glasses */}
          <circle cx="99" cy="66" r="8" fill="#FFFFFF" fillOpacity="0.6" stroke="#663399" strokeWidth="3" />
          <circle cx="121" cy="66" r="8" fill="#FFFFFF" fillOpacity="0.6" stroke="#663399" strokeWidth="3" />
          <line x1="107" y1="66" x2="113" y2="66" stroke="#663399" strokeWidth="3" />
          <circle cx="99" cy="66" r="2.5" fill="#2A1442" />
          <circle cx="121" cy="66" r="2.5" fill="#2A1442" />
          <path d="M100 81 Q110 89 120 81" stroke="#2A1442" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="74" y="96" width="72" height="36" rx="18" fill="#A06CD5" stroke="#2A1442" strokeWidth="4" />
        </svg>
      );

    case 'family_grandpa':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <circle cx="110" cy="66" r="27" fill="#FFE0A3" stroke="#2A1442" strokeWidth="4" />
          {/* Silver side hair */}
          <path d="M82 60 C80 48 88 44 92 50" stroke="#D9D4E3" strokeWidth="6" strokeLinecap="round" />
          <path d="M138 60 C140 48 132 44 128 50" stroke="#D9D4E3" strokeWidth="6" strokeLinecap="round" />
          {/* Glasses + friendly mustache */}
          <circle cx="99" cy="62" r="8" fill="#FFFFFF" fillOpacity="0.6" stroke="#2A1442" strokeWidth="3" />
          <circle cx="121" cy="62" r="8" fill="#FFFFFF" fillOpacity="0.6" stroke="#2A1442" strokeWidth="3" />
          <line x1="107" y1="62" x2="113" y2="62" stroke="#2A1442" strokeWidth="3" />
          <circle cx="99" cy="62" r="2.5" fill="#2A1442" />
          <circle cx="121" cy="62" r="2.5" fill="#2A1442" />
          <path d="M97 76 Q104 71 110 75 Q116 71 123 76" stroke="#E6E1EE" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M102 82 Q110 88 118 82" stroke="#2A1442" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="74" y="95" width="72" height="37" rx="18" fill="#FF9F1C" stroke="#2A1442" strokeWidth="4" />
        </svg>
      );

    case 'house_overview':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <path d="M40 70 L110 22 L180 70 Z" fill="#663399" stroke="#2A1442" strokeWidth="4" strokeLinejoin="round" />
          <rect x="54" y="70" width="112" height="62" rx="6" fill="#FFF7CC" stroke="#2A1442" strokeWidth="4" />
          {/* Door */}
          <rect x="96" y="92" width="28" height="40" rx="6" fill="#FF9F1C" stroke="#2A1442" strokeWidth="3.5" />
          <circle cx="117" cy="112" r="3" fill="#2A1442" />
          {/* Windows */}
          <rect x="64" y="82" width="22" height="22" rx="4" fill="#BFE8FF" stroke="#2A1442" strokeWidth="3" />
          <rect x="134" y="82" width="22" height="22" rx="4" fill="#BFE8FF" stroke="#2A1442" strokeWidth="3" />
          {/* Chimney */}
          <rect x="142" y="28" width="16" height="24" rx="3" fill="#FF6B6B" stroke="#2A1442" strokeWidth="3.5" />
        </svg>
      );

    case 'room_kitchen':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="20" y="18" width="180" height="114" rx="18" fill="#FFF9E6" stroke="#2A1442" strokeWidth="3.5" />
          {/* Fridge */}
          <rect x="34" y="34" width="44" height="86" rx="8" fill="#BFE8FF" stroke="#2A1442" strokeWidth="3.5" />
          <line x1="34" y1="68" x2="78" y2="68" stroke="#2A1442" strokeWidth="3" />
          <line x1="68" y1="48" x2="68" y2="58" stroke="#2A1442" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="68" y1="80" x2="68" y2="96" stroke="#2A1442" strokeWidth="3.5" strokeLinecap="round" />
          {/* Stove + Pot */}
          <rect x="92" y="70" width="92" height="50" rx="8" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
          <rect x="108" y="84" width="44" height="26" rx="4" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3" />
          <rect x="116" y="48" width="32" height="22" rx="5" fill="#663399" stroke="#2A1442" strokeWidth="3.5" />
          <path d="M124 40 Q128 32 132 40 M138 40 Q142 32 146 40" stroke="#9B72C9" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'room_bedroom':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="20" y="18" width="180" height="114" rx="18" fill="#F3ECFA" stroke="#2A1442" strokeWidth="3.5" />
          {/* Window with crescent moon */}
          <rect x="136" y="30" width="46" height="36" rx="8" fill="#3D1C5A" stroke="#2A1442" strokeWidth="3" />
          <path d="M156 38 C149 41 148 52 154 57 C159 61 166 60 169 55 C162 56 157 50 156 38 Z" fill="#FFD600" />
          {/* Cozy Bed */}
          <rect x="34" y="64" width="16" height="56" rx="6" fill="#663399" stroke="#2A1442" strokeWidth="3.5" />
          <rect x="50" y="84" width="126" height="30" rx="8" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
          <rect x="54" y="72" width="34" height="16" rx="7" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3" />
          <rect x="92" y="84" width="84" height="30" rx="8" fill="#663399" stroke="#2A1442" strokeWidth="3.5" />
        </svg>
      );

    case 'room_bathroom':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="20" y="18" width="180" height="114" rx="18" fill="#E8F7FF" stroke="#2A1442" strokeWidth="3.5" />
          {/* Showerhead + water drops */}
          <path d="M168 34 C168 24 148 24 148 38" stroke="#2A1442" strokeWidth="4" strokeLinecap="round" />
          <path d="M140 38 H156 L152 46 H144 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="3" />
          <path d="M142 52 L140 60 M150 52 L150 62 M156 52 L158 60" stroke="#3A9EF5" strokeWidth="3.5" strokeLinecap="round" />
          {/* Bathtub + bubbles */}
          <circle cx="78" cy="70" r="12" fill="#FFFFFF" stroke="#5CC8FF" strokeWidth="3" />
          <circle cx="98" cy="64" r="14" fill="#FFFFFF" stroke="#5CC8FF" strokeWidth="3" />
          <circle cx="118" cy="70" r="11" fill="#FFFFFF" stroke="#5CC8FF" strokeWidth="3" />
          <path d="M44 80 H176 L166 116 C164 122 158 124 150 124 H70 C62 124 56 122 54 116 Z" fill="#FFFFFF" stroke="#2A1442" strokeWidth="4" strokeLinejoin="round" />
        </svg>
      );

    case 'room_living_room':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="20" y="18" width="180" height="114" rx="18" fill="#FFFDF2" stroke="#2A1442" strokeWidth="3.5" />
          {/* Lamp */}
          <path d="M156 52 L164 32 H182 L190 52 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="3" strokeLinejoin="round" />
          <line x1="173" y1="52" x2="173" y2="114" stroke="#2A1442" strokeWidth="4" strokeLinecap="round" />
          <line x1="160" y1="114" x2="186" y2="114" stroke="#2A1442" strokeWidth="4" strokeLinecap="round" />
          {/* Big cozy sofa */}
          <rect x="44" y="64" width="102" height="44" rx="14" fill="#663399" stroke="#2A1442" strokeWidth="4" />
          <rect x="34" y="80" width="18" height="34" rx="8" fill="#8A4FC7" stroke="#2A1442" strokeWidth="3.5" />
          <rect x="138" y="80" width="18" height="34" rx="8" fill="#8A4FC7" stroke="#2A1442" strokeWidth="3.5" />
          <rect x="52" y="92" width="86" height="22" rx="8" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
        </svg>
      );

    case 'night_routine':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="16" y="16" width="188" height="118" rx="22" fill="#2A1442" />
          {/* Glowing crescent moon */}
          <path
            d="M118 32 C90 36 74 62 84 90 C94 114 124 124 148 110 C122 110 106 94 104 72 C102 54 108 40 118 32 Z"
            fill="#FFD600"
            stroke="#FFF7CC"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Twinkling stars */}
          <path d="M56 44 L59 52 L67 55 L59 58 L56 66 L53 58 L45 55 L53 52 Z" fill="#FFD600" />
          <path d="M162 42 L165 49 L172 52 L165 55 L162 62 L159 55 L152 52 L159 49 Z" fill="#FFF7CC" />
          <circle cx="156" cy="84" r="4" fill="#FFD600" />
          <circle cx="64" cy="96" r="3.5" fill="#FFF7CC" />
        </svg>
      );

    case 'take_bath':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Bubbles + rubber ducky in bathtub */}
          <circle cx="68" cy="64" r="14" fill="#E6F6FF" stroke="#5CC8FF" strokeWidth="3" />
          <circle cx="94" cy="56" r="16" fill="#FFFFFF" stroke="#5CC8FF" strokeWidth="3" />
          <circle cx="122" cy="62" r="14" fill="#E6F6FF" stroke="#5CC8FF" strokeWidth="3" />
          {/* Cute yellow rubber duck */}
          <circle cx="146" cy="56" r="12" fill="#FFD600" stroke="#2A1442" strokeWidth="3.2" />
          <ellipse cx="152" cy="70" rx="16" ry="11" fill="#FFD600" stroke="#2A1442" strokeWidth="3.2" />
          <path d="M134 56 L127 58 L134 62" fill="#FF9F1C" stroke="#2A1442" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="142" cy="54" r="2.2" fill="#2A1442" />
          {/* Tub */}
          <path d="M36 78 H184 L172 118 C170 124 162 126 154 126 H66 C58 126 50 124 48 118 Z" fill="#663399" stroke="#2A1442" strokeWidth="4" strokeLinejoin="round" />
          <rect x="30" y="72" width="160" height="12" rx="6" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3.5" />
        </svg>
      );

    case 'put_on_pajamas':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Starry pajama top */}
          <path
            d="M42 40 L64 28 H96 L118 40 L110 62 L98 56 V118 H62 V56 L50 62 Z"
            fill="#8A4FC7"
            stroke="#2A1442"
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <path d="M80 62 L83 70 L91 71 L85 76 L87 84 L80 80 L73 84 L75 76 L69 71 L77 70 Z" fill="#FFD600" />
          {/* Pajama pants */}
          <path
            d="M128 42 H178 L182 122 H158 L153 82 L148 122 H124 Z"
            fill="#B794E6"
            stroke="#2A1442"
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <circle cx="142" cy="64" r="4" fill="#FFD600" />
          <circle cx="166" cy="76" r="4" fill="#FFD600" />
          <circle cx="138" cy="100" r="4" fill="#FFD600" />
        </svg>
      );

    case 'go_to_bed':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="18" y="16" width="184" height="118" rx="20" fill="#2A1442" />
          <text x="150" y="48" fill="#FFD600" fontWeight="900" fontSize="22" fontFamily="sans-serif">
            Z
          </text>
          <text x="168" y="64" fill="#FFF7CC" fontWeight="800" fontSize="15" fontFamily="sans-serif">
            z
          </text>
          {/* Bed & sleeping child */}
          <rect x="34" y="66" width="16" height="56" rx="6" fill="#FFD600" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="52" y="76" width="38" height="16" rx="8" fill="#FFFFFF" />
          <circle cx="88" cy="74" r="16" fill="#FFE0A3" stroke="#2A1442" strokeWidth="3" />
          <path d="M82 74 Q86 78 90 74 M92 74 Q96 78 100 74" stroke="#2A1442" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M90 86 H178 C184 86 186 92 186 98 V118 H50 V94 C50 88 56 86 90 86 Z" fill="#663399" stroke="#FFD600" strokeWidth="3.5" />
        </svg>
      );

    case 'toy_teddy_bear':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <circle cx="82" cy="36" r="15" fill="#C68642" stroke="#2A1442" strokeWidth="4" />
          <circle cx="138" cy="36" r="15" fill="#C68642" stroke="#2A1442" strokeWidth="4" />
          <circle cx="82" cy="36" r="7" fill="#FFE0B5" />
          <circle cx="138" cy="36" r="7" fill="#FFE0B5" />
          <ellipse cx="110" cy="104" rx="34" ry="30" fill="#C68642" stroke="#2A1442" strokeWidth="4" />
          <ellipse cx="110" cy="108" rx="18" ry="16" fill="#FFE0B5" />
          <circle cx="110" cy="62" r="28" fill="#C68642" stroke="#2A1442" strokeWidth="4" />
          <ellipse cx="110" cy="69" rx="13" ry="10" fill="#FFE0B5" />
          <circle cx="100" cy="56" r="3.5" fill="#2A1442" />
          <circle cx="120" cy="56" r="3.5" fill="#2A1442" />
          <ellipse cx="110" cy="65" rx="5" ry="3.5" fill="#2A1442" />
          {/* Cute bow */}
          <path d="M98 86 L110 92 L122 86 L122 98 L110 92 L98 98 Z" fill="#FF6B9D" stroke="#2A1442" strokeWidth="2.8" strokeLinejoin="round" />
        </svg>
      );

    case 'toy_ball':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <circle cx="110" cy="75" r="48" fill="#FFD600" stroke="#2A1442" strokeWidth="4.5" />
          <path d="M74 42 Q110 75 74 108" stroke="#663399" strokeWidth="8" strokeLinecap="round" />
          <path d="M146 42 Q110 75 146 108" stroke="#FF6B6B" strokeWidth="8" strokeLinecap="round" />
          <circle cx="110" cy="75" r="14" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3.5" />
          <path d="M110 66 L113 72 L119 73 L114 77 L115 83 L110 80 L105 83 L106 77 L101 73 L107 72 Z" fill="#663399" />
        </svg>
      );

    case 'toy_doll':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <circle cx="80" cy="48" r="12" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
          <circle cx="140" cy="48" r="12" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
          <circle cx="110" cy="52" r="24" fill="#FFE0A3" stroke="#2A1442" strokeWidth="4" />
          <circle cx="102" cy="50" r="3" fill="#2A1442" />
          <circle cx="118" cy="50" r="3" fill="#2A1442" />
          <path d="M102 60 Q110 67 118 60" stroke="#2A1442" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M90 78 H130 L146 126 H74 Z" fill="#FF7EA8" stroke="#2A1442" strokeWidth="4" strokeLinejoin="round" />
          <path d="M88 86 L68 100 M132 86 L152 100" stroke="#FFE0A3" strokeWidth="7" strokeLinecap="round" />
          <circle cx="110" cy="100" r="6" fill="#FFD600" />
        </svg>
      );

    case 'toy_robot':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <line x1="110" y1="16" x2="110" y2="30" stroke="#2A1442" strokeWidth="4" />
          <circle cx="110" cy="16" r="6" fill="#FFD600" stroke="#2A1442" strokeWidth="3" />
          <rect x="78" y="30" width="64" height="40" rx="12" fill="#5CC8FF" stroke="#2A1442" strokeWidth="4" />
          <circle cx="96" cy="48" r="6" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3" />
          <circle cx="124" cy="48" r="6" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3" />
          <rect x="96" y="60" width="28" height="4" rx="2" fill="#2A1442" />
          <rect x="72" y="76" width="76" height="52" rx="14" fill="#663399" stroke="#2A1442" strokeWidth="4" />
          <rect x="90" y="90" width="40" height="22" rx="6" fill="#FFD600" stroke="#2A1442" strokeWidth="3" />
          <circle cx="102" cy="101" r="4" fill="#FF6B6B" />
          <circle cx="118" cy="101" r="4" fill="#4CAF50" />
          <path d="M72 90 L52 102 M148 90 L168 102" stroke="#2A1442" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'toy_car':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <path
            d="M52 84 L70 50 H144 L166 84 H184 C190 84 194 90 194 96 V112 H26 V96 C26 88 32 84 40 84 Z"
            fill="#FF5C5C"
            stroke="#2A1442"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <path d="M76 58 H106 V80 H64 Z" fill="#BFE8FF" stroke="#2A1442" strokeWidth="3" strokeLinejoin="round" />
          <path d="M114 58 H138 L152 80 H114 Z" fill="#BFE8FF" stroke="#2A1442" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="68" cy="114" r="18" fill="#2A1442" />
          <circle cx="68" cy="114" r="8" fill="#FFD600" />
          <circle cx="154" cy="114" r="18" fill="#2A1442" />
          <circle cx="154" cy="114" r="8" fill="#FFD600" />
        </svg>
      );

    case 'toy_blocks':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Bottom left block */}
          <rect x="44" y="76" width="54" height="54" rx="10" fill="#663399" stroke="#2A1442" strokeWidth="4" />
          <text x="62" y="112" fill="#FFD600" fontWeight="900" fontSize="28" fontFamily="sans-serif">
            A
          </text>
          {/* Bottom right block */}
          <rect x="116" y="76" width="54" height="54" rx="10" fill="#47A8F5" stroke="#2A1442" strokeWidth="4" />
          <text x="134" y="112" fill="#FFFFFF" fontWeight="900" fontSize="28" fontFamily="sans-serif">
            B
          </text>
          {/* Top center block */}
          <rect x="82" y="24" width="54" height="54" rx="10" fill="#FFD600" stroke="#2A1442" strokeWidth="4" />
          <text x="99" y="60" fill="#2A1442" fontWeight="900" fontSize="28" fontFamily="sans-serif">
            C
          </text>
        </svg>
      );

    case 'wishes_toys':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Sparkle wish cloud with toys */}
          <path d="M40 38 L44 46 L52 48 L44 51 L40 59 L36 51 L28 48 L36 46 Z" fill="#FFD600" />
          <path d="M182 32 L185 39 L192 41 L185 44 L182 51 L179 44 L172 41 L179 39 Z" fill="#663399" />
          {/* Mini ball */}
          <circle cx="64" cy="96" r="28" fill="#FFD600" stroke="#2A1442" strokeWidth="4" />
          <path d="M46 76 Q64 96 46 116" stroke="#663399" strokeWidth="5" strokeLinecap="round" />
          {/* Mini robot */}
          <rect x="116" y="42" width="56" height="34" rx="10" fill="#5CC8FF" stroke="#2A1442" strokeWidth="4" />
          <circle cx="134" cy="58" r="4.5" fill="#FFFFFF" stroke="#2A1442" strokeWidth="2.5" />
          <circle cx="154" cy="58" r="4.5" fill="#FFFFFF" stroke="#2A1442" strokeWidth="2.5" />
          <rect x="112" y="80" width="64" height="44" rx="12" fill="#663399" stroke="#2A1442" strokeWidth="4" />
          <rect x="128" y="92" width="32" height="18" rx="5" fill="#FFD600" />
        </svg>
      );

    case 'gift_box':
    case 'gift_for_family':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Ribbon bow */}
          <ellipse cx="92" cy="40" rx="22" ry="13" transform="rotate(-18 92 40)" fill="#FFD600" stroke="#2A1442" strokeWidth="4" />
          <ellipse cx="128" cy="40" rx="22" ry="13" transform="rotate(18 128 40)" fill="#FFD600" stroke="#2A1442" strokeWidth="4" />
          <circle cx="110" cy="44" r="9" fill="#FF6B9D" stroke="#2A1442" strokeWidth="3.5" />
          {/* Gift lid & box */}
          <rect x="52" y="52" width="116" height="22" rx="8" fill="#663399" stroke="#2A1442" strokeWidth="4" />
          <rect x="60" y="74" width="100" height="58" rx="10" fill="#8A4FC7" stroke="#2A1442" strokeWidth="4" />
          <rect x="100" y="52" width="20" height="80" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
          {/* Floating heart */}
          <path
            d="M178 48 C178 48 168 41 168 35 C168 31 171 29 174 29 C176 29 177.4 30.2 178 31.4 C178.6 30.2 180 29 182 29 C185 29 188 31 188 35 C188 41 178 48 178 48 Z"
            fill="#FF6B9D"
          />
        </svg>
      );

    case 'action_play':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <circle cx="76" cy="46" r="18" fill="#FFD600" stroke="#2A1442" strokeWidth="4" />
          <circle cx="71" cy="44" r="2.5" fill="#2A1442" />
          <circle cx="81" cy="44" r="2.5" fill="#2A1442" />
          <path d="M71 52 Q76 57 81 52" stroke="#2A1442" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="60" y="66" width="32" height="36" rx="14" fill="#663399" stroke="#2A1442" strokeWidth="4" />
          <path d="M92 74 L120 62 M60 76 L42 92 M68 102 L58 124 M84 102 L98 124" stroke="#2A1442" strokeWidth="5.5" strokeLinecap="round" />
          {/* Playful bouncing ball */}
          <circle cx="152" cy="84" r="26" fill="#47A8F5" stroke="#2A1442" strokeWidth="4" />
          <path d="M134 72 Q152 84 134 96" stroke="#FFD600" strokeWidth="5" strokeLinecap="round" />
          <path d="M124 124 Q152 132 180 124" stroke="#663399" strokeOpacity="0.25" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'action_dance':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Musical notes */}
          <path d="M46 46 V26 L64 22 V40" stroke="#663399" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="42" cy="48" r="6" fill="#663399" />
          <circle cx="60" cy="42" r="6" fill="#663399" />
          <path d="M170 50 V32 L184 28 V44" stroke="#FF6B9D" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="166" cy="52" r="5.5" fill="#FF6B9D" />
          {/* Dancing character */}
          <circle cx="110" cy="44" r="18" fill="#FFD600" stroke="#2A1442" strokeWidth="4" />
          <circle cx="104" cy="42" r="2.5" fill="#2A1442" />
          <circle cx="116" cy="42" r="2.5" fill="#2A1442" />
          <path d="M104 50 Q110 56 116 50" stroke="#2A1442" strokeWidth="3" strokeLinecap="round" />
          <path d="M92 64 H128 L138 102 H82 Z" fill="#FF6B9D" stroke="#2A1442" strokeWidth="4" strokeLinejoin="round" />
          <path d="M92 72 L68 54 M128 72 L152 90 M98 102 L84 126 M122 102 L140 122" stroke="#2A1442" strokeWidth="5.5" strokeLinecap="round" />
        </svg>
      );

    case 'action_run':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Speed lines */}
          <path d="M28 56 H56 M20 76 H52 M32 96 H58" stroke="#FFD600" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="122" cy="42" r="18" fill="#FFE0A3" stroke="#2A1442" strokeWidth="4" />
          <circle cx="128" cy="40" r="2.5" fill="#2A1442" />
          <path d="M122 49 Q128 53 134 48" stroke="#2A1442" strokeWidth="3" strokeLinecap="round" />
          <rect x="98" y="62" width="34" height="36" rx="14" transform="rotate(14 115 80)" fill="#4CAF50" stroke="#2A1442" strokeWidth="4" />
          <path d="M126 70 L156 64 M100 72 L76 86 M106 98 L80 120 M122 98 L152 118" stroke="#2A1442" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'action_swim':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="16" y="70" width="188" height="64" rx="20" fill="#5CC8FF" />
          {/* Swimmer head + goggles */}
          <circle cx="110" cy="64" r="22" fill="#FFE0A3" stroke="#2A1442" strokeWidth="4" />
          <path d="M88 58 C92 38 128 38 132 58 Z" fill="#663399" stroke="#2A1442" strokeWidth="3.5" />
          <rect x="94" y="54" width="14" height="10" rx="4" fill="#FFD600" stroke="#2A1442" strokeWidth="2.8" />
          <rect x="112" y="54" width="14" height="10" rx="4" fill="#FFD600" stroke="#2A1442" strokeWidth="2.8" />
          <path d="M103 74 Q110 80 117 74" stroke="#2A1442" strokeWidth="3" strokeLinecap="round" />
          {/* Swimming waves */}
          <path d="M28 96 Q50 82 72 96 T116 96 T160 96 T194 96" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M36 116 Q58 104 80 116 T124 116 T168 116" stroke="#E0F4FF" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );

    case 'action_sing':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Microphone */}
          <circle cx="110" cy="54" r="26" fill="#663399" stroke="#2A1442" strokeWidth="4" />
          <line x1="86" y1="54" x2="134" y2="54" stroke="#FFD600" strokeWidth="4" />
          <rect x="102" y="80" width="16" height="46" rx="8" fill="#FFD600" stroke="#2A1442" strokeWidth="4" />
          {/* Musical notes */}
          <path d="M48 64 V40 L66 36 V56" stroke="#FF6B9D" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="44" cy="66" r="6" fill="#FF6B9D" />
          <circle cx="62" cy="58" r="6" fill="#FF6B9D" />
          <path d="M162 56 V34 L178 30 V48" stroke="#47A8F5" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="158" cy="58" r="6" fill="#47A8F5" />
          <circle cx="174" cy="50" r="6" fill="#47A8F5" />
        </svg>
      );

    case 'actions_group':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <circle cx="62" cy="76" r="28" fill="#FFD600" stroke="#2A1442" strokeWidth="4" />
          <path d="M54 68 L74 76 L54 84 Z" fill="#663399" stroke="#2A1442" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="158" cy="76" r="28" fill="#5CC8FF" stroke="#2A1442" strokeWidth="4" />
          <path d="M150 84 V64 L168 60 V78" stroke="#2A1442" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="147" cy="86" r="4.5" fill="#2A1442" />
          <circle cx="165" cy="80" r="4.5" fill="#2A1442" />
          <path d="M110 28 L116 44 L132 46 L120 56 L124 72 L110 64 L96 72 L100 56 L88 46 L104 44 Z" fill="#663399" stroke="#2A1442" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case 'going_to_plan':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Road / arrow leading toward a bright star plan */}
          <path d="M36 112 Q92 98 148 58" stroke="#663399" strokeWidth="8" strokeLinecap="round" strokeDasharray="10 10" />
          <path d="M134 50 L154 54 L148 74" stroke="#663399" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Stepping stone circle */}
          <circle cx="52" cy="108" r="20" fill="#EDE4F7" stroke="#2A1442" strokeWidth="3.8" />
          <circle cx="52" cy="108" r="7" fill="#663399" />
          {/* Destination golden star */}
          <path
            d="M168 24 L177 44 L198 47 L182 61 L187 82 L168 71 L149 82 L154 61 L138 47 L159 44 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'world_challenge':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          {/* Little colorful world globe + golden crown */}
          <circle cx="110" cy="86" r="44" fill="#5CC8FF" stroke="#2A1442" strokeWidth="4.2" />
          <path d="M84 62 C92 58 104 64 102 76 C98 86 84 88 78 78 Z" fill="#4CAF50" stroke="#2A1442" strokeWidth="3" />
          <path d="M122 68 C134 66 146 78 140 94 C132 104 118 100 116 88 Z" fill="#4CAF50" stroke="#2A1442" strokeWidth="3" />
          <path d="M90 106 C100 102 114 108 110 120 C100 122 88 116 90 106 Z" fill="#4CAF50" stroke="#2A1442" strokeWidth="3" />
          {/* Golden Crown on top */}
          <path
            d="M84 44 L90 22 L104 34 L110 18 L116 34 L130 22 L136 44 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          {/* Sparkles */}
          <path d="M44 50 L47 57 L54 60 L47 63 L44 70 L41 63 L34 60 L41 57 Z" fill="#FFD600" />
          <path d="M176 50 L179 57 L186 60 L179 63 L176 70 L173 63 L166 60 L173 57 Z" fill="#FFD600" />
        </svg>
      );

    default:
      return null;
  }
}
