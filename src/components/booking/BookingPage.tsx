import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import type {
  BookingWizardFormState,
  BookingWizardStep,
  Step1FieldErrors,
  Step2FieldErrors,
} from '../../types/bookingWizard';
import { createInitialBookingWizardState } from './bookingWizardDefaults';
import BookingStepper from './BookingStepper';
import BookingSummaryPanel from './BookingSummaryPanel';
import Step1WhereWhen from './Step1WhereWhen';
import Step2SelectVehicle from './Step2SelectVehicle';
import { hasStep1Errors, validateStep1 } from './validateStep1';
import { hasStep2Errors, validateStep2 } from './validateStep2';
import { bookingCancelBtnClass, bookingPrimaryBtnClass } from './bookingUiClasses';

function StepPlaceholder({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="px-4 py-12 text-center sm:px-6">
      <h2 className="text-sm font-bold uppercase tracking-wide text-neutral-900">{title}</h2>
      <p className="mt-3 text-sm text-neutral-600">{detail}</p>
    </div>
  );
}

const BookingPage = () => {
  const [step, setStep] = useState<BookingWizardStep>(1);
  const [form, setForm] = useState<BookingWizardFormState>(() => createInitialBookingWizardState());
  const [step1Errors, setStep1Errors] = useState<Step1FieldErrors>({});
  const [step2Errors, setStep2Errors] = useState<Step2FieldErrors>({});

  const patchForm = useCallback((patch: Partial<BookingWizardFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
    setStep1Errors((prev) => {
      if (Object.keys(prev).length === 0) return prev;
      const next = { ...prev };
      if ('pickupDate' in patch || 'rideNow' in patch) delete next.pickupDate;
      if ('pickupTime' in patch || 'rideNow' in patch) delete next.pickupTime;
      if ('tripDurationHours' in patch || 'tripDurationMins' in patch || 'hourly' in patch) {
        delete next.tripDuration;
      }
      if ('pickupLocation' in patch || 'pickupKind' in patch) delete next.pickupLocation;
      if ('dropoffLocation' in patch || 'dropoffKind' in patch || 'hourly' in patch) {
        delete next.dropoffLocation;
      }
      if ('passengerCount' in patch) delete next.passengerCount;
      if ('stops' in patch) delete next.stopLocations;
      return next;
    });
    setStep2Errors((prev) => {
      if (Object.keys(prev).length === 0) return prev;
      if ('vehicleType' in patch || 'vehicleTypeLabel' in patch) {
        const next = { ...prev };
        delete next.vehicleType;
        return next;
      }
      return prev;
    });
  }, []);

  const handleNext = () => {
    if (step === 1) {
      const errors = validateStep1(form);
      setStep1Errors(errors);
      if (hasStep1Errors(errors)) return;
      setStep(2);
      return;
    }
    if (step === 2) {
      const errors = validateStep2(form);
      setStep2Errors(errors);
      if (hasStep2Errors(errors)) return;
      setStep(3);
    }
  };

  const handleBack = () => {
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
  };

  return (
    <div className="bg-[#f2f2f2] px-3 py-6 sm:px-4 lg:px-6 lg:py-8">
      <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[1fr_minmax(300px,42%)] lg:gap-5">
        <div className="overflow-hidden rounded-sm bg-white shadow-sm">
          <BookingStepper currentStep={step} />
          {step === 1 && (
            <Step1WhereWhen form={form} errors={step1Errors} onChange={patchForm} />
          )}
          {step === 2 && (
            <Step2SelectVehicle form={form} errors={step2Errors} onChange={patchForm} />
          )}
          {step === 3 && (
            <StepPlaceholder
              title="Payment & confirm"
              detail="Passenger details, payment UI, and booking submit will be added in step B4."
            />
          )}

          <div className="flex items-center justify-between border-t border-neutral-200 px-3 py-3 sm:px-4">
            {step === 1 ? (
              <Link to="/" className={bookingCancelBtnClass}>
                Cancel
              </Link>
            ) : (
              <button type="button" onClick={handleBack} className={bookingCancelBtnClass}>
                Back
              </button>
            )}
            {step < 3 && (
              <button type="button" onClick={handleNext} className={bookingPrimaryBtnClass}>
                Continue
              </button>
            )}
          </div>
        </div>

        <BookingSummaryPanel form={form} showTripSummary={step !== 1} />
      </div>
    </div>
  );
};

export default BookingPage;
