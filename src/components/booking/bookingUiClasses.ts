/** Mockup-style monochrome booking controls. */
export const bookingLabelClass = 'text-xs font-medium text-neutral-800';

export const bookingFieldBorder = 'border border-neutral-300 bg-white';

export const bookingInputClass = `w-full ${bookingFieldBorder} px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900`;

export const bookingSelectClass = `appearance-none ${bookingFieldBorder} rounded-sm px-2.5 py-1.5 pr-7 text-[11px] leading-tight text-neutral-900 shadow-sm focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900 sm:text-xs`;

export const bookingChipClass = (active: boolean) =>
  `px-2.5 py-1 text-xs font-medium transition-colors ${
    active ? 'bg-neutral-900 text-white' : 'bg-transparent text-neutral-700 hover:bg-neutral-200/60'
  }`;

export const bookingPrimaryBtnClass =
  'inline-flex min-w-[100px] items-center justify-center rounded-sm bg-neutral-900 px-6 py-2 text-[11px] font-semibold tracking-wide text-white shadow-sm transition-colors hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-1';

export const bookingCancelBtnClass =
  'inline-flex min-w-[100px] items-center justify-center rounded-sm border border-neutral-900 bg-white px-6 py-2 text-[11px] font-semibold tracking-wide text-neutral-900 shadow-sm transition-colors hover:bg-neutral-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-1';
