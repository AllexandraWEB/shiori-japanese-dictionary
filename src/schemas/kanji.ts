import { z } from "zod";

export const kanjiApiSchema = z.object({
  kanji: z.string(),
  meanings: z.array(z.string()),
  kun_readings: z.array(z.string()),
  on_readings: z.array(z.string()),
  name_readings: z.array(z.string()).optional(),
  freq_mainichi_shinbun: z.number().int().positive().nullish(),
  stroke_count: z.number().int().positive(),
  jlpt: z.number().int().nullish(),
  grade: z.number().int().nullish(),
});
