import { Check } from 'lucide-react';

export interface LessonStepItem {
  id: string;
  labelEs: string;
}

interface LessonStepRibbonProps {
  steps: LessonStepItem[];
  currentStepId: string;
}

/**
 * Clean, calm horizontal progress ribbon shown above active lesson stages so
 * students and parents always know exactly where they are and how little is left.
 */
export function LessonStepRibbon({ steps, currentStepId }: LessonStepRibbonProps) {
  if (steps.length <= 1) return null;

  const currentIdx = Math.max(
    0,
    steps.findIndex((s) => s.id === currentStepId),
  );
  const currentStep = steps[currentIdx] ?? steps[0];

  return (
    <div
      aria-label={`Progreso de la actividad: paso ${currentIdx + 1} de ${steps.length}`}
      className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-3 sm:pt-4"
    >
      <div className="bg-white rounded-2xl border border-[#663399]/12 px-3.5 sm:px-5 py-2.5 shadow-2xs flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-display font-extrabold text-[#2A1442] truncate">
            Paso {currentIdx + 1}: {currentStep.labelEs}
          </span>
          <span className="font-bold text-[#663399] tabular-nums whitespace-nowrap shrink-0">
            {currentIdx + 1} de {steps.length}
          </span>
        </div>

        <ol className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
          {steps.map((step, idx) => {
            const isDone = idx < currentIdx;
            const isActive = idx === currentIdx;
            return (
              <li key={step.id} className="flex flex-col gap-1 min-w-0">
                <div
                  className={`h-2 rounded-full transition-colors ${
                    isDone
                      ? 'bg-emerald-500'
                      : isActive
                        ? 'bg-[#663399]'
                        : 'bg-[#EFE7F7]'
                  }`}
                />
                <div className="hidden sm:flex items-center gap-1 text-[11px] font-bold truncate">
                  {isDone ? (
                    <Check className="w-3 h-3 text-emerald-600 stroke-[3] shrink-0" aria-hidden="true" />
                  ) : (
                    <span
                      className={`tabular-nums shrink-0 ${
                        isActive ? 'text-[#663399]' : 'text-[#8C79A1]'
                      }`}
                    >
                      {idx + 1}.
                    </span>
                  )}
                  <span
                    className={`truncate ${
                      isDone
                        ? 'text-emerald-800'
                        : isActive
                          ? 'text-[#2A1442]'
                          : 'text-[#8C79A1]'
                    }`}
                  >
                    {step.labelEs}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
