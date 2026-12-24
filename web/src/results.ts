import data from "../../eval/results.json";

export interface Score {
  found: number;
  of: number;
  falseAlarms: number;
  clean: number;
}

interface Results {
  cases: { remote: number; pairs: number; chat: number };
  rules: { remote: Score; pairs: Score; chat: Score };
  modelScores: { remote: Score; pairs: Score; chat: Score };
  either: { remote: Score; chat: Score };
  seenModel: Score;
  remoteWrong: Array<{ id: string; badge: string[]; text: string; contradicts: boolean }>;
  pairsWrong: Array<{ id: string; a: string; b: string; same: boolean; truth: string }>;
}

/** Written by eval/run.ts, so every number on the page comes from the script. */
export const results = data as unknown as Results;
