import type { APIRoute } from 'astro';
import nodemailer from 'nodemailer';

// ============================================
// SECURITY CONFIGURATION
// ============================================

// Rate limiting: max requests per window per IP
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour

// Max request body size (100KB)
const MAX_BODY_SIZE = 100 * 1024;

// Allowed origins for CORS
const ALLOWED_ORIGINS = [
  'https://luistorres.dev',
  'https://www.luistorres.dev',
  'http://localhost:4321',
  'http://localhost:3000',
];

// In-memory rate limit store (use Redis in production for multi-instance)
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

// Cleanup old entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [ip, data] of rateLimitStore.entries()) {
    if (data.resetAt < now) {
      rateLimitStore.delete(ip);
    }
  }
}, 15 * 60 * 1000); // Every 15 minutes

// ============================================
// HELPER FUNCTIONS
// ============================================

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'unknown';
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  const record = rateLimitStore.get(ip);

  if (!record || record.resetAt < now) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true };
  }

  if (record.count >= RATE_LIMIT_MAX) {
    return { allowed: false, retryAfter: Math.ceil((record.resetAt - now) / 1000) };
  }

  record.count++;
  return { allowed: true };
}

function validateOrigin(origin: string | null): boolean {
  if (!origin) return false;
  return ALLOWED_ORIGINS.some(allowed => origin.startsWith(allowed));
}

function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '') // Prevent HTML injection
    .replace(/[\r\n]+/g, ' ') // Prevent header injection
    .trim()
    .slice(0, 5000); // Max length
}

function sanitizeEmail(email: string): string {
  // Prevent email header injection
  return email.replace(/[\r\n]/g, '').trim().toLowerCase().slice(0, 254);
}

function sanitizeSubject(subject: string): string {
  // Prevent email subject injection
  return subject.replace(/[\r\n]/g, '').trim().slice(0, 200);
}

function escapeHtml(text: string): string {
  const htmlEscapes: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return text.replace(/[&<>"']/g, char => htmlEscapes[char] || char);
}

function validateEnv(): { valid: boolean; missing: string[] } {
  const required = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'CONTACT_EMAIL'];
  const missing = required.filter(key => !import.meta.env[key]);
  return { valid: missing.length === 0, missing };
}

// ============================================
// STARTUP VALIDATION
// ============================================

const envValidation = validateEnv();
if (!envValidation.valid) {
  console.error('[Contact API] Missing required environment variables:', envValidation.missing);
}

// ============================================
// API ROUTE
// ============================================

export const POST: APIRoute = async ({ request }) => {
  // Validate environment at runtime too
  if (!envValidation.valid) {
    return new Response(JSON.stringify({ error: 'Service temporarily unavailable' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Get client IP for rate limiting
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(clientIp);

  if (!rateLimit.allowed) {
    return new Response(JSON.stringify({
      error: 'Too many requests. Please try again later.',
      retryAfter: rateLimit.retryAfter,
    }), {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'Retry-After': String(rateLimit.retryAfter || 3600),
      },
    });
  }

  // CORS - validate origin
  const origin = request.headers.get('origin');
  const corsHeaders = {
    'Access-Control-Allow-Origin': validateOrigin(origin) ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  };

  // Handle preflight
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    // Check content length
    const contentLength = request.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > MAX_BODY_SIZE) {
      return new Response(JSON.stringify({ error: 'Request too large' }), {
        status: 413,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    const formData = await request.formData();

    // Honeypot field - if filled, it's a bot
    const honeypot = formData.get('website') as string;
    if (honeypot && honeypot.trim().length > 0) {
      // Silently succeed to not reveal honeypot
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    // Extract and sanitize fields
    const rawName = formData.get('name') as string;
    const rawEmail = formData.get('email') as string;
    const rawCompany = formData.get('company') as string;
    const rawMessage = formData.get('message') as string;

    // Sanitize inputs
    const name = sanitizeInput(rawName || '');
    const email = sanitizeEmail(rawEmail || '');
    const company = sanitizeInput(rawCompany || '');
    const message = sanitizeInput(rawMessage || '');

    // Server-side validation
    const errors: Record<string, string> = {};

    if (!name || name.length < 2) {
      errors.name = 'Name must be at least 2 characters';
    } else if (name.length > 100) {
      errors.name = 'Name is too long';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      errors.email = 'Valid email is required';
    }

    if (!message || message.length < 10) {
      errors.message = 'Message must be at least 10 characters';
    } else if (message.length > 5000) {
      errors.message = 'Message is too long';
    }

    if (company && company.length > 200) {
      errors.company = 'Company name is too long';
    }

    if (Object.keys(errors).length > 0) {
      return new Response(JSON.stringify({ error: 'Validation failed', details: errors }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    // Create transporter
    const transporter = nodemailer.createTransport({
      host: import.meta.env.SMTP_HOST,
      port: parseInt(import.meta.env.SMTP_PORT || '587'),
      secure: import.meta.env.SMTP_SECURE === 'true',
      auth: {
        user: import.meta.env.SMTP_USER,
        pass: import.meta.env.SMTP_PASS,
      },
      // Connection pool settings
      pool: true,
      maxConnections: 3,
      maxMessages: 100,
      // Timeout settings
      connectionTimeout: 10000,
      greetingTimeout: 5000,
      socketTimeout: 30000,
    });

    // Verify connection
    await transporter.verify();

    // Sanitize for email
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeCompany = escapeHtml(company);
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br>');

    const subject = sanitizeSubject(`Portfolio Contact — ${safeName}`);
    const fromEmail = import.meta.env.SMTP_FROM || import.meta.env.SMTP_USER;
    const toEmail = import.meta.env.CONTACT_EMAIL;

    const htmlBody = `
      <!DOCTYPE html>
      <html>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #f9fafb; border-radius: 8px; padding: 24px; border: 1px solid #e5e7eb;">
            <h2 style="margin: 0 0 16px; color: #111827; font-size: 20px;">New Contact Form Submission</h2>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; font-weight: 600; color: #374151; width: 100px;">Name:</td>
                <td style="padding: 8px 0; color: #1f2937;">${safeName}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: 600; color: #374151;">Email:</td>
                <td style="padding: 8px 0; color: #1f2937;"><a href="mailto:${safeEmail}" style="color: #2563eb; text-decoration: none;">${safeEmail}</a></td>
              </tr>
              ${safeCompany ? `
              <tr>
                <td style="padding: 8px 0; font-weight: 600; color: #374151;">Company:</td>
                <td style="padding: 8px 0; color: #1f2937;">${safeCompany}</td>
              </tr>
              ` : ''}
            </table>
            <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 8px; font-weight: 600; color: #374151;">Message:</p>
              <div style="background: #fff; padding: 16px; border-radius: 6px; border: 1px solid #e5e7eb; white-space: pre-wrap; word-wrap: break-word;">
                ${safeMessage}
              </div>
            </div>
          </div>
          <p style="margin-top: 16px; font-size: 12px; color: #9ca3af; text-align: center;">
            Sent from portfolio contact form at ${new Date().toISOString()}
          </p>
        </body>
      </html>
    `;

    const textBody = `
New Contact Form Submission

Name: ${name}
Email: ${email}
${company ? `Company: ${company}` : ''}

Message:
${message}

---
Sent from portfolio contact form at ${new Date().toISOString()}
    `.trim();

    await transporter.sendMail({
      from: fromEmail,
      to: toEmail,
      subject,
      html: htmlBody,
      text: textBody,
      replyTo: safeEmail,
      // Security headers
      headers: {
        'X-Priority': '3',
        'X-MSMail-Priority': 'Normal',
        'Importance': 'Normal',
      },
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });

  } catch (error) {
    console.error('[Contact API] Error:', error);

    // Don't leak internal errors
    const isRateLimit = error instanceof Error && error.message.includes('rate');
    const isAuth = error instanceof Error && (
      error.message.includes('auth') ||
      error.message.includes('credentials') ||
      error.message.includes('EAUTH') ||
      error.message.includes('EENVELOPE')
    );

    let status = 500;
    let message = 'Failed to send message. Please try again later.';

    if (isAuth) {
      status = 503;
      message = 'Email service temporarily unavailable';
    }

    return new Response(JSON.stringify({ error: message }), {
      status,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  }
};