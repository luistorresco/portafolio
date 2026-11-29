import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';

const CONTACT_EMAIL = 'l.torres@devops.com';

interface ValidationErrors {
  name?: string;
  email?: string;
  company?: string;
  message?: string;
}

const DICT = {
  es: {
    badge: 'CONTACTO',
    heading: 'Hablemos de Arquitectura',
    subtext: '¿Quieres escalar tu infraestructura o necesitas automatizar procesos complejos? Completa el formulario.',
    form: {
      nameLabel: 'Nombre Completo *',
      emailLabel: 'Correo Electrónico *',
      companyLabel: 'Empresa / Organización',
      messageLabel: 'Mensaje *',
      submit: 'ENVIAR CONSULTA'
    },
    validation: {
      nameRequired: 'El nombre es obligatorio',
      nameMinLength: 'El nombre debe tener al menos 2 caracteres',
      emailRequired: 'El correo electrónico es obligatorio',
      emailInvalid: 'El formato del correo es inválido',
      messageRequired: 'El mensaje es obligatorio',
      messageMinLength: 'El mensaje debe tener al menos 10 caracteres'
    },
    toast: {
      success: 'Se abrió tu cliente de correo con el mensaje listo para enviar.',
      close: 'Cerrar notificación'
    }
  },
  en: {
    badge: 'CONTACT',
    heading: 'Let\'s Talk Architecture',
    subtext: 'Want to scale your infrastructure or automate complex processes? Fill out the form.',
    form: {
      nameLabel: 'Full Name *',
      emailLabel: 'Email *',
      companyLabel: 'Company / Organization',
      messageLabel: 'Message *',
      submit: 'SEND INQUIRY'
    },
    validation: {
      nameRequired: 'Name is required',
      nameMinLength: 'Name must be at least 2 characters',
      emailRequired: 'Email is required',
      emailInvalid: 'Invalid email format',
      messageRequired: 'Message is required',
      messageMinLength: 'Message must be at least 10 characters'
    },
    toast: {
      success: 'Your email client opened with the message ready to send.',
      close: 'Close notification'
    }
  },
};

export default function ContactForm() {
  const [lang, setLang] = useState<'es' | 'en'>(() => (typeof window !== 'undefined' && localStorage.getItem('lang') === 'en') ? 'en' : 'es');
  useEffect(() => {
    const handler = (e: any) => setLang(e.detail === 'en' ? 'en' : 'es');
    window.addEventListener('langchange', handler);
    return () => window.removeEventListener('langchange', handler);
  }, []);
  const t = DICT[lang];

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    message: ''
  });

  const [errors, setErrors] = useState<ValidationErrors>({});

  // Toast Alert Notification state
  const [toast, setToast] = useState<{
    show: boolean;
    type: 'success' | 'error';
    message: string;
  }>({
    show: false,
    type: 'success',
    message: ''
  });

  const validate = (): boolean => {
    const tempErrors: ValidationErrors = {};
    let isValid = true;

    if (!formData.name.trim()) {
      tempErrors.name = t.validation.nameRequired;
      isValid = false;
    } else if (formData.name.length < 2) {
      tempErrors.name = t.validation.nameMinLength;
      isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      tempErrors.email = t.validation.emailRequired;
      isValid = false;
    } else if (!emailRegex.test(formData.email)) {
      tempErrors.email = t.validation.emailInvalid;
      isValid = false;
    }

    if (!formData.message.trim()) {
      tempErrors.message = t.validation.messageRequired;
      isValid = false;
    } else if (formData.message.length < 10) {
      tempErrors.message = t.validation.messageMinLength;
      isValid = false;
    }

    setErrors(tempErrors);
    return isValid;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for field when editing
    if (errors[name as keyof ValidationErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // The site is fully static: compose the message and hand it to the
    // visitor's mail client instead of posting to a backend.
    const subject = `Contacto desde el portafolio — ${formData.name}`;
    const body = [
      `Nombre: ${formData.name}`,
      `Correo: ${formData.email}`,
      formData.company.trim() ? `Empresa: ${formData.company}` : null,
      '',
      formData.message,
    ]
      .filter((line): line is string => line !== null)
      .join('\n');

    const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;

    setToast({
      show: true,
      type: 'success',
      message: t.toast.success,
    });

    // Confetti burst
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.8 }
    });

    // Clear Form
    setFormData({
      name: '',
      email: '',
      company: '',
      message: ''
    });

    // Auto close toast after 6 seconds
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 6000);
  };

  return (
    <section id="contact" className="py-section-gap bg-background relative overflow-hidden">
      {/* Glow background */}
      <div className="absolute top-[30%] left-[50%] -translate-x-[50%] w-[500px] h-[300px] bg-primary/5 rounded-full filter blur-[120px] pointer-events-none" aria-hidden="true"></div>

      <div className="max-w-3xl mx-auto px-gutter relative z-10">
        <div className="glass-card rounded-xl p-8 sm:p-12 border border-border">

          <div className="text-center mb-10">
            <span className="font-mono text-secondary text-xs tracking-widest uppercase mb-2 block">{t.badge}</span>
            <h2 className="text-3xl font-bold text-text-primary tracking-tight">{t.heading}</h2>
            <p className="text-sm text-text-secondary mt-2 max-w-md mx-auto">
              {t.subtext}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6" noValidate>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

              {/* Name Input */}
              <div className="space-y-1.5">
                <label htmlFor="contact-name" className="text-xs font-mono font-bold text-text-secondary uppercase tracking-wider">{t.form.nameLabel}</label>
                <input
                  type="text"
                  id="contact-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full px-4 py-2.5 bg-background border rounded-lg text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-focus ${errors.name ? 'border-error focus:border-error' : 'border-border focus:border-focus'}`}
                  aria-required="true"
                  aria-invalid={errors.name ? 'true' : 'false'}
                  aria-describedby={errors.name ? 'name-error' : undefined}
                />
                {errors.name && (
                  <p id="name-error" className="text-xs text-error font-mono">{errors.name}</p>
                )}
              </div>

              {/* Email Input */}
              <div className="space-y-1.5">
                <label htmlFor="contact-email" className="text-xs font-mono font-bold text-text-secondary uppercase tracking-wider">{t.form.emailLabel}</label>
                <input
                  type="email"
                  id="contact-email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full px-4 py-2.5 bg-background border rounded-lg text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-focus ${errors.email ? 'border-error focus:border-error' : 'border-border focus:border-focus'}`}
                  aria-required="true"
                  aria-invalid={errors.email ? 'true' : 'false'}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                />
                {errors.email && (
                  <p id="email-error" className="text-xs text-error font-mono">{errors.email}</p>
                )}
              </div>

            </div>

            {/* Company (Optional) */}
            <div className="space-y-1.5">
              <label htmlFor="contact-company" className="text-xs font-mono font-bold text-text-secondary uppercase tracking-wider">{t.form.companyLabel}</label>
              <input
                type="text"
                id="contact-company"
                name="company"
                value={formData.company}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-focus focus:ring-1 focus:ring-focus"
              />
            </div>

            {/* Message input */}
            <div className="space-y-1.5">
              <label htmlFor="contact-message" className="text-xs font-mono font-bold text-text-secondary uppercase tracking-wider">{t.form.messageLabel}</label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                value={formData.message}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 bg-background border rounded-lg text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-focus ${errors.message ? 'border-error focus:border-error' : 'border-border focus:border-focus'}`}
                aria-required="true"
                aria-invalid={errors.message ? 'true' : 'false'}
                aria-describedby={errors.message ? 'message-error' : undefined}
              ></textarea>
              {errors.message && (
                <p id="message-error" className="text-xs text-error font-mono">{errors.message}</p>
              )}
            </div>

            {/* Submit button */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-4 bg-primary text-text-inverse font-bold rounded-lg hover:scale-[1.01] hover:bg-primary-hover active:scale-[0.99] transition-all flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-secondary"
              >
                {t.form.submit}
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="22" x2="11" y1="2" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
              </button>
            </div>

          </form>
        </div>
      </div>

      {/* Accessible live announcements for status updates */}
      <div className="sr-only" aria-live="polite">
        {toast.show ? `Notificación: ${toast.message}` : ''}
      </div>

      {/* Toast Alert Notification Banners */}
      {toast.show && (
        <div className="fixed bottom-6 right-6 z-50 animate-slideIn">
          <div className={`flex items-center gap-3 px-5 py-4 rounded-lg shadow-2xl border text-sm font-semibold max-w-sm ${toast.type === 'success' ? 'bg-surface border-success text-success' : 'bg-surface border-error text-error'}`}>
            {toast.type === 'success' ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
            )}
            <div>{toast.message}</div>

            <button
              onClick={() => setToast((prev) => ({ ...prev, show: false }))}
              className="text-text-secondary hover:text-text-primary ml-auto focus:outline-none"
              aria-label={t.toast.close}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}