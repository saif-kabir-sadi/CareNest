import { z } from "zod"

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
})
export const registerSchema = loginSchema.extend({
  fullName: z.string().trim().min(1, "Enter your full name.").max(120),
  phone: z.string().trim().max(30),
  password: z.string().min(6, "Use at least 6 characters.").max(100),
})
