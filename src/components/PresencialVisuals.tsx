import type { ReactElement } from 'react';
import type { QuestionVisualType } from '../types/curriculum';

/**
 * Custom offline inline SVG visual cards for the Presencial "My Environment" curriculum
 * across HoneyBees (4-7), Explorers (7-9), and Royals (10-13).
 * Clean silhouettes, zero external URLs, family and classroom holiday themes.
 */
export function renderPresencialVisual(visualType: QuestionVisualType): ReactElement | null {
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
          {/* Track line */}
          <line x1="26" y1="120" x2="194" y2="120" stroke="#663399" strokeWidth="4" strokeLinecap="round" />
          {/* Puff of steam */}
          <circle cx="64" cy="34" r="10" fill="#FFFFFF" stroke="#663399" strokeWidth="3" />
          <circle cx="80" cy="28" r="8" fill="#FFFFFF" stroke="#663399" strokeWidth="3" />
          {/* Smokestack */}
          <rect x="56" y="48" width="16" height="24" rx="4" fill="#FF9F1C" stroke="#2A1442" strokeWidth="3.5" />
          {/* Engine body */}
          <rect x="44" y="70" width="76" height="36" rx="10" fill="#663399" stroke="#2A1442" strokeWidth="4" />
          {/* Cabin */}
          <rect x="108" y="46" width="58" height="60" rx="10" fill="#FFD600" stroke="#2A1442" strokeWidth="4" />
          <rect x="120" y="56" width="34" height="24" rx="6" fill="#E0F4FF" stroke="#2A1442" strokeWidth="3.5" />
          {/* Front bumper */}
          <path d="M44 96 L30 108 H48 Z" fill="#FF5D8F" stroke="#2A1442" strokeWidth="3.5" strokeLinejoin="round" />
          {/* Wheels */}
          <circle cx="66" cy="110" r="12" fill="#FFFFFF" stroke="#2A1442" strokeWidth="4" />
          <circle cx="66" cy="110" r="4.5" fill="#663399" />
          <circle cx="104" cy="110" r="12" fill="#FFFFFF" stroke="#2A1442" strokeWidth="4" />
          <circle cx="104" cy="110" r="4.5" fill="#663399" />
          <circle cx="144" cy="110" r="14" fill="#FFFFFF" stroke="#2A1442" strokeWidth="4" />
          <circle cx="144" cy="110" r="5" fill="#FF5D8F" />
        </svg>
      );

    case 'toy_in_box':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#F5EEFF" />
          {/* Open box back */}
          <path d="M52 62 L66 44 H154 L168 62 Z" fill="#D9A86C" stroke="#2A1442" strokeWidth="3.8" strokeLinejoin="round" />
          {/* Toy ball peeking INSIDE the box */}
          <circle cx="110" cy="60" r="24" fill="#FF5D8F" stroke="#2A1442" strokeWidth="4" />
          <path d="M92 48 Q110 62 128 48" stroke="#FFD600" strokeWidth="5" strokeLinecap="round" />
          {/* Box front covering bottom half of ball */}
          <rect x="52" y="62" width="116" height="62" rx="8" fill="#F2C98A" stroke="#2A1442" strokeWidth="4" />
          <text x="110" y="102" textAnchor="middle" fill="#2A1442" fontSize="22" fontWeight="900" fontFamily="sans-serif">
            IN
          </text>
        </svg>
      );

    case 'toy_on_box':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#FFFDF0" />
          {/* Closed wooden/gift box */}
          <rect x="54" y="76" width="112" height="50" rx="8" fill="#F2C98A" stroke="#2A1442" strokeWidth="4" />
          <text x="110" y="108" textAnchor="middle" fill="#2A1442" fontSize="22" fontWeight="900" fontFamily="sans-serif">
            ON
          </text>
          {/* Cute robot sitting ON top of the box */}
          <line x1="110" y1="22" x2="110" y2="32" stroke="#2A1442" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="110" cy="20" r="4.5" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
          <rect x="88" y="32" width="44" height="30" rx="8" fill="#663399" stroke="#2A1442" strokeWidth="3.8" />
          <circle cx="101" cy="46" r="4" fill="#FFD600" />
          <circle cx="119" cy="46" r="4" fill="#FFD600" />
          <rect x="98" y="62" width="24" height="14" rx="4" fill="#47A8F5" stroke="#2A1442" strokeWidth="3.5" />
        </svg>
      );

    case 'toy_under_box':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#EEF8FF" />
          {/* Table top */}
          <rect x="44" y="42" width="132" height="16" rx="6" fill="#C98A4B" stroke="#2A1442" strokeWidth="4" />
          {/* Table legs */}
          <rect x="54" y="58" width="12" height="68" rx="4" fill="#B07236" stroke="#2A1442" strokeWidth="3.5" />
          <rect x="154" y="58" width="12" height="68" rx="4" fill="#B07236" stroke="#2A1442" strokeWidth="3.5" />
          {/* Toy car UNDER the table */}
          <path d="M84 106 L94 90 H126 L136 106 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="78" y="104" width="64" height="16" rx="6" fill="#663399" stroke="#2A1442" strokeWidth="3.5" />
          <circle cx="94" cy="122" r="7" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3.5" />
          <circle cx="126" cy="122" r="7" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3.5" />
          <text x="110" y="78" textAnchor="middle" fill="#663399" fontSize="16" fontWeight="900" fontFamily="sans-serif">
            UNDER
          </text>
        </svg>
      );

    case 'christmas_wishlist':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#FFF7F8" />
          {/* Clipboard wishlist paper */}
          <rect x="54" y="26" width="84" height="100" rx="12" fill="#FFFFFF" stroke="#2A1442" strokeWidth="4" />
          <rect x="78" y="18" width="36" height="14" rx="6" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
          {/* Stars & list lines */}
          <circle cx="72" cy="54" r="5" fill="#10B981" />
          <line x1="84" y1="54" x2="124" y2="54" stroke="#663399" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="72" cy="76" r="5" fill="#FF5D8F" />
          <line x1="84" y1="76" x2="120" y2="76" stroke="#663399" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="72" cy="98" r="5" fill="#FFD600" />
          <line x1="84" y1="98" x2="116" y2="98" stroke="#663399" strokeWidth="4.5" strokeLinecap="round" />
          {/* Wrapped gift next to list */}
          <rect x="144" y="74" width="46" height="46" rx="8" fill="#10B981" stroke="#2A1442" strokeWidth="3.8" />
          <rect x="162" y="74" width="10" height="46" fill="#FFD600" />
          <rect x="144" y="92" width="46" height="10" fill="#FFD600" />
          {/* Twinkling star */}
          <path d="M167 32 L171 42 L182 44 L173 51 L176 62 L167 56 L158 62 L161 51 L152 44 L163 42 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );

    case 'job_doctor':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#ECFDF5" />
          {/* Medical bag */}
          <rect x="52" y="48" width="116" height="76" rx="16" fill="#FFFFFF" stroke="#2A1442" strokeWidth="4" />
          <path d="M88 48 V36 C88 30 94 28 100 28 H120 C126 28 132 30 132 36 V48" stroke="#2A1442" strokeWidth="4.5" />
          {/* Red/coral cross */}
          <rect x="102" y="66" width="16" height="40" rx="4" fill="#EF4444" />
          <rect x="90" y="78" width="40" height="16" rx="4" fill="#EF4444" />
          {/* Stethoscope accent */}
          <circle cx="156" cy="40" r="10" fill="#38BDF8" stroke="#2A1442" strokeWidth="3.5" />
        </svg>
      );

    case 'job_teacher':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#FFFDF0" />
          {/* Classroom chalkboard */}
          <rect x="38" y="30" width="144" height="84" rx="10" fill="#1F6F54" stroke="#9A5B25" strokeWidth="6" />
          <text x="110" y="72" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="900" fontFamily="sans-serif">
            A B C
          </text>
          <line x1="62" y1="90" x2="158" y2="90" stroke="#FFD600" strokeWidth="4" strokeLinecap="round" />
          {/* Shiny apple on ledge */}
          <circle cx="156" cy="112" r="14" fill="#EF4444" stroke="#2A1442" strokeWidth="3.5" />
          <path d="M156 98 Q162 90 168 94" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'job_chef':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#FFF7EB" />
          {/* Chef hat */}
          <path
            d="M72 86 V74 C56 72 52 52 66 44 C72 28 96 24 110 34 C124 24 148 28 154 44 C168 52 164 72 148 74 V86 Z"
            fill="#FFFFFF"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect x="70" y="84" width="80" height="22" rx="6" fill="#FFD600" stroke="#2A1442" strokeWidth="4" />
          {/* Wooden spoon */}
          <path d="M56 122 L164 116" stroke="#C98A4B" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="166" cy="116" rx="14" ry="8" fill="#C98A4B" stroke="#2A1442" strokeWidth="3.5" />
        </svg>
      );

    case 'job_firefighter':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#FEF2F2" />
          {/* Firefighter helmet */}
          <path
            d="M52 98 C56 54 80 34 110 34 C140 34 164 54 168 98 L182 110 H38 Z"
            fill="#EF4444"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* Gold shield emblem */}
          <path
            d="M94 56 H126 V78 C126 90 110 98 110 98 C110 98 94 90 94 78 Z"
            fill="#FFD600"
            stroke="#2A1442"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <line x1="110" y1="64" x2="110" y2="86" stroke="#2A1442" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="100" y1="75" x2="120" y2="75" stroke="#2A1442" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'job_pilot':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#E0F2FE" />
          {/* Clouds */}
          <circle cx="54" cy="48" r="14" fill="#FFFFFF" />
          <circle cx="68" cy="48" r="11" fill="#FFFFFF" />
          <circle cx="164" cy="108" r="14" fill="#FFFFFF" />
          {/* Airplane */}
          <path
            d="M42 86 L154 52 C170 48 182 54 182 62 C182 70 170 76 154 78 L46 98 Z"
            fill="#FFFFFF"
            stroke="#2A1442"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M98 70 L74 36 L94 34 L126 64 Z" fill="#663399" stroke="#2A1442" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M100 88 L88 120 L108 118 L128 82 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="148" cy="64" r="4.5" fill="#38BDF8" />
          <circle cx="132" cy="68" r="4.5" fill="#38BDF8" />
        </svg>
      );

    case 'chore_make_bed':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#F5EEFF" />
          {/* Bed headboard */}
          <rect x="36" y="42" width="16" height="78" rx="6" fill="#9A5B25" stroke="#2A1442" strokeWidth="3.8" />
          <rect x="172" y="72" width="14" height="48" rx="5" fill="#9A5B25" stroke="#2A1442" strokeWidth="3.8" />
          {/* Neat pillow */}
          <rect x="54" y="56" width="38" height="22" rx="10" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3.5" />
          {/* Crisp neatly made blanket */}
          <rect x="52" y="74" width="122" height="32" rx="8" fill="#663399" stroke="#2A1442" strokeWidth="4" />
          <rect x="52" y="74" width="28" height="32" rx="6" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
          {/* Sparkle */}
          <path d="M158 34 L162 44 L172 48 L162 52 L158 62 L154 52 L144 48 L154 44 Z" fill="#FFD600" />
        </svg>
      );

    case 'chore_water_plants':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#ECFDF5" />
          {/* Potted plant */}
          <path d="M126 92 H174 L166 126 H134 Z" fill="#D97706" stroke="#2A1442" strokeWidth="3.8" strokeLinejoin="round" />
          <path d="M150 92 V64" stroke="#10B981" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="136" cy="70" rx="14" ry="9" transform="rotate(-24 136 70)" fill="#10B981" stroke="#2A1442" strokeWidth="3" />
          <ellipse cx="164" cy="70" rx="14" ry="9" transform="rotate(24 164 70)" fill="#34D399" stroke="#2A1442" strokeWidth="3" />
          {/* Watering can */}
          <rect x="44" y="50" width="48" height="36" rx="10" fill="#38BDF8" stroke="#2A1442" strokeWidth="3.8" />
          <path d="M92 64 L120 48 L126 58 L92 78 Z" fill="#38BDF8" stroke="#2A1442" strokeWidth="3.5" strokeLinejoin="round" />
          {/* Water drops */}
          <circle cx="130" cy="64" r="3.5" fill="#0EA5E9" />
          <circle cx="138" cy="74" r="3.5" fill="#0EA5E9" />
          <circle cx="126" cy="78" r="3.5" fill="#0EA5E9" />
        </svg>
      );

    case 'chore_put_away_toys':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#FFF7EB" />
          {/* Toy bin */}
          <path d="M56 76 H164 L156 124 H64 Z" fill="#663399" stroke="#2A1442" strokeWidth="4" strokeLinejoin="round" />
          <rect x="48" y="66" width="124" height="14" rx="6" fill="#FFD600" stroke="#2A1442" strokeWidth="3.8" />
          {/* Toys neatly going into bin */}
          <circle cx="86" cy="52" r="14" fill="#FF5D8F" stroke="#2A1442" strokeWidth="3.5" />
          <rect x="114" y="40" width="24" height="24" rx="5" fill="#38BDF8" stroke="#2A1442" strokeWidth="3.5" />
          {/* Downward neat arrow */}
          <path d="M110 24 V42 M103 35 L110 42 L117 35" stroke="#10B981" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'chore_feed_pet':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#FEFCE8" />
          {/* Cute puppy face */}
          <ellipse cx="74" cy="58" rx="12" ry="20" fill="#B45309" stroke="#2A1442" strokeWidth="3.5" />
          <ellipse cx="146" cy="58" rx="12" ry="20" fill="#B45309" stroke="#2A1442" strokeWidth="3.5" />
          <circle cx="110" cy="60" r="30" fill="#F59E0B" stroke="#2A1442" strokeWidth="4" />
          <circle cx="99" cy="55" r="3.5" fill="#2A1442" />
          <circle cx="121" cy="55" r="3.5" fill="#2A1442" />
          <ellipse cx="110" cy="65" rx="6" ry="4" fill="#2A1442" />
          {/* Pet food bowl */}
          <path d="M68 102 H152 L160 124 H60 Z" fill="#663399" stroke="#2A1442" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="94" cy="98" r="5" fill="#92400E" />
          <circle cx="110" cy="96" r="5" fill="#92400E" />
          <circle cx="126" cy="98" r="5" fill="#92400E" />
        </svg>
      );

    case 'chore_clean_room':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#F0FDF4" />
          {/* Bookshelf / tidy dresser */}
          <rect x="44" y="42" width="76" height="82" rx="10" fill="#FFFFFF" stroke="#2A1442" strokeWidth="4" />
          <line x1="44" y1="70" x2="120" y2="70" stroke="#2A1442" strokeWidth="3.5" />
          <line x1="44" y1="98" x2="120" y2="98" stroke="#2A1442" strokeWidth="3.5" />
          <rect x="54" y="48" width="12" height="20" rx="2" fill="#663399" />
          <rect x="70" y="50" width="12" height="18" rx="2" fill="#FFD600" />
          <rect x="86" y="48" width="12" height="20" rx="2" fill="#38BDF8" />
          {/* Broom */}
          <line x1="158" y1="28" x2="146" y2="92" stroke="#C98A4B" strokeWidth="6" strokeLinecap="round" />
          <path d="M132 92 H160 L168 124 H124 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="3.8" strokeLinejoin="round" />
          {/* Sparkles */}
          <path d="M174 36 L177 44 L185 47 L177 50 L174 58 L171 50 L163 47 L171 44 Z" fill="#10B981" />
        </svg>
      );

    case 'chore_wash_dishes':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#E0F2FE" />
          {/* Sparkling plates */}
          <circle cx="98" cy="82" r="36" fill="#FFFFFF" stroke="#2A1442" strokeWidth="4" />
          <circle cx="98" cy="82" r="24" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2.5" />
          {/* Yellow sponge */}
          <rect x="128" y="76" width="46" height="32" rx="8" fill="#FFD600" stroke="#2A1442" strokeWidth="3.8" />
          <rect x="128" y="98" width="46" height="10" rx="4" fill="#10B981" stroke="#2A1442" strokeWidth="3" />
          {/* Soap bubbles */}
          <circle cx="64" cy="44" r="11" fill="#FFFFFF" fillOpacity="0.85" stroke="#38BDF8" strokeWidth="3" />
          <circle cx="136" cy="44" r="14" fill="#FFFFFF" fillOpacity="0.85" stroke="#38BDF8" strokeWidth="3" />
          <circle cx="156" cy="58" r="8" fill="#FFFFFF" fillOpacity="0.85" stroke="#38BDF8" strokeWidth="2.5" />
        </svg>
      );

    case 'chore_take_out_trash':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#F1F5F9" />
          {/* Bin with lid */}
          <path d="M68 54 H152 L144 126 H76 Z" fill="#475569" stroke="#2A1442" strokeWidth="4" strokeLinejoin="round" />
          <rect x="60" y="42" width="100" height="14" rx="6" fill="#64748B" stroke="#2A1442" strokeWidth="3.8" />
          <rect x="94" y="32" width="32" height="10" rx="4" fill="#94A3B8" stroke="#2A1442" strokeWidth="3.5" />
          {/* Vertical ribs */}
          <line x1="92" y1="68" x2="95" y2="112" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
          <line x1="110" y1="68" x2="110" y2="112" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
          <line x1="128" y1="68" x2="125" y2="112" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
          {/* Outward arrow */}
          <path d="M166 76 H190 M182 68 L190 76 L182 84" stroke="#10B981" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'xmas_cookies':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#FFF7EB" />
          {/* Baking tray */}
          <rect x="34" y="40" width="152" height="84" rx="14" fill="#E2E8F0" stroke="#2A1442" strokeWidth="4" />
          {/* Star cookie */}
          <path d="M78 54 L84 68 L99 70 L88 80 L91 95 L78 88 L65 95 L68 80 L57 70 L72 68 Z" fill="#D97706" stroke="#2A1442" strokeWidth="3.2" strokeLinejoin="round" />
          {/* Tree cookie */}
          <path d="M142 52 L162 84 H122 Z" fill="#10B981" stroke="#2A1442" strokeWidth="3.2" strokeLinejoin="round" />
          <rect x="137" y="84" width="10" height="12" fill="#92400E" />
          <circle cx="142" cy="68" r="3" fill="#FFD600" />
          <circle cx="135" cy="78" r="3" fill="#EF4444" />
          <circle cx="149" cy="78" r="3" fill="#FFFFFF" />
        </svg>
      );

    case 'xmas_tree':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#ECFDF5" />
          {/* Trunk */}
          <rect x="98" y="106" width="24" height="22" rx="4" fill="#92400E" stroke="#2A1442" strokeWidth="3.5" />
          {/* Layered evergreen tree */}
          <path d="M110 30 L146 66 H74 Z" fill="#10B981" stroke="#2A1442" strokeWidth="3.8" strokeLinejoin="round" />
          <path d="M110 52 L156 88 H64 Z" fill="#059669" stroke="#2A1442" strokeWidth="3.8" strokeLinejoin="round" />
          <path d="M110 74 L166 110 H54 Z" fill="#047857" stroke="#2A1442" strokeWidth="3.8" strokeLinejoin="round" />
          {/* Gold star on top */}
          <path d="M110 16 L114 25 L124 26 L116 32 L119 41 L110 36 L101 41 L104 32 L96 26 L106 25 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Ornaments */}
          <circle cx="102" cy="62" r="5" fill="#EF4444" />
          <circle cx="122" cy="78" r="5" fill="#FFD600" />
          <circle cx="92" cy="96" r="5" fill="#38BDF8" />
          <circle cx="132" cy="98" r="5" fill="#FF5D8F" />
        </svg>
      );

    case 'xmas_wrap_presents':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#FDF2F8" />
          {/* Main wrapped present */}
          <rect x="52" y="60" width="84" height="62" rx="10" fill="#EF4444" stroke="#2A1442" strokeWidth="4" />
          <rect x="86" y="60" width="16" height="62" fill="#FFD600" />
          <rect x="52" y="84" width="84" height="14" fill="#FFD600" />
          <path d="M94 60 C78 36 58 44 74 60 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
          <path d="M94 60 C110 36 130 44 114 60 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
          {/* Wrapping paper roll */}
          <rect x="150" y="42" width="24" height="80" rx="10" fill="#10B981" stroke="#2A1442" strokeWidth="3.8" />
          <ellipse cx="162" cy="42" rx="12" ry="5" fill="#A7F3D0" stroke="#2A1442" strokeWidth="3" />
        </svg>
      );

    case 'xmas_exchange_gifts':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#F5EEFF" />
          {/* Gift 1 */}
          <rect x="38" y="62" width="56" height="54" rx="10" fill="#663399" stroke="#2A1442" strokeWidth="3.8" />
          <rect x="60" y="62" width="12" height="54" fill="#FFD600" />
          <rect x="38" y="84" width="56" height="10" fill="#FFD600" />
          {/* Gift 2 */}
          <rect x="126" y="62" width="56" height="54" rx="10" fill="#10B981" stroke="#2A1442" strokeWidth="3.8" />
          <rect x="148" y="62" width="12" height="54" fill="#FF5D8F" />
          <rect x="126" y="84" width="56" height="10" fill="#FF5D8F" />
          {/* Exchange curved arrows */}
          <path d="M84 44 Q110 26 136 44 M128 36 L136 44 L126 48" stroke="#663399" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M136 128 Q110 142 84 128 M92 124 L84 128 L92 135" stroke="#10B981" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'xmas_hot_chocolate':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#FFF7EB" />
          {/* Steam swirls */}
          <path d="M88 46 Q82 34 90 24" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
          <path d="M110 42 Q104 30 112 20" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
          <path d="M132 46 Q126 34 134 24" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
          {/* Mug handle */}
          <path d="M148 70 H164 C174 70 174 102 164 102 H148" stroke="#2A1442" strokeWidth="5" strokeLinecap="round" />
          {/* Mug body */}
          <rect x="66" y="56" width="84" height="68" rx="16" fill="#EF4444" stroke="#2A1442" strokeWidth="4" />
          {/* Hot cocoa top & marshmallows */}
          <ellipse cx="108" cy="60" rx="38" ry="10" fill="#78350F" stroke="#2A1442" strokeWidth="3" />
          <rect x="86" y="52" width="14" height="10" rx="4" fill="#FFFFFF" stroke="#2A1442" strokeWidth="2.5" />
          <rect x="106" y="50" width="14" height="10" rx="4" fill="#FFFFFF" stroke="#2A1442" strokeWidth="2.5" />
          <rect x="122" y="54" width="12" height="9" rx="4" fill="#FFFFFF" stroke="#2A1442" strokeWidth="2.5" />
        </svg>
      );

    case 'xmas_movie':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#EEF2FF" />
          {/* Screen */}
          <rect x="34" y="30" width="118" height="78" rx="12" fill="#1E1B4B" stroke="#2A1442" strokeWidth="4" />
          {/* Play triangle & winter star */}
          <path d="M84 54 L112 69 L84 84 Z" fill="#FFD600" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="52" cy="48" r="3" fill="#FFFFFF" />
          <circle cx="134" cy="46" r="3" fill="#FFFFFF" />
          <circle cx="132" cy="90" r="2.5" fill="#FFD600" />
          {/* Popcorn bucket */}
          <path d="M158 76 H192 L186 122 H164 Z" fill="#EF4444" stroke="#2A1442" strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="175" y1="76" x2="175" y2="122" stroke="#FFFFFF" strokeWidth="5" />
          <circle cx="166" cy="70" r="8" fill="#FEF08A" stroke="#2A1442" strokeWidth="2.5" />
          <circle cx="176" cy="66" r="8" fill="#FEF08A" stroke="#2A1442" strokeWidth="2.5" />
          <circle cx="184" cy="71" r="7" fill="#FEF08A" stroke="#2A1442" strokeWidth="2.5" />
        </svg>
      );

    case 'calendar_sat_free':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#F8FAFC" />
          <rect x="28" y="24" width="164" height="102" rx="14" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3.8" />
          <rect x="28" y="24" width="164" height="26" rx="10" fill="#663399" />
          <text x="110" y="42" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900" fontFamily="sans-serif">
            WEEKEND PLANNER
          </text>
          {/* Saturday FREE */}
          <rect x="38" y="58" width="68" height="58" rx="10" fill="#DCFCE7" stroke="#16A34A" strokeWidth="3" />
          <text x="72" y="78" textAnchor="middle" fill="#166534" fontSize="13" fontWeight="900" fontFamily="sans-serif">
            SAT
          </text>
          <text x="72" y="100" textAnchor="middle" fill="#15803D" fontSize="14" fontWeight="900" fontFamily="sans-serif">
            FREE ✓
          </text>
          {/* Sunday BUSY */}
          <rect x="114" y="58" width="68" height="58" rx="10" fill="#FEE2E2" stroke="#DC2626" strokeWidth="3" />
          <text x="148" y="78" textAnchor="middle" fill="#991B1B" fontSize="13" fontWeight="900" fontFamily="sans-serif">
            SUN
          </text>
          <text x="148" y="100" textAnchor="middle" fill="#B91C1C" fontSize="14" fontWeight="900" fontFamily="sans-serif">
            BUSY ✕
          </text>
        </svg>
      );

    case 'calendar_sat_busy_sun_free':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#F8FAFC" />
          <rect x="28" y="24" width="164" height="102" rx="14" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3.8" />
          <rect x="28" y="24" width="164" height="26" rx="10" fill="#663399" />
          <text x="110" y="42" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900" fontFamily="sans-serif">
            WEEKEND PLANNER
          </text>
          {/* Saturday BUSY */}
          <rect x="38" y="58" width="68" height="58" rx="10" fill="#FEE2E2" stroke="#DC2626" strokeWidth="3" />
          <text x="72" y="78" textAnchor="middle" fill="#991B1B" fontSize="13" fontWeight="900" fontFamily="sans-serif">
            SAT
          </text>
          <text x="72" y="100" textAnchor="middle" fill="#B91C1C" fontSize="14" fontWeight="900" fontFamily="sans-serif">
            BUSY ✕
          </text>
          {/* Sunday FREE */}
          <rect x="114" y="58" width="68" height="58" rx="10" fill="#DCFCE7" stroke="#16A34A" strokeWidth="3" />
          <text x="148" y="78" textAnchor="middle" fill="#166534" fontSize="13" fontWeight="900" fontFamily="sans-serif">
            SUN
          </text>
          <text x="148" y="100" textAnchor="middle" fill="#15803D" fontSize="14" fontWeight="900" fontFamily="sans-serif">
            FREE ✓
          </text>
        </svg>
      );

    case 'chat_friends_plans':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#F3E8FF" />
          {/* Phone chat container */}
          <rect x="32" y="22" width="156" height="106" rx="16" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3.5" />
          {/* Bubble 1 (Friend) */}
          <rect x="42" y="32" width="102" height="24" rx="10" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
          <text x="50" y="48" fill="#1E293B" fontSize="10" fontWeight="800" fontFamily="sans-serif">
            Free Saturday?
          </text>
          {/* Bubble 2 (You) */}
          <rect x="76" y="62" width="102" height="24" rx="10" fill="#663399" />
          <text x="86" y="78" fill="#FFFFFF" fontSize="10" fontWeight="800" fontFamily="sans-serif">
            Movie &amp; cocoa!
          </text>
          {/* Bubble 3 (Benny) */}
          <rect x="42" y="92" width="114" height="24" rx="10" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
          <text x="50" y="108" fill="#78350F" fontSize="10" fontWeight="800" fontFamily="sans-serif">
            Yes, I&apos;d love to!
          </text>
        </svg>
      );

    case 'outfit_detective':
      return (
        <svg viewBox="0 0 220 150" className="w-full h-full" fill="none">
          <rect x="14" y="14" width="192" height="122" rx="22" fill="#F5F3FF" />
          {/* Stylish hoodie */}
          <path
            d="M44 48 L68 34 H102 L126 48 L116 74 L106 70 V120 H64 V70 L54 74 Z"
            fill="#663399"
            stroke="#2A1442"
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          <rect x="74" y="88" width="22" height="16" rx="5" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
          {/* Magnifying glass */}
          <circle cx="156" cy="68" r="24" fill="#E0F2FE" stroke="#2A1442" strokeWidth="4" />
          <line x1="174" y1="86" x2="192" y2="108" stroke="#2A1442" strokeWidth="7" strokeLinecap="round" />
          <path d="M146 68 L154 76 L168 60" stroke="#10B981" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    default:
      return null;
  }
}
