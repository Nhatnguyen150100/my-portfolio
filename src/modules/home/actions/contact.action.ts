'use server';

import { renderContactEmail } from '@/modules/home/emails/contact-email';
import { contactSchema } from '@/modules/home/schemas/contact.schema';
import { headers } from 'next/headers';
import { Resend } from 'resend';

export type ContactResult = { ok: true } | { ok: false; error: string };

// Where messages are delivered, and the verified sender address.
// Override via env in production; defaults keep local dev working.
const TO_EMAIL = process.env.CONTACT_TO_EMAIL ?? 'nhatnguyen150100@gmail.com';
const FROM_EMAIL =
  process.env.CONTACT_FROM_EMAIL ?? 'Portfolio Contact <onboarding@resend.dev>';

// Best-effort per-IP rate limit. It lives in memory, so on serverless it only
// holds per warm instance — enough to stop a naive script from burning the
// Resend quota. Swap for Upstash/Redis if abuse becomes a real problem.
const RATE_LIMIT = { max: 5, windowMs: 10 * 60 * 1000 };
const hits = new Map<string, number[]>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter(
    (t) => now - t < RATE_LIMIT.windowMs,
  );
  if (recent.length >= RATE_LIMIT.max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  // Keep the map from growing without bound.
  if (hits.size > 1000) {
    for (const [k, times] of hits) {
      if (times.every((t) => now - t >= RATE_LIMIT.windowMs)) hits.delete(k);
    }
  }
  return false;
}

async function clientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    h.get('x-real-ip') ||
    'unknown'
  );
}

/**
 * Handles a contact-form submission: validates input server-side, drops
 * obvious bot spam via a honeypot, and emails the message through Resend.
 *
 * Treated as an untrusted public endpoint — never trust the client payload.
 */
export async function sendContactMessage(
  input: unknown,
): Promise<ContactResult> {
  // Honeypot: real users never see or fill the `company` field. If it's set,
  // silently pretend success so bots don't learn they were filtered.
  if (
    input !== null &&
    typeof input === 'object' &&
    'company' in input &&
    typeof (input as { company?: unknown }).company === 'string' &&
    (input as { company: string }).company.trim() !== ''
  ) {
    return { ok: true };
  }

  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: 'Please check the form and try again.' };
  }

  if (isRateLimited(await clientIp())) {
    return {
      ok: false,
      error: 'Too many messages — please wait a few minutes and try again.',
    };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('RESEND_API_KEY is not set — cannot send contact email.');
    return { ok: false, error: 'Email service is not configured yet.' };
  }

  const { name, email, message } = parsed.data;
  const resend = new Resend(apiKey);
  const { html, text } = renderContactEmail({ name, email, message });

  try {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: TO_EMAIL,
      replyTo: email,
      subject: `New portfolio message from ${name}`,
      html,
      text,
    });

    if (error) {
      console.error('Resend returned an error:', error);
      return {
        ok: false,
        error: 'Could not send your message. Please try again.',
      };
    }

    return { ok: true };
  } catch (err) {
    console.error('Contact action failed:', err);
    return {
      ok: false,
      error: 'Something went wrong. Please try again later.',
    };
  }
}
