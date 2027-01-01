export interface KanjiStrokes {
  paths: string[];
  numbers: ([number, number] | null)[];
  radical: string | null;
  components: string[];
}

export const STROKE_VIEWBOX = "0 0 109 109";
