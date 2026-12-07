import { z } from 'zod';

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name.')
    .max(100, 'Name is too long.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(254, 'Email is too long.'),
  message: z
    .string()
    .trim()
    .min(10, 'Message should be at least 10 characters.')
    .max(5000, 'Message is too long (max 5000 characters).'),
  /** Honeypot — must stay empty. Real users never see this field. */
  company: z.string().optional(),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
