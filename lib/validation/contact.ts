import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(200),
  phone: z
    .string()
    .trim()
    .max(40)
    .regex(/^[+\d().\-\s]{6,40}$/, "Enter a valid phone number")
    .optional()
    .or(z.literal("").transform(() => undefined)),
  subject: z.string().trim().min(2).max(200),
  message: z.string().trim().min(10).max(4000),
  // Honeypot — must be empty on submit.
  company: z.string().max(0).optional().or(z.literal("")),
});

export type ContactInput = z.infer<typeof contactSchema>;
