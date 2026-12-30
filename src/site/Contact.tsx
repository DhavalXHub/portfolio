import { useRef, useState, type FormEvent } from 'react';
import { sanitizeEndpointUrl } from '../utils/url';
import { buildMailtoHref, validateContactForm, type ContactFormValues, type ContactValidationErrors } from '../utils/validation';
import { trackEvent } from '../services/analytics';
import { Stretch } from './Stretch';
import { ME } from './work';

const REASONS = ['A job', 'An internship', 'A project', 'Just hello'];
const endpoint = sanitizeEndpointUrl(import.meta.env.VITE_CONTACT_FORM_ENDPOINT);
const EMPTY: ContactFormValues = { name: '', email: '', subject: 'An internship', message: '', companyWebsite: '' };

export function Contact() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);
  const opened = useRef(Date.now());
  const set = (key: keyof ContactFormValues, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined, form: undefined }));
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const found = validateContactForm(values, opened.current, 1500);
    setErrors(found);
    setStatus('');
    if (Object.keys(found).length) {
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    if (!endpoint) {
      window.location.href = buildMailtoHref(ME.email, values);
      setStatus(`Your email app should open with the message ready. If it doesn’t, write to ${ME.email}.`);
      trackEvent('contact_interaction', { action: 'mailto_open' });
      return;
    }
    setSending(true);
    try {
      const { companyWebsite: _trap, ...body } = values;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) throw new Error(String(res.status));
      setValues(EMPTY);
      opened.current = Date.now();
      setStatus('Sent. Thank you, I’ll reply by email.');
      trackEvent('contact_interaction', { action: 'form_submit' });
    } catch {
      setStatus(`That didn’t send. Please try again, or write to ${ME.email}.`);
    } finally {
      setSending(false);
    }
  };

  const field = (key: 'name' | 'email' | 'message', label: string, auto: string) => {
    const shared = {
      id: `c-${key}`,
      value: values[key],
      'aria-invalid': Boolean(errors[key]),
      'aria-describedby': errors[key] ? `c-${key}-error` : undefined,
    };
    return (
      <div className="field">
        <label htmlFor={`c-${key}`}>{label}</label>
        {key === 'message' ? (
          <textarea {...shared} rows={5} onChange={(e) => set(key, e.target.value)} />
        ) : (
          <input {...shared} type={key === 'email' ? 'email' : 'text'} autoComplete={auto} onChange={(e) => set(key, e.target.value)} />
        )}
        {errors[key] ? (
          <p id={`c-${key}-error`} className="field-error">
            {errors[key]}
          </p>
        ) : null}
      </div>
    );
  };

  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="wrap contact-grid">
        <div>
          <Stretch as="h2" id="contact-title" text="Say hello." />
          <p className="lead">I’m looking for an internship now and a job after I graduate in 2027, in AI or full-stack development.</p>
          <p className="contact-mail">
            <a href={`mailto:${ME.email}`}>{ME.email}</a>
          </p>
        </div>
        <form onSubmit={submit} noValidate data-built="React form with checks and a hidden spam trap">
          <fieldset className="chips">
            <legend>What’s it about?</legend>
            {REASONS.map((r) => (
              <label key={r}>
                <input type="radio" name="reason" checked={values.subject === r} onChange={() => set('subject', r)} />
                <span>{r}</span>
              </label>
            ))}
          </fieldset>
          {field('name', 'Your name', 'name')}
          {field('email', 'Your email', 'email')}
          {field('message', 'Message', 'off')}
          <div className="trap" aria-hidden="true">
            <label>
              Company website
              <input tabIndex={-1} autoComplete="off" value={values.companyWebsite} onChange={(e) => set('companyWebsite', e.target.value)} />
            </label>
          </div>
          {errors.form ? <p className="field-error">{errors.form}</p> : null}
          <button type="submit" className="button" disabled={sending}>
            {sending ? 'Sending…' : endpoint ? 'Send message' : 'Write the email'}
          </button>
          <p role="status">{status}</p>
        </form>
      </div>
    </section>
  );
}
