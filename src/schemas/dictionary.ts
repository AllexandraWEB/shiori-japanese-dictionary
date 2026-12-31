import { z } from "zod";

const strings = z.array(z.string()).default([]);

export const jishoEntrySchema = z.object({
  slug: z.string().min(1),
  is_common: z.boolean().nullish(),
  jlpt: strings,
  japanese: z
    .array(
      z.object({
        word: z.string().nullish(),
        reading: z.string().nullish(),
      }),
    )
    .min(1),
  senses: z
    .array(
      z.object({
        english_definitions: z.array(z.string()).min(1),
        parts_of_speech: strings,
        tags: strings,
        restrictions: strings,
        info: strings,
      }),
    )
    .min(1),
  attribution: z
    .object({
      jmdict: z.boolean().optional(),
      jmnedict: z.boolean().optional(),
      dbpedia: z.union([z.boolean(), z.string()]).nullish(),
    })
    .optional(),
});

export const jishoResponseSchema = z.object({
  meta: z.object({ status: z.literal(200) }),
  data: z.array(jishoEntrySchema),
});

export type JishoEntry = z.infer<typeof jishoEntrySchema>;
