export interface ContactFormData {
  name: string;
  email: string;
  message: string;
  topic?: string;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function contactError(body: unknown): string | null {
  const { name, email, message } = (body ?? {}) as Record<string, unknown>;
  if ([name, email, message].some((field) => typeof field !== 'string' || !field.trim())) {
    return 'Missing required fields';
  }
  return emailPattern.test(email as string) ? null : 'Invalid email format';
}

const entities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => entities[c]);

export function buildContactEmail({ name, email, message, topic }: ContactFormData) {
  const subject =
    typeof topic === 'string' && topic
      ? `${topic}, from ${name}`
      : `New Contact from ${name}`;

  return {
    subject: subject.replace(/[\r\n]+/g, ' '),
    html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <h3>Message:</h3>
        <p>${escapeHtml(message).replace(/\r?\n/g, '<br>')}</p>
      `,
  };
}
