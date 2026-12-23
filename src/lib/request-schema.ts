import { z } from "zod";

export const requestInputSchema = z.object({
  polygonCode: z.string().trim().min(1).max(32).regex(/^[A-Za-z0-9_-]+$/),
  unitCode: z.string().trim().min(1).max(32).regex(/^[A-Za-z0-9_-]+$/),
  category: z.enum([
    "COMMUNITY_INFRASTRUCTURE",
    "PUBLIC_SPACE",
    "ENVIRONMENT",
    "ACCESSIBILITY",
    "COMMUNITY_ACTIVITY",
    "OTHER"
  ]),
  description: z.string().trim().min(10).max(2000)
}).strict();

export type RequestInput = z.infer<typeof requestInputSchema>;
