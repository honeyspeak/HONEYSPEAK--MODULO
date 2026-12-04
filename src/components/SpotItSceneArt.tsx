import { Check, Sparkles } from 'lucide-react';
import type { QuestionVisualType, SpotItSceneId } from '../types/curriculum';
import { QuestionVisualCard } from './QuestionVisualCard';

export interface SceneHotspotDef {
  hotspotId: string;
  label: string;
  visualType: QuestionVisualType;
  /** Center X in percentage (0–100) */
  xPct: number;
  /** Center Y in percentage (0–100) */
  yPct: number;
  /** Width in percentage (desktop/mobile responsive) */
  sizeClass?: string;
}

export const SPOT_IT_SCENES: Record<SpotItSceneId, SceneHotspotDef[]> = {
  closet_room: [
    { hotspotId: 'hat', label: 'Hat', visualType: 'hat', xPct: 22, yPct: 24 },
    { hotspotId: 'tshirt', label: 'T-shirt', visualType: 'tshirt', xPct: 50, yPct: 30 },
    { hotspotId: 'jacket', label: 'Jacket', visualType: 'jacket', xPct: 78, yPct: 30 },
    { hotspotId: 'dress', label: 'Dress', visualType: 'dress', xPct: 24, yPct: 68 },
    { hotspotId: 'shoes', label: 'Shoes', visualType: 'shoes', xPct: 54, yPct: 74 },
    { hotspotId: 'socks', label: 'Socks', visualType: 'socks', xPct: 80, yPct: 72 },
  ],
  weather_window: [
    { hotspotId: 'sunny', label: 'Sunny', visualType: 'weather_sunny', xPct: 22, yPct: 24 },
    { hotspotId: 'rainy', label: 'Rainy', visualType: 'weather_rainy', xPct: 52, yPct: 24 },
    { hotspotId: 'cold', label: 'Cold', visualType: 'weather_cold', xPct: 80, yPct: 24 },
    { hotspotId: 'umbrella', label: 'Umbrella', visualType: 'umbrella', xPct: 24, yPct: 72 },
    { hotspotId: 'jacket', label: 'Jacket', visualType: 'jacket', xPct: 54, yPct: 72 },
    { hotspotId: 'hat', label: 'Hat', visualType: 'hat', xPct: 80, yPct: 72 },
  ],
  family_picnic: [
    { hotspotId: 'mom', label: 'Mom', visualType: 'family_mom', xPct: 20, yPct: 34 },
    { hotspotId: 'dad', label: 'Dad', visualType: 'family_dad', xPct: 50, yPct: 30 },
    { hotspotId: 'sister', label: 'Sister', visualType: 'family_sister', xPct: 80, yPct: 34 },
    { hotspotId: 'brother', label: 'Brother', visualType: 'family_brother', xPct: 22, yPct: 74 },
    { hotspotId: 'grandma', label: 'Grandma', visualType: 'family_grandma', xPct: 52, yPct: 74 },
    { hotspotId: 'grandpa', label: 'Grandpa', visualType: 'family_grandpa', xPct: 80, yPct: 74 },
  ],
  dollhouse: [
    { hotspotId: 'kitchen', label: 'Kitchen', visualType: 'room_kitchen', xPct: 28, yPct: 34 },
    { hotspotId: 'bedroom', label: 'Bedroom', visualType: 'room_bedroom', xPct: 72, yPct: 34 },
    { hotspotId: 'living_room', label: 'Living room', visualType: 'room_living_room', xPct: 28, yPct: 74 },
    { hotspotId: 'bathroom', label: 'Bathroom', visualType: 'room_bathroom', xPct: 72, yPct: 74 },
  ],
  night_home: [
    { hotspotId: 'take_bath', label: 'Take a bath', visualType: 'take_bath', xPct: 25, yPct: 34 },
    { hotspotId: 'brush_teeth', label: 'Brush my teeth', visualType: 'brush_teeth', xPct: 75, yPct: 34 },
    { hotspotId: 'put_on_pajamas', label: 'Put on pajamas', visualType: 'put_on_pajamas', xPct: 25, yPct: 74 },
    { hotspotId: 'go_to_bed', label: 'Go to bed', visualType: 'go_to_bed', xPct: 75, yPct: 74 },
  ],
  toy_shop: [
    { hotspotId: 'teddy_bear', label: 'Teddy bear', visualType: 'toy_teddy_bear', xPct: 20, yPct: 30 },
    { hotspotId: 'ball', label: 'Ball', visualType: 'toy_ball', xPct: 50, yPct: 28 },
    { hotspotId: 'doll', label: 'Doll', visualType: 'toy_doll', xPct: 80, yPct: 30 },
    { hotspotId: 'robot', label: 'Robot', visualType: 'toy_robot', xPct: 22, yPct: 72 },
    { hotspotId: 'toy_car', label: 'Toy car', visualType: 'toy_car', xPct: 52, yPct: 74 },
    { hotspotId: 'blocks', label: 'Blocks', visualType: 'toy_blocks', xPct: 80, yPct: 72 },
  ],
  happy_park: [
    { hotspotId: 'play', label: 'Play', visualType: 'action_play', xPct: 20, yPct: 32 },
    { hotspotId: 'dance', label: 'Dance', visualType: 'action_dance', xPct: 50, yPct: 28 },
    { hotspotId: 'sing', label: 'Sing', visualType: 'action_sing', xPct: 80, yPct: 32 },
    { hotspotId: 'swim', label: 'Swim', visualType: 'action_swim', xPct: 26, yPct: 74 },
    { hotspotId: 'run', label: 'Run', visualType: 'action_run', xPct: 74, yPct: 74 },
  ],
};

interface SpotItSceneArtProps {
  sceneId: SpotItSceneId;
  foundHotspotIds: Set<string>;
  hintHotspotId: string | null;
  wrongHotspotId: string | null;
  justFoundHotspotId: string | null;
  locked: boolean;
  onTapHotspot: (hotspotId: string) => void;
}

function SceneBackdropSvg({ sceneId }: { sceneId: SpotItSceneId }) {
  if (sceneId === 'closet_room') {
    return (
      <svg viewBox="0 0 800 500" className="w-full h-full object-cover" preserveAspectRatio="none" aria-hidden="true">
        <rect width="800" height="500" fill="#FFF7E6" />
        {/* Closet back wood frame */}
        <rect x="44" y="28" width="712" height="360" rx="28" fill="#FDECC8" stroke="#D9A760" strokeWidth="6" />
        {/* Top shelf */}
        <rect x="54" y="168" width="692" height="16" rx="8" fill="#C98D42" />
        {/* Hanging bar */}
        <rect x="64" y="200" width="672" height="8" rx="4" fill="#9CA3AF" />
        {/* Warm bedroom floor + round lilac rug */}
        <rect x="0" y="380" width="800" height="120" fill="#E8C28B" />
        <ellipse cx="400" cy="442" rx="280" ry="44" fill="#EFE4FA" stroke="#D2B8EC" strokeWidth="5" />
      </svg>
    );
  }

  if (sceneId === 'weather_window') {
    return (
      <svg viewBox="0 0 800 500" className="w-full h-full object-cover" preserveAspectRatio="none" aria-hidden="true">
        {/* Sky window top half */}
        <rect width="800" height="255" fill="#DFF4FF" />
        <path d="M0 240 Q200 205 400 235 T800 225 L800 265 L0 265 Z" fill="#B8E994" />
        {/* Big window mullion dividers */}
        <rect x="24" y="18" width="752" height="236" rx="24" fill="none" stroke="#8B5A2B" strokeWidth="10" />
        <line x1="274" y1="18" x2="274" y2="254" stroke="#8B5A2B" strokeWidth="7" />
        <line x1="526" y1="18" x2="526" y2="254" stroke="#8B5A2B" strokeWidth="7" />
        {/* Warm cozy hallway wall & floor */}
        <rect x="0" y="256" width="800" height="244" fill="#FFF5DC" />
        <rect x="0" y="424" width="800" height="76" fill="#E3B778" />
        {/* Hallway bench & hooks silhouette */}
        <rect x="60" y="280" width="680" height="12" rx="6" fill="#C98D42" />
      </svg>
    );
  }

  if (sceneId === 'family_picnic') {
    return (
      <svg viewBox="0 0 800 500" className="w-full h-full object-cover" preserveAspectRatio="none" aria-hidden="true">
        {/* Sunny park sky */}
        <rect width="800" height="260" fill="#D8F3FF" />
        <circle cx="96" cy="70" r="36" fill="#FFD600" />
        {/* Fluffy white clouds */}
        <g fill="#FFFFFF" fillOpacity="0.9">
          <ellipse cx="260" cy="68" rx="46" ry="20" />
          <ellipse cx="290" cy="60" rx="34" ry="22" />
          <ellipse cx="640" cy="76" rx="52" ry="22" />
          <ellipse cx="675" cy="68" rx="32" ry="20" />
        </g>
        {/* Rolling green meadow */}
        <path d="M0 230 Q220 175 440 218 T800 205 L800 500 L0 500 Z" fill="#9AE68A" />
        <path d="M0 295 Q360 250 800 295 L800 500 L0 500 Z" fill="#7ED974" />
        {/* Red & cream picnic blanket */}
        <rect x="130" y="340" width="540" height="135" rx="22" fill="#FFF7CC" stroke="#FF8AA8" strokeWidth="6" strokeDasharray="16 10" />
      </svg>
    );
  }

  if (sceneId === 'dollhouse') {
    return (
      <svg viewBox="0 0 800 500" className="w-full h-full object-cover" preserveAspectRatio="none" aria-hidden="true">
        <rect width="800" height="500" fill="#E4F4FF" />
        {/* Roof triangle */}
        <path d="M26 88 L400 10 L774 88 Z" fill="#663399" stroke="#2A1442" strokeWidth="6" strokeLinejoin="round" />
        {/* 4 Distinct Room Quadrants */}
        <rect x="46" y="88" width="354" height="196" fill="#FFF4D6" stroke="#2A1442" strokeWidth="6" />
        <rect x="400" y="88" width="354" height="196" fill="#F3E8FF" stroke="#2A1442" strokeWidth="6" />
        <rect x="46" y="284" width="354" height="196" fill="#E6F9EC" stroke="#2A1442" strokeWidth="6" />
        <rect x="400" y="284" width="354" height="196" fill="#E0F4FF" stroke="#2A1442" strokeWidth="6" />
        {/* Subtle room floor stripes */}
        <rect x="52" y="256" width="342" height="22" fill="#E5C07B" />
        <rect x="406" y="256" width="342" height="22" fill="#D4B5EE" />
        <rect x="52" y="452" width="342" height="22" fill="#A7DFBA" />
        <rect x="406" y="452" width="342" height="22" fill="#9BD7F7" />
      </svg>
    );
  }

  if (sceneId === 'night_home') {
    return (
      <svg viewBox="0 0 800 500" className="w-full h-full object-cover" preserveAspectRatio="none" aria-hidden="true">
        {/* Cozy twilight indigo sky backdrop */}
        <rect width="800" height="500" fill="#2A1C54" />
        {/* Crescent moon & golden stars */}
        <circle cx="400" cy="56" r="24" fill="#FFD600" />
        <circle cx="410" cy="50" r="21" fill="#2A1C54" />
        <circle cx="140" cy="52" r="4" fill="#FFD600" />
        <circle cx="260" cy="40" r="3" fill="#FFF7CC" />
        <circle cx="560" cy="44" r="4" fill="#FFD600" />
        <circle cx="670" cy="58" r="3.5" fill="#FFF7CC" />
        {/* 4 Warm lit night-routine windows */}
        <rect x="44" y="96" width="342" height="184" rx="24" fill="#E6F5FF" stroke="#FFD600" strokeWidth="4" />
        <rect x="414" y="96" width="342" height="184" rx="24" fill="#F3E8FF" stroke="#FFD600" strokeWidth="4" />
        <rect x="44" y="298" width="342" height="184" rx="24" fill="#FFF7DC" stroke="#FFD600" strokeWidth="4" />
        <rect x="414" y="298" width="342" height="184" rx="24" fill="#ECE7FF" stroke="#FFD600" strokeWidth="4" />
      </svg>
    );
  }

  if (sceneId === 'toy_shop') {
    return (
      <svg viewBox="0 0 800 500" className="w-full h-full object-cover" preserveAspectRatio="none" aria-hidden="true">
        <rect width="800" height="500" fill="#FFF6FB" />
        {/* Striped awning top */}
        <path d="M0 0 H800 V46 Q760 66 720 46 Q680 66 640 46 Q600 66 560 46 Q520 66 480 46 Q440 66 400 46 Q360 66 320 46 Q280 66 240 46 Q200 66 160 46 Q120 66 80 46 Q40 66 0 46 Z" fill="#663399" />
        {/* Top wooden toy shelf */}
        <rect x="42" y="210" width="716" height="18" rx="9" fill="#E5984E" stroke="#B76D29" strokeWidth="3" />
        {/* Bottom playroom floor & checkered rug */}
        <rect x="0" y="424" width="800" height="76" fill="#F6D8A8" />
        <rect x="52" y="432" width="696" height="44" rx="18" fill="#FFF7CC" stroke="#FFD600" strokeWidth="4" />
      </svg>
    );
  }

  // happy_park
  return (
    <svg viewBox="0 0 800 500" className="w-full h-full object-cover" preserveAspectRatio="none" aria-hidden="true">
      <rect width="800" height="230" fill="#D5F2FF" />
      <circle cx="715" cy="68" r="36" fill="#FFD600" />
      {/* Park hills */}
      <path d="M0 210 Q210 155 420 205 T800 185 L800 500 L0 500 Z" fill="#9AE68A" />
      {/* Sunny walking track on right */}
      <path d="M460 500 Q550 340 800 325 L800 415 Q630 430 570 500 Z" fill="#FDE6A8" />
      {/* Sparkly swimming pool on bottom-left */}
      <ellipse cx="220" cy="390" rx="170" ry="72" fill="#5CC8FF" stroke="#FFFFFF" strokeWidth="8" />
      <path d="M120 390 Q170 376 220 390 T320 390" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function SpotItSceneArt({
  sceneId,
  foundHotspotIds,
  hintHotspotId,
  wrongHotspotId,
  justFoundHotspotId,
  locked,
  onTapHotspot,
}: SpotItSceneArtProps) {
  const hotspots = SPOT_IT_SCENES[sceneId] || [];

  return (
    <div className="relative w-full aspect-[16/10] sm:aspect-[16/10] min-h-[280px] sm:min-h-[360px] rounded-3xl overflow-hidden border-2 border-[#663399]/18 shadow-sm select-none bg-[#FFFDF4]">
      <SceneBackdropSvg sceneId={sceneId} />

      {/* Interactive Tappable Storybook Objects Inside the Scene */}
      {hotspots.map((spot) => {
        const isFound = foundHotspotIds.has(spot.hotspotId);
        const isHinted = hintHotspotId === spot.hotspotId && !isFound;
        const isWrong = wrongHotspotId === spot.hotspotId;
        const isJustFound = justFoundHotspotId === spot.hotspotId;

        return (
          <button
            key={spot.hotspotId}
            type="button"
            disabled={locked}
            onClick={() => onTapHotspot(spot.hotspotId)}
            aria-label={`Tap ${spot.label}`}
            style={{
              left: `${spot.xPct}%`,
              top: `${spot.yPct}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className={`absolute flex flex-col items-center justify-center rounded-2xl p-1.5 sm:p-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] ${
              isFound
                ? 'bg-emerald-50/95 border-2 border-emerald-500 shadow-md scale-105'
                : isHinted
                  ? 'bg-[#FFF7CC]/95 border-3 border-[#FFD600] ring-6 ring-[#FFD600]/65 shadow-lg scale-110'
                  : isWrong
                    ? 'bg-white/95 border-2 border-[#E14B4B] scale-95'
                    : 'bg-white/90 hover:bg-white border-2 border-white/95 hover:border-[#663399]/40 shadow-md hover:scale-105 active:scale-95'
            }`}
          >
            {isFound && (
              <span
                aria-hidden="true"
                className="absolute -top-2.5 -right-2.5 w-7 h-7 rounded-full bg-emerald-600 text-white border-2 border-white shadow flex items-center justify-center z-10"
              >
                <Check className="w-4 h-4 stroke-[3]" />
              </span>
            )}
            {isJustFound && (
              <span
                aria-hidden="true"
                className="absolute -top-3 -left-3 w-7 h-7 rounded-full bg-[#FFD600] text-[#2A1442] border-2 border-white shadow flex items-center justify-center z-10"
              >
                <Sparkles className="w-3.5 h-3.5" />
              </span>
            )}

            <div className="w-16 h-16 sm:w-24 sm:h-24 flex items-center justify-center">
              <QuestionVisualCard
                visualType={spot.visualType}
                label={spot.label}
                size="sm"
              />
            </div>

            {isFound && (
              <span className="mt-0.5 px-1.5 text-[10px] sm:text-xs font-display font-extrabold text-emerald-900 leading-tight whitespace-nowrap">
                {spot.label}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
