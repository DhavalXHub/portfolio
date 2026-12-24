export interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
  /** Hidden anti-spam honeypot field — expected to stay empty for human submissions. */
  companyWebsite: string;
}

export type ContactFieldName = 'name' | 'email' | 'subject' | 'message';

export type ContactValidationErrors = Partial<Record<ContactFieldName | 'form', string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContactForm(
  values: ContactFormValues,
  mountedAtMs: number,
  minSubmitDelayMs: number
): ContactValidationErrors {
  const errors: ContactValidationErrors = {};

  if (values.companyWebsite.trim().length > 0) {
    errors.form = 'Submission rejected by automated spam check.';
    return errors;
  }

  if (Date.now() - mountedAtMs < minSubmitDelayMs) {
    errors.form = 'Please wait a moment before submitting the form.';
    return errors;
  }

  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  } else if (name.length > 100) {
    errors.name = 'Name must be 100 characters or fewer.';
  }

  if (email.length === 0) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (subject.length < 3) {
    errors.subject = 'Please provide a brief subject (at least 3 characters).';
  } else if (subject.length > 160) {
    errors.subject = 'Subject must be 160 characters or fewer.';
  }

  if (message.length < 10) {
    errors.message = 'Please enter a message of at least 10 characters.';
  } else if (message.length > 3000) {
    errors.message = 'Message must be 3,000 characters or fewer.';
  }

  return errors;
}

export function buildMailtoHref(recipientEmail: string, values: ContactFormValues): string {
  const subject = encodeURIComponent(values.subject.trim());
  const bodyLines = [
    `From: ${values.name.trim()} (${values.email.trim()})`,
    '',
    values.message.trim(),
  ];
  const body = encodeURIComponent(bodyLines.join('\n'));
  return `mailto:${recipientEmail}?subject=${subject}&body=${body}`;
}

export function formatInquiryClipboardText(values: ContactFormValues): string {
  return [
    `Name: ${values.name.trim()}`,
    `Email: ${values.email.trim()}`,
    `Subject: ${values.subject.trim()}`,
    '',
    values.message.trim(),
  ].join('\n');
}
