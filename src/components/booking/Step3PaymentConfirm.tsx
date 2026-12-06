import { CreditCard, ExternalLink, Loader2 } from 'lucide-react';
import { useEffect } from 'react';
import type { BookingWizardFormState, Step3FieldErrors } from '../../types/bookingWizard';
import { getStripeCheckoutSuccessUrlTemplate } from '../../utils/bookingPayment';
import { normalizeEmail } from '../../utils/email';
import { bookingInputClass, bookingLabelClass, bookingPrimaryBtnClass } from './bookingUiClasses';

function isSignedIn(): boolean {
  return Boolean(localStorage.getItem('token'));
}

interface Step3PaymentConfirmProps {
  form: BookingWizardFormState;
  errors: Step3FieldErrors;
  contactValidated: boolean;
  submitting: boolean;
  onChange: (patch: Partial<BookingWizardFormState>) => void;
  onProceedToCheckout: () => void;
}

function ContactField({
  id,
  label,
  required,
  type = 'text',
  autoComplete,
  value,
  error,
  onChange,
}: {
  id: string;
  label: string;
  required?: boolean;
  type?: string;
  autoComplete?: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className={`${bookingLabelClass} mb-1 block`}>
        {required && <span className="text-red-600">*</span>}
        {label}
      </label>
      <input
        id={id}
        type={type}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${bookingInputClass} text-[11px] sm:text-xs ${error ? 'border-red-500' : ''}`}
      />
      {error && (
        <p className="mt-0.5 text-[10px] text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const Step3PaymentConfirm = ({
  form,
  errors,
  contactValidated,
  submitting,
  onChange,
  onProceedToCheckout,
}: Step3PaymentConfirmProps) => {
  useEffect(() => {
    if (form.guestEmail.trim()) return;
    const stored = localStorage.getItem('userEmail');
    if (stored) {
      onChange({ guestEmail: normalizeEmail(stored) });
    }
  }, [form.guestEmail, onChange]);

  const signedIn = isSignedIn();

  return (
    <div className="space-y-5 p-3 sm:p-4">
      <section aria-labelledby="contact-heading">
        <h2
          id="contact-heading"
          className="text-[11px] font-bold uppercase tracking-wide text-neutral-900 sm:text-xs"
        >
          Contact details
        </h2>
        <p className="mt-1 text-[11px] text-neutral-600 sm:text-xs">
          {signedIn
            ? 'Confirm how we can reach you about this ride.'
            : 'Required for booking confirmation and ride updates.'}
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <ContactField
            id="guest-first-name"
            label="First name"
            required
            autoComplete="given-name"
            value={form.guestFirstName}
            error={errors.guestFirstName}
            onChange={(guestFirstName) => onChange({ guestFirstName })}
          />
          <ContactField
            id="guest-last-name"
            label="Last name"
            required
            autoComplete="family-name"
            value={form.guestLastName}
            error={errors.guestLastName}
            onChange={(guestLastName) => onChange({ guestLastName })}
          />
          <ContactField
            id="guest-email"
            label="Email"
            required
            type="email"
            autoComplete="email"
            value={form.guestEmail}
            error={errors.guestEmail}
            onChange={(guestEmail) => onChange({ guestEmail })}
          />
          <ContactField
            id="guest-phone"
            label="Phone"
            required
            type="tel"
            autoComplete="tel"
            value={form.guestPhone}
            error={errors.guestPhone}
            onChange={(guestPhone) => onChange({ guestPhone })}
          />
        </div>
      </section>

      <section
        aria-labelledby="payment-heading"
        className={`rounded-sm border p-3 ${
          contactValidated ? 'border-neutral-300 bg-white' : 'border-neutral-200 bg-neutral-50'
        }`}
      >
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-neutral-700" strokeWidth={1.5} aria-hidden />
          <h2
            id="payment-heading"
            className="text-[11px] font-bold uppercase tracking-wide text-neutral-900 sm:text-xs"
          >
            Payment
          </h2>
        </div>

        {!contactValidated && (
          <p className="mt-2 text-[11px] text-neutral-500 sm:text-xs">
            Complete contact details, then use Continue to payment below.
          </p>
        )}

        {contactValidated && (
          <div className="mt-3 space-y-3">
            <p className="text-[11px] leading-relaxed text-neutral-600 sm:text-xs">
              You will pay on <strong>Stripe Checkout</strong>, then return to this{' '}
              <strong>Payment &amp; Confirm</strong> step (not <code className="text-[10px]">localhost:8080/api/…</code>
              ). We load your result via{' '}
              <code className="text-[10px]">GET /api/payments/session?session_id=…</code> and show
              confirmation on this tab. Backend success_url:{' '}
              <code className="block break-all text-[10px]">{getStripeCheckoutSuccessUrlTemplate()}</code>
            </p>
            <button
              type="button"
              disabled={submitting}
              className={`${bookingPrimaryBtnClass} inline-flex items-center gap-2`}
              onClick={onProceedToCheckout}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                  Creating booking…
                </>
              ) : (
                <>
                  Proceed to Stripe Checkout
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </>
              )}
            </button>
          </div>
        )}

        {errors.payment && (
          <p className="mt-2 text-[10px] text-red-600" role="alert">
            {errors.payment}
          </p>
        )}
      </section>
    </div>
  );
};

export default Step3PaymentConfirm;
