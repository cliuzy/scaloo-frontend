import { Check } from 'lucide-react'

import { cn } from '#/lib/utils'

export interface StepperStep {
  label: string
}

export interface StepperProps {
  steps: ReadonlyArray<StepperStep>
  // Zero-indexed. Steps before this are 'completed', this one is 'active',
  // after are 'upcoming'.
  currentStep: number
  className?: string
}

type StepState = 'completed' | 'active' | 'upcoming'

function StepCircle({ state, number }: { state: StepState; number: number }) {
  return (
    <div
      aria-current={state === 'active' ? 'step' : undefined}
      className={cn(
        'flex size-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold',
        state === 'upcoming' &&
          'border-(--border-strong) bg-background text-(--border-strong)',
        state === 'active' &&
          'border-primary bg-primary text-primary-foreground',
        state === 'completed' &&
          'border-(--status-active-text) bg-(--status-active-text) text-(--text-inverse)',
      )}
    >
      {state === 'completed' ? (
        <Check aria-hidden className="size-3.5" />
      ) : (
        number
      )}
    </div>
  )
}

export default function Stepper({
  steps,
  currentStep,
  className,
}: StepperProps) {
  return (
    <ol
      aria-label="Progress"
      className={cn('mb-8 flex items-start', className)}
    >
      {steps.map((step, idx) => {
        const state: StepState =
          idx < currentStep
            ? 'completed'
            : idx === currentStep
              ? 'active'
              : 'upcoming'
        const isLast = idx === steps.length - 1
        // Connector lives to the right of the circle, joining this step to
        // the next. Green when the current step is completed.
        const connectorIsCompleted = idx < currentStep
        return (
          <li
            key={step.label}
            className={cn(
              'flex items-start',
              isLast ? 'flex-shrink-0' : 'flex-1',
            )}
          >
            <div className="flex flex-col items-center">
              <StepCircle state={state} number={idx + 1} />
              <span
                className={cn(
                  'label-sm mt-2 hidden whitespace-nowrap md:block',
                  state === 'upcoming'
                    ? 'text-muted-foreground'
                    : 'text-foreground',
                )}
              >
                {step.label}
              </span>
            </div>
            {!isLast && (
              <div
                aria-hidden
                className={cn(
                  'mx-2 mt-[11px] h-px flex-1',
                  connectorIsCompleted
                    ? 'bg-(--status-active-text)'
                    : 'bg-(--border-strong)',
                )}
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}
