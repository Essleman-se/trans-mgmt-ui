import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import type {
  BookingWizardFormState,
  BookingWizardStep,
  Step1FieldErrors,
  Step2FieldErrors,
  Step3FieldErrors,
} from '../../types/bookingWizard';
import { submitBookingFromWizard } from '../../services/bookingApi';
import {
  getBookingPaymentMode,
  getStripeCheckoutSuccessUrlTemplate,
  rememberBookingCheckoutOrigin,
  redirectToStripeCheckout,
  storeGuestBookingToken,
  storePendingCheckoutBookingId,
} from '../../utils/bookingPayment';
import { createInitialBookingWizardState } from './bookingWizardDefaults';
import BookingStepper from './BookingStepper';
import BookingSummaryPanel from './BookingSummaryPanel';
import Step1WhereWhen from './Step1WhereWhen';
import Step2SelectVehicle from './Step2SelectVehicle';
import Step3PaymentConfirm from './Step3PaymentConfirm';
import Step3PaymentResult from './Step3PaymentResult';
import { useBookingPaymentReturn } from './useBookingPaymentReturn';
import { hasStep1Errors, validateStep1 } from './validateStep1';
import { hasStep2Errors, validateStep2 } from './validateStep2';
import { hasStep3Errors, validateStep3 } from './validateStep3';
import { bookingCancelBtnClass, bookingPrimaryBtnClass } from './bookingUiClasses';
import type { Booking } from '../../types/booking';
import { isBookingPaid } from '../../utils/bookingPayment';
import { useCustomerMapOrigin } from './useCustomerMapOrigin';

const paymentMode = getBookingPaymentMode();

const BookingPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const paymentReturn = useBookingPaymentReturn();
  const customerOrigin = useCustomerMapOrigin();
  const mapProximity = customerOrigin.position
    ? {
        longitude: customerOrigin.position.longitude,
        latitude: customerOrigin.position.latitude,
      }
    : undefined;
  const [step, setStep] = useState<BookingWizardStep>(1);
  const [form, setForm] = useState<BookingWizardFormState>(() => createInitialBookingWizardState());
  const [step1Errors, setStep1Errors] = useState<Step1FieldErrors>({});
  const [step2Errors, setStep2Errors] = useState<Step2FieldErrors>({});
  const [step3Errors, setStep3Errors] = useState<Step3FieldErrors>({});
  const [step3ContactReady, setStep3ContactReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [completedBooking, setCompletedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (!paymentReturn.isReturnFlow) return;
    setStep(3);
    setStep3ContactReady(true);
  }, [paymentReturn.isReturnFlow]);

  useEffect(() => {
    if (!paymentReturn.booking || paymentReturn.loading) return;
    const sessionId = searchParams.get('session_id');
    if (!sessionId) return;
    const next = new URLSearchParams(searchParams);
    next.delete('session_id');
    const remaining = next.toString();
    navigate(remaining ? `/book?${remaining}` : '/book', { replace: true });
  }, [paymentReturn.booking, paymentReturn.loading, navigate, searchParams]);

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
      if ('pickupAirline' in patch || 'pickupKind' in patch) delete next.pickupAirline;
      if ('pickupFlightNumber' in patch || 'pickupKind' in patch) delete next.pickupFlightNumber;
      if ('dropoffLocation' in patch || 'dropoffKind' in patch) delete next.dropoffLocation;
      if ('dropoffAirline' in patch || 'dropoffKind' in patch) delete next.dropoffAirline;
      if ('dropoffFlightNumber' in patch || 'dropoffKind' in patch) delete next.dropoffFlightNumber;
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
    setStep3Errors((prev) => {
      if (Object.keys(prev).length === 0) return prev;
      const next = { ...prev };
      if ('guestFirstName' in patch) delete next.guestFirstName;
      if ('guestLastName' in patch) delete next.guestLastName;
      if ('guestEmail' in patch) delete next.guestEmail;
      if ('guestPhone' in patch) delete next.guestPhone;
      return next;
    });
    if (
      'guestFirstName' in patch ||
      'guestLastName' in patch ||
      'guestEmail' in patch ||
      'guestPhone' in patch
    ) {
      setStep3ContactReady(false);
    }
  }, []);

  const validateAllSteps = useCallback((): boolean => {
    const e1 = validateStep1(form);
    const e2 = validateStep2(form);
    const e3 = validateStep3(form);
    setStep1Errors(e1);
    setStep2Errors(e2);
    setStep3Errors(e3);
    return !hasStep1Errors(e1) && !hasStep2Errors(e2) && !hasStep3Errors(e3);
  }, [form]);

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
    else if (step === 3) {
      setStep3ContactReady(false);
      setStep3Errors({});
      setStep(2);
    }
  };

  const handleContinueToPayment = () => {
    if (!validateAllSteps()) {
      setStep3ContactReady(false);
      return;
    }
    setStep3Errors({});
    setStep3ContactReady(true);
  };

  const handleProceedToCheckout = () => {
    if (!validateAllSteps()) return;

    void (async () => {
      setSubmitting(true);
      setStep3Errors({});
      try {
        const booking = await submitBookingFromWizard(form);

        if (booking.guestAccessToken) {
          storeGuestBookingToken(booking.id, booking.guestAccessToken);
        }

        if (booking.checkoutUrl && paymentMode === 'checkout') {
          storePendingCheckoutBookingId(booking.id);
          rememberBookingCheckoutOrigin();
          if (import.meta.env.DEV) {
            console.info(
              '[booking] Backend Stripe success_url should be:',
              getStripeCheckoutSuccessUrlTemplate(),
            );
          }
          redirectToStripeCheckout(booking.checkoutUrl);
          return;
        }

        if (paymentMode === 'checkout' && !booking.checkoutUrl) {
          setStep3Errors({
            payment:
              'Booking was created but the server did not return checkoutUrl. Check backend Stripe Checkout setup.',
          });
          return;
        }

        setCompletedBooking(booking);
        setStep(3);
        setStep3ContactReady(true);
      } catch (err) {
        setStep3Errors({
          payment: err instanceof Error ? err.message : 'Could not create booking.',
        });
      } finally {
        setSubmitting(false);
      }
    })();
  };

  const confirmedBooking = paymentReturn.booking ?? completedBooking;
  const showPaymentResult =
    step === 3 &&
    (confirmedBooking != null ||
      (paymentReturn.isReturnFlow && (paymentReturn.loading || Boolean(paymentReturn.error))));

  const handleBookAnother = () => {
    setCompletedBooking(null);
    setForm(createInitialBookingWizardState());
    setStep(1);
    setStep3ContactReady(false);
    setStep1Errors({});
    setStep2Errors({});
    setStep3Errors({});
    navigate('/book', { replace: true });
  };

  const showStep3Continue = step === 3 && !step3ContactReady && !showPaymentResult;

  return (
    <div className="bg-[#f2f2f2] px-3 py-6 sm:px-4 lg:px-6 lg:py-8">
      <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[1fr_minmax(300px,42%)] lg:gap-5">
        <div className="overflow-visible rounded-sm bg-white shadow-sm">
          <BookingStepper currentStep={step} />
          {step === 1 && (
            <Step1WhereWhen
              form={form}
              errors={step1Errors}
              mapProximity={mapProximity}
              onChange={patchForm}
            />
          )}
          {step === 2 && (
            <Step2SelectVehicle form={form} errors={step2Errors} onChange={patchForm} />
          )}
          {step === 3 && showPaymentResult && (
            <Step3PaymentResult
              booking={confirmedBooking}
              guestAccessToken={paymentReturn.guestAccessToken}
              paid={
                paymentReturn.booking
                  ? paymentReturn.paid
                  : isBookingPaid(completedBooking?.paymentStatus)
              }
              backgroundPoll={paymentReturn.backgroundPoll}
              loading={paymentReturn.isReturnFlow && paymentReturn.loading && !confirmedBooking}
              error={paymentReturn.error}
            />
          )}
          {step === 3 && !showPaymentResult && (
            <Step3PaymentConfirm
              form={form}
              errors={step3Errors}
              contactValidated={step3ContactReady}
              submitting={submitting}
              onChange={patchForm}
              onProceedToCheckout={handleProceedToCheckout}
            />
          )}

          <div className="flex items-center justify-between border-t border-neutral-200 px-3 py-3 sm:px-4">
            {showPaymentResult && confirmedBooking ? (
              <>
                <Link to="/" className={bookingCancelBtnClass}>
                  Home
                </Link>
                <button type="button" onClick={handleBookAnother} className={bookingPrimaryBtnClass}>
                  Book another ride
                </button>
              </>
            ) : (
              <>
                {step === 1 ? (
                  <Link to="/" className={bookingCancelBtnClass}>
                    Cancel
                  </Link>
                ) : (
                  <button type="button" onClick={handleBack} className={bookingCancelBtnClass}>
                    Back
                  </button>
                )}
                {step < 3 ? (
                  <button type="button" onClick={handleNext} className={bookingPrimaryBtnClass}>
                    Continue
                  </button>
                ) : showStep3Continue ? (
                  <button
                    type="button"
                    onClick={handleContinueToPayment}
                    className={bookingPrimaryBtnClass}
                  >
                    Continue to payment
                  </button>
                ) : null}
              </>
            )}
          </div>
        </div>

        <BookingSummaryPanel form={form} showTripSummary={step !== 1} />
      </div>
    </div>
  );
};

export default BookingPage;
