import type { BookingWizardStep } from '../../types/bookingWizard';

const STEPS: { step: BookingWizardStep; label: string }[] = [
  { step: 1, label: '1. WHERE & WHEN' },
  { step: 2, label: '2. SELECT VEHICLE' },
  { step: 3, label: '3. PAYMENT & CONFIRM' },
];

function inactiveTabBg(step: BookingWizardStep): string {
  if (step === 3) return 'bg-[#e8e8e8]';
  return 'bg-[#f2f2f2]';
}

interface BookingStepperProps {
  currentStep: BookingWizardStep;
}

const BookingStepper = ({ currentStep }: BookingStepperProps) => {
  return (
    <nav aria-label="Booking progress" className="grid grid-cols-3 border-b border-neutral-300">
      {STEPS.map(({ step, label }, index) => {
        const isActive = step === currentStep;
        return (
          <div
            key={step}
            className={`border-r border-[#e0e0e0] px-1 py-1.5 text-center text-[11px] font-bold leading-tight tracking-wide last:border-r-0 sm:px-1.5 sm:text-xs ${
              index === 0 ? 'rounded-tl-sm' : ''
            } ${
              isActive ? 'bg-[#1a1a1a] text-white' : `${inactiveTabBg(step)} text-neutral-900`
            }`}
            aria-current={isActive ? 'step' : undefined}
          >
            {label}
          </div>
        );
      })}
    </nav>
  );
};

export default BookingStepper;
