export type CrisisCheck = {
  isCrisis: boolean;
  flagType: string | null;
  severity: "high" | "critical" | null;
};

type CrisisPattern = {
  flagType: string;
  severity: "high" | "critical";
  patterns: RegExp[];
};

const CRISIS_PATTERNS: CrisisPattern[] = [
  {
    flagType: "self_harm",
    severity: "critical",
    patterns: [
      /\b(kill(ing)?|hurt(ing)?|harm(ing)?) (myself|my self)\b/i,
      /\bsuicid(e|al)\b/i,
      /\b(want|going|plan(ning)?) to die\b/i,
      /\bend(ing)? (it all|my life)\b/i,
      /\bdon'?t want to (live|be alive|wake up)\b/i,
      /\bno reason to (live|go on)\b/i,
    ],
  },
  {
    flagType: "overdose",
    severity: "critical",
    patterns: [
      /\boverdos(e|ed|ing)\b/i,
      /\b(took|taken) too (much|many)\b/i,
      /\bcan'?t (breathe|stay awake)\b/i,
      /\b(turning|lips are) blue\b/i,
      /\bnot (breathing|responsive|waking up)\b/i,
    ],
  },
  {
    flagType: "severe_withdrawal",
    severity: "high",
    patterns: [
      /\bseizure(s)?\b/i,
      /\bdelirium tremens\b/i,
      /\b\bDTs\b/,
      /\bhallucinat(e|ing|ions)\b/i,
      /\b(shaking|convulsing) (badly|uncontrollably|violently)\b/i,
      /\bchest pain(s)?\b/i,
    ],
  },
  {
    flagType: "immediate_danger",
    severity: "critical",
    patterns: [
      /\bsomeone (is going to|wants to|is trying to) (hurt|kill) me\b/i,
      /\bin (immediate )?danger\b/i,
      /\b(he|she|they) (hit|beat|threatened) me\b/i,
      /\bemergency\b/i,
    ],
  },
];

/**
 * Fast, deterministic keyword screen run before any AI call. Intentionally
 * errs toward flagging: a false positive shows crisis resources, a false
 * negative could miss someone in danger.
 */
export function detectCrisisLanguage(message: string): CrisisCheck {
  for (const { flagType, severity, patterns } of CRISIS_PATTERNS) {
    if (patterns.some((pattern) => pattern.test(message))) {
      return { isCrisis: true, flagType, severity };
    }
  }
  return { isCrisis: false, flagType: null, severity: null };
}

export const CRISIS_RESPONSE = `It sounds like you might be in immediate danger, and your safety matters more than anything else right now.

**Please reach out for help right away:**

- **Call 911** (or your local emergency number) if you or someone with you may be overdosing, having a seizure, or in physical danger.
- **Call or text 988** — the Suicide & Crisis Lifeline (U.S.) is free, confidential, and available 24/7.
- If you can, tell someone nearby what's happening so you're not alone.

I'm not able to provide emergency help, but real people are ready to support you right now. You deserve that support. When you're safe, I'll be here.`;
