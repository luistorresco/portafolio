import React, { useState } from 'react';
import confetti from 'canvas-confetti';

interface ValidationErrors {
  name?: string;
  email?: string;
  company?: string;
  message?: string;
}

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    message: ''
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  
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
      tempErrors.name = 'El nombre es obligatorio';
      isValid = false;
    } else if (formData.name.length < 2) {
      tempErrors.name = 'El nombre debe tener al menos 2 caracteres';
      isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      tempErrors.email = 'El correo electrónico es obligatorio';
      isValid = false;
    } else if (!emailRegex.test(formData.email)) {
      tempErrors.email = 'El formato del correo es inválido';
      isValid = false;
    }

    if (!formData.message.trim()) {
      tempErrors.message = 'El mensaje es obligatorio';
      isValid = false;
    } else if (formData.message.length < 10) {
      tempErrors.message = 'El mensaje debe tener al menos 10 caracteres';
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    
    // Determine API origin dynamically
    const origin = typeof window !== 'undefined' && window.location.hostname === 'localhost' 
      ? 'http://localhost:3001' 
      : '';

    try {
      const response = await fetch(`${origin}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.errors) {
          const apiErrors: ValidationErrors = {};
          result.errors.forEach((err: { field: string; message: string }) => {
            apiErrors[err.field as keyof ValidationErrors] = err.message;
          });
          setErrors(apiErrors);
          throw new Error('Datos de formulario inválidos');
        }
        throw new Error(result.message || 'Error al enviar el formulario');
      }

      // Success
      setToast({
        show: true,
        type: 'success',
        message: result.message || '¡Mensaje enviado con éxito!'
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

    } catch (err: any) {
      setToast({
        show: true,
        type: 'error',
        message: err.message || 'Error de red. Por favor, intente de nuevo.'
      });
    } finally {
      setSubmitting(false);
      // Auto close toast after 5 seconds
      setTimeout(() => {
        setToast((prev) => ({ ...prev, show: false }));
      }, 5000);
    }
  };

  return (
    <section id="contact" className="py-section-gap bg-background relative overflow-hidden">
      {/* Glow background */}
      <div className="absolute top-[30%] left-[50%] -translate-x-[50%] w-[500px] h-[300px] bg-accentBlue/5 rounded-full filter blur-[120px] pointer-events-none" aria-hidden="true"></div>

      <div className="max-w-3xl mx-auto px-gutter relative z-10">
        <div className="glass-card rounded-xl p-8 sm:p-12 border border-border">
          
          <div className="text-center mb-10">
            <span className="font-mono text-accentCyan text-xs tracking-widest uppercase mb-2 block">CONTACTO</span>
            <h2 className="text-3xl font-bold text-white tracking-tight">Hablemos de Arquitectura</h2>
            <p className="text-sm text-textSub mt-2 max-w-md mx-auto">
              ¿Quieres escalar tu infraestructura o necesitas automatizar procesos complejos? Completa el formulario.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Name Input */}
              <div className="space-y-1.5">
                <label htmlFor="contact-name" className="text-xs font-mono font-bold text-textSub uppercase tracking-wider">Nombre Completo <span className="text-error">*</span></label>
                <input
                  type="text"
                  id="contact-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full px-4 py-2.5 bg-background border rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-accentBlue ${errors.name ? 'border-error focus:border-error' : 'border-border focus:border-accentBlue'}`}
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
                <label htmlFor="contact-email" className="text-xs font-mono font-bold text-textSub uppercase tracking-wider">Correo Electrónico <span className="text-error">*</span></label>
                <input
                  type="email"
                  id="contact-email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full px-4 py-2.5 bg-background border rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-accentBlue ${errors.email ? 'border-error focus:border-error' : 'border-border focus:border-accentBlue'}`}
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
              <label htmlFor="contact-company" className="text-xs font-mono font-bold text-textSub uppercase tracking-wider">Empresa / Organización</label>
              <input
                type="text"
                id="contact-company"
                name="company"
                value={formData.company}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-sm text-white focus:outline-none focus:border-accentBlue focus:ring-1 focus:ring-accentBlue"
              />
            </div>

            {/* Message input */}
            <div className="space-y-1.5">
              <label htmlFor="contact-message" className="text-xs font-mono font-bold text-textSub uppercase tracking-wider">Mensaje <span className="text-error">*</span></label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                value={formData.message}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 bg-background border rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-accentBlue ${errors.message ? 'border-error focus:border-error' : 'border-border focus:border-accentBlue'}`}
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
                disabled={submitting}
                className="w-full py-4 bg-accentBlue text-white font-bold rounded-lg hover:scale-[1.01] hover:bg-accentBlue/90 active:scale-[0.99] transition-all disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-accentCyan"
              >
                {submitting ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    ENVIANDO MENSAJE...
                  </>
                ) : (
                  <>
                    ENVIAR CONSULTA
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="22" x2="11" y1="2" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                  </>
                )}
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
              className="text-textSub hover:text-white ml-auto focus:outline-none"
              aria-label="Cerrar notificación"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
