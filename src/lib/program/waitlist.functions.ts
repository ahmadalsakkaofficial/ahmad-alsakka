import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { saveWaitlist } from "./waitlist.server";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  whatsapp: z.string().trim().max(30).optional().default(""),
  landingPageUrl: z.string().trim().max(1000).optional().default(""),
  eventId: z.string().uuid(),
});

export const submitProgramWaitlist = createServerFn({ method: "POST" })
  .validator((data: unknown) => schema.parse(data))
  .handler(async ({ data }) => saveWaitlist(data));
