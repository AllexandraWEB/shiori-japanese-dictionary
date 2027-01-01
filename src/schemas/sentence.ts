import { z } from "zod";

const sentence = z.object({
  id: z.number().int().positive(),
  text: z.string(),
  lang: z.string(),
  owner: z.string().nullable(),
  license: z.string(),
  is_unapproved: z.boolean(),
});

export const tatoebaResponseSchema = z.object({
  paging: z.object({ next: z.string().nullish() }).optional(),
  data: z.array(
    sentence.extend({
      transcriptions: z
        .array(
          z.object({
            script: z.string(),
            text: z.string(),
            needsReview: z.boolean(),
            editor: z.string().nullable().optional(),
          }),
        )
        .optional(),
      translations: z.array(sentence.extend({ is_direct: z.boolean() })),
    }),
  ),
});
