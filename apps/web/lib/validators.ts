import { SERVER_TYPES } from "@loyallp/types";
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

// ---- Phase 3 ----

const hostname = z
  .string()
  .trim()
  .toLowerCase()
  .regex(
    /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/,
    "Enter a valid domain name or IP address.",
  );

export const createNodeSchema = z.object({
  name: z.string().trim().min(3, "Name is too short.").max(40),
  fqdn: hostname,
  port: z.coerce.number().int().min(1).max(65535).default(8080),
  scheme: z.enum(["http", "https"]).default("http"),
  memory: z.coerce.number().int().min(512, "Memory must be at least 512 MB.").max(4_194_304),
});

const serverType = z.enum(SERVER_TYPES);
const version = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9._-]{1,32}$/, "Version may only contain letters, numbers, dots, dashes and underscores.");

export const createServerSchema = z.object({
  name: z.string().trim().min(3, "Name is too short.").max(40),
  type: serverType,
  version: version.default("LATEST"),
  memory: z.coerce.number().int().min(512, "Memory must be at least 512 MB.").max(262_144),
  cpu: z.coerce.number().int().min(0).max(6400).default(0),
  nodeId: z.string().min(1, "Select a node."),
  ownerUsername: z.string().trim().max(20).optional(),
});

export const updateServerSchema = z
  .object({
    name: z.string().trim().min(3).max(40),
    type: serverType,
    version,
    memory: z.coerce.number().int().min(512).max(262_144),
    cpu: z.coerce.number().int().min(0).max(6400),
  })
  .partial();

export type CreateServerInput = z.infer<typeof createServerSchema>;
export type UpdateServerInput = z.infer<typeof updateServerSchema>;
