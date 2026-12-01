import type { MatchResult, PracticeQuestion } from '../types/curriculum';

const CONTRACTION_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bi'm\b/g, 'i am'],
  [/\bim\b/g, 'i am'],
  [/\bi've\b/g, 'i have'],
  [/\bive\b/g, 'i have'],
  [/\bi'd\b/g, 'i would'],
  [/\bcan't\b/g, 'cannot'],
  [/\bcant\b/g, 'cannot'],
  [/\bdon't\b/g, 'do not'],
  [/\bdont\b/g, 'do not'],
  [/\bit's\b/g, 'it is'],
  [/\bthat's\b/g, 'that is'],
  [/\bwhat's\b/g, 'what is'],
  [/\bhe's\b/g, 'he is'],
  [/\bshe's\b/g, 'she is'],
  [/\bwe're\b/g, 'we are'],
  [/\bthey're\b/g, 'they are'],
  [/\bt-shirt\b/g, 't shirt'],
  [/\btshirt\b/g, 't shirt'],
  [/\bice-cream\b/g, 'ice cream'],
  [/\bicecream\b/g, 'ice cream'],
  [/\bhot-dog\b/g, 'hot dog'],
  [/\bhotdog\b/g, 'hot dog'],
  [/\bso-so\b/g, 'so so'],
];

// Whisper Tiny occasionally emits short hallucinated phrases on pure background noise.
const NOISE_ONLY_UTTERANCES = new Set([
  'you',
  'thank you',
  'thanks',
  'thanks for watching',
  'thank you for watching',
  'bye',
  'uh',
  'um',
  'hmm',
  'hm',
  'ah',
  'oh',
  'the',
  'a',
  'i',
  'and',
  'so',
]);

/**
 * Normalizes capitalization, punctuation, contractions, and non-speech markers
 * from local Whisper transcripts or parent-entered practice phrases.
 */
export function normalizeUtterance(raw: string): string {
  if (!raw) return '';

  // Remove bracketed/parenthesized Whisper non-speech artifacts like [BLANK_AUDIO], (music), ♪
  let text = raw
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[♪♫*]/g, ' ')
    .toLowerCase()
    .replace(/[’‘`]/g, "'");

  // Apply contraction and compound word normalization before removing apostrophes
  for (const [pattern, replacement] of CONTRACTION_REPLACEMENTS) {
    text = text.replace(pattern, replacement);
  }

  // Strip all remaining punctuation and collapse whitespace
  text = text
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return text;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Deterministic, rule-based conversation matcher.
 * Never tells a child their pronunciation is wrong; returns warm encouragement
 * on valid matches or "Let's try again!" when recognition is uncertain.
 */
export function evaluateAnswer(
  question: PracticeQuestion,
  rawTranscript: string,
  retryText = "Let's try again!",
  retryAudioId = 'retry_try_again',
): MatchResult {
  const normalized = normalizeUtterance(rawTranscript);

  if (!normalized || NOISE_ONLY_UTTERANCES.has(normalized)) {
    return {
      matched: false,
      feedbackText: retryText,
      feedbackAudioId: retryAudioId,
      normalizedText: normalized,
      rawText: rawTranscript,
    };
  }

  for (const rule of question.rules) {
    // 1. Check keyword / phrase match with clean word boundaries
    for (const rawKeyword of rule.keywords) {
      const keyword = normalizeUtterance(rawKeyword);
      if (!keyword) continue;

      if (normalized === keyword) {
        return {
          matched: true,
          feedbackText: rule.feedbackText,
          feedbackAudioId: rule.feedbackAudioId,
          matchedRuleId: rule.id,
          normalizedText: normalized,
          rawText: rawTranscript,
        };
      }

      const boundaryRegex = new RegExp(`(?:^|\\s)${escapeRegExp(keyword)}(?:$|\\s)`, 'i');
      if (boundaryRegex.test(normalized)) {
        return {
          matched: true,
          feedbackText: rule.feedbackText,
          feedbackAudioId: rule.feedbackAudioId,
          matchedRuleId: rule.id,
          normalizedText: normalized,
          rawText: rawTranscript,
        };
      }
    }

    // 2. Check flexible grammatical patterns (e.g., "i like <food>", "i've got <item>")
    if (rule.patterns) {
      for (const patternStr of rule.patterns) {
        try {
          const regex = new RegExp(patternStr, 'i');
          if (regex.test(normalized)) {
            return {
              matched: true,
              feedbackText: rule.feedbackText,
              feedbackAudioId: rule.feedbackAudioId,
              matchedRuleId: rule.id,
              normalizedText: normalized,
              rawText: rawTranscript,
            };
          }
        } catch {
          // Ignore malformed regex in externally edited JSON curriculum files
        }
      }
    }
  }

  // Uncertain or unrecognized speech: gentle, encouraging retry only
  return {
    matched: false,
    feedbackText: retryText,
    feedbackAudioId: retryAudioId,
    normalizedText: normalized,
    rawText: rawTranscript,
  };
}
