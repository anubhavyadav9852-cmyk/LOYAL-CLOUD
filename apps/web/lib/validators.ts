import { z } from "zod";

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .regex(
      /^[a-zA-Z0-9_]{3,20}$/,
      "Username must be 3-20 characters: letters, numbers or underscore.",
    ),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  // bcrypt only uses the first 72 bytes, so cap the length.
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password must be at most 72 characters."),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
  remember: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
