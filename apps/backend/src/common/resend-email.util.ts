import { Logger } from '@nestjs/common';

const logger = new Logger('ResendEmail');

export interface SendResendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
}

/**
 * Sends a transactional email via Resend REST API when RESEND_API_KEY is configured.
 * Never throws so caller flows remain resilient if external email delivery is sandboxed.
 */
export async function sendResendEmail(opts: SendResendEmailOptions): Promise<{ sent: boolean; id?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { sent: false };
  }

  const from = process.env.RESEND_FROM_EMAIL || process.env.EMAIL_FROM || 'Kaventra <onboarding@resend.dev>';
  const replyTo = opts.replyTo || process.env.RESEND_REPLY_TO || process.env.EMAIL_REPLY_TO;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(opts.to) ? opts.to : [opts.to],
        subject: opts.subject,
        html: opts.html,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      logger.warn(`Resend API returned ${res.status}: ${JSON.stringify(data)}`);
      return { sent: false };
    }

    return { sent: true, id: data?.id };
  } catch (err) {
    logger.warn(`Failed to send Resend email: ${err instanceof Error ? err.message : String(err)}`);
    return { sent: false };
  }
}
