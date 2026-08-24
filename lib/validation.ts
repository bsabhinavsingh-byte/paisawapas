import { z } from 'zod';

// Indian mobile: 10 digits starting 6-9, optionally +91 prefixed. Normalised to
// bare 10 digits everywhere downstream.
export const phoneSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s-]/g, '').replace(/^(\+?91)/, ''))
  .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'));

export const panSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'PAN should look like ABCDE1234F');

export const uanSchema = z
  .string()
  .trim()
  .regex(/^\d{12}$/, 'A UAN is exactly 12 digits');

export const dobSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date of birth must be YYYY-MM-DD')
  .refine((v) => {
    const d = new Date(`${v}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) return false;
    const age = (Date.now() - d.getTime()) / (365.25 * 24 * 3600 * 1000);
    return age >= 14 && age <= 110;
  }, 'That date of birth does not look right');

export const nameSchema = z
  .string()
  .trim()
  .min(2, 'Enter the full name as it appears on your PF record')
  .max(120)
  .regex(/^[\p{L}\p{M}.'\s-]+$/u, 'Name can only contain letters, spaces, apostrophes and hyphens');

export const otpSchema = z
  .string()
  .trim()
  .regex(/^\d{4,8}$/, 'Enter the code exactly as EPFO sent it');

// Every itemised consent key the connect flow can ask for. The API refuses to
// proceed unless all required keys are present -- consent is not a single
// blanket checkbox.
export const CONSENT_VERSION = '2026-08-23.1';

export const REQUIRED_CONSENT_ITEMS = [
  'identity_use',
  'authorised_session',
  'store_encrypted',
  'not_government',
  'contact_by_whatsapp'
] as const;

export type ConsentItem = (typeof REQUIRED_CONSENT_ITEMS)[number];

export const consentSchema = z
  .array(z.enum(REQUIRED_CONSENT_ITEMS))
  .refine(
    (items) => REQUIRED_CONSENT_ITEMS.every((r) => items.includes(r)),
    'All consent items must be accepted before we can connect to your UAN'
  );

export const startDiscoverySchema = z.object({
  sessionRef: z.string().uuid(),
  name: nameSchema,
  dob: dobSchema,
  phone: phoneSchema,
  pan: panSchema.optional(),
  uan: uanSchema.optional(),
  consent: consentSchema
});

export const verifyDiscoverySchema = z.object({
  sessionRef: z.string().uuid(),
  challengeRef: z.string().uuid(),
  otp: otpSchema
});

export const lookupUanSchema = z.object({
  sessionRef: z.string().uuid(),
  pan: panSchema
});

export const waitlistSchema = z.object({
  sessionRef: z.string().uuid().optional(),
  phone: phoneSchema,
  name: nameSchema.optional(),
  sources: z.array(z.enum(['udgam', 'mitra', 'bima_bharosa', 'iepfa'])).min(1)
});

export type StartDiscoveryInput = z.infer<typeof startDiscoverySchema>;
export type VerifyDiscoveryInput = z.infer<typeof verifyDiscoverySchema>;
export type LookupUanInput = z.infer<typeof lookupUanSchema>;
export type WaitlistInput = z.infer<typeof waitlistSchema>;
