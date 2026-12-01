import { Check } from 'lucide-react';

interface HoneycombProgressProps {
  total: number;
  currentIndex: number;
  completedIds: Set<string>;
  questionIds: string[];
  onSelectQuestion?: (index: number) => void;
}

export function HoneycombProgress({
  total,
  currentIndex,
  completedIds,
  questionIds,
  onSelectQuestion,
}: HoneycombProgressProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="flex items-center justify-center gap-1.5 sm:gap-2.5 flex-wrap"
        role="progressbar"
        aria-valuenow={Math.min(total, completedIds.size)}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={`Question ${currentIndex + 1} of ${total}`}
      >
        {questionIds.map((id, idx) => {
          const isCompleted = completedIds.has(id);
          const isCurrent = idx === currentIndex;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectQuestion?.(idx)}
              aria-label={`Go to question ${idx + 1}`}
              className={`relative w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-2xl font-display font-bold text-sm tabular-nums transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] ${
                isCurrent
                  ? 'bg-[#663399] text-white scale-110 shadow-md shadow-[#663399]/25'
                  : isCompleted
                    ? 'bg-[#FFD600] text-[#2A1442] border-2 border-[#E6BE00]'
                    : 'bg-white text-[#663399]/60 border-2 border-[#663399]/18 hover:border-[#663399]/40'
              }`}
            >
              {isCompleted && !isCurrent ? (
                <Check className="w-5 h-5 stroke-[3]" aria-hidden="true" />
              ) : (
                idx + 1
              )}
            </button>
          );
        })}
      </div>
      <p className="text-xs font-medium text-[#663399]/75 tabular-nums">
        {currentIndex + 1} / {total}
      </p>
    </div>
  );
}
