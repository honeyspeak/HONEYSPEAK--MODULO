import type { AnswerRule, MatchResult, PracticeQuestion, SpeechMatchTier } from '../types/curriculum';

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
  [/\bdidn't\b/g, 'did not'],
  [/\bdidnt\b/g, 'did not'],
  [/\bdoesn't\b/g, 'does not'],
  [/\bdoesnt\b/g, 'does not'],
  [/\bisn't\b/g, 'is not'],
  [/\bisnt\b/g, 'is not'],
  [/\baren't\b/g, 'are not'],
  [/\barent\b/g, 'are not'],
  [/\bit's\b/g, 'it is'],
  [/\bits\b/g, 'it is'],
  [/\bthat's\b/g, 'that is'],
  [/\bthats\b/g, 'that is'],
  [/\bwhat's\b/g, 'what is'],
  [/\bwhats\b/g, 'what is'],
  [/\bwhere's\b/g, 'where is'],
  [/\bwheres\b/g, 'where is'],
  [/\bthere's\b/g, 'there is'],
  [/\bhe's\b/g, 'he is'],
  [/\bshe's\b/g, 'she is'],
  [/\bwe're\b/g, 'we are'],
  [/\bthey're\b/g, 'they are'],
  [/\blet's\b/g, 'let us'],
  [/\blets\b/g, 'let us'],
  [/\bgonna\b/g, 'going to'],
  [/\bwanna\b/g, 'want to'],
  [/\bgotta\b/g, 'got to'],
  [/\bpyjamas\b/g, 'pajamas'],
  [/\bt-shirt\b/g, 't shirt'],
  [/\btshirt\b/g, 't shirt'],
  [/\bice-cream\b/g, 'ice cream'],
  [/\bicecream\b/g, 'ice cream'],
  [/\bhot-dog\b/g, 'hot dog'],
  [/\bhotdog\b/g, 'hot dog'],
  [/\bteddy-bear\b/g, 'teddy bear'],
  [/\bteddybear\b/g, 'teddy bear'],
  [/\btoy-car\b/g, 'toy car'],
  [/\btoycar\b/g, 'toy car'],
  [/\blivingroom\b/g, 'living room'],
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

// Bare stop/function words MUST NEVER count alone as valid evidence of a question or communicative chunk.
const NON_MEANINGFUL_STANDALONE_WORDS = new Set([
  'do',
  'does',
  'did',
  'you',
  'your',
  'want',
  'like',
  'would',
  'are',
  'is',
  'am',
  'be',
  'it',
  'to',
  'a',
  'an',
  'the',
  'my',
  'on',
  'in',
  'at',
  'of',
  'for',
  'i',
  'we',
  'he',
  'she',
  'they',
  'let',
  'us',
  'what',
  'how',
  'where',
  'who',
  'can',
  'with',
  'this',
  'that',
  'or',
  'and',
  'have',
]);

// Communicative frames used across HoneyBees Pre-A1 missions for tier classification
const AUTONOMOUS_FRAME_REGEXES: RegExp[] = [
  /\bi am wearing\s+\w+/,
  /\bi am going to\s+\w+/,
  /\bit is for my\s+\w+/,
  /\bthis is my\s+\w+/,
  /\bit is\s+(sunny|rainy|cloudy|cold|hot|windy)\b/,
  /\bi want (a|an|to)\s+\w+/,
  /\bi need (a|an|my|some)?\s*\w+/,
  /\bi (have got|have)\s+(a|an|my|some)?\s*\w+/,
  /\bi (like|do not like|love)\s+\w+/,
  /\bi (can|cannot)\s+\w+/,
  /\b(she|he|mom|dad|brother|sister|grandma|grandpa|benny)\s+is\s+in\s+the\s+\w+/,
  /\b(first|then)\s+i\s+\w+/,
  /\bi (wake up|wash my face|brush my teeth|eat breakfast|get dressed|go to school|take a bath|put on my pajamas|go to bed)\b/,
  /\b(yes|no)\s+i\s+(am|can|cannot|do|do not|did|did not)\b/,
  /\b(what are you wearing|how is the weather|what do you want|what do you want to do|what do you want to be|what are you going to do|where is\s+\w+|who is\s+\w+|how are you|what do you do|are you sleepy|do you want to\s+\w+)\b/,
  /\bis it (a|an)\s+\w+/,
  /\b(yes it is|no it is not)\b/,
  /\b(in|on|under) the\s+\w+/,
  /\bi want to be (a|an)\s+\w+/,
  /\bdo you help at home\b/,
  /\b(yes i do|no i do not)\b/,
  /\bi (make my bed|water the plants|put away my toys|feed my pet|clean my room|wash the dishes|take out the trash)\b/,
  /\blet us\s+\w+/,
  /\bare you free on\s+\w+/,
  /\b(yes i am free|sorry i am busy|i am free|i am busy)\b/,
  /\bhow about\s+\w+/,
  /\bthat sounds (great|awesome|fun|good)\b/,
  /\bwould you like to\s+\w+/,
  /\b(yes i would love to|i would love to|sorry i cannot)\b/,
  /\bsee you on\s+\w+/,
];

const GUIDED_FRAME_REGEXES: RegExp[] = [
  /\b(wearing|going to|for my|this is|is my|in the|on the|under the|want a|want to|i am|i need|i have|i like|i can|first|then|take a bath|put on|go to bed|brush my|wake up|wash my|eat breakfast|get dressed|go to school|what are|what do|where is|how is|how are|who is|are you|do you|is it|it is|want to be|help at home|make my bed|water the|put away|feed my|clean my|wash the|take out|free on|am free|am busy|how about|sounds great|would you like|would love|let us)\b/,
];

const TIER_LABELS_ES: Record<SpeechMatchTier, string> = {
  autonomous_chunk: '¡Producción completa en inglés!',
  guided_chunk: '¡Chunk parcial en progreso!',
  vocabulary: '¡Vocabulario clave reconocido!',
};

function matchesAnyPattern(text: string, patterns?: string[]): boolean {
  if (!patterns || patterns.length === 0) return false;
  for (const patternStr of patterns) {
    try {
      const regex = new RegExp(patternStr, 'i');
      if (regex.test(text)) return true;
    } catch {
      // Ignore malformed regex in externally edited JSON curriculum files
    }
  }
  return false;
}

function classifyMatchTier(rule: AnswerRule, normalized: string): SpeechMatchTier {
  if (matchesAnyPattern(normalized, rule.autonomousChunkPatterns)) {
    return 'autonomous_chunk';
  }
  if (matchesAnyPattern(normalized, rule.guidedChunkPatterns)) {
    return 'guided_chunk';
  }

  const wordCount = normalized.split(' ').filter(Boolean).length;
  if (wordCount >= 3 && AUTONOMOUS_FRAME_REGEXES.some((re) => re.test(normalized))) {
    return 'autonomous_chunk';
  }
  if (wordCount >= 2 && GUIDED_FRAME_REGEXES.some((re) => re.test(normalized))) {
    return 'guided_chunk';
  }
  if (wordCount >= 4 && matchesAnyPattern(normalized, rule.patterns)) {
    return 'autonomous_chunk';
  }
  return 'vocabulary';
}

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

function buildMatchedResult(
  rule: AnswerRule,
  normalized: string,
  rawTranscript: string,
): MatchResult {
  const matchTier = classifyMatchTier(rule, normalized);
  return {
    matched: true,
    feedbackText: rule.feedbackText,
    feedbackAudioId: rule.feedbackAudioId,
    matchedRuleId: rule.id,
    matchTier,
    tierLabelEs: TIER_LABELS_ES[matchTier],
    normalizedText: normalized,
    rawText: rawTranscript,
  };
}

const EXPLICIT_NEGATIVE_RE = /\b(no|not|never|cannot|do not|is not|are not)\b/;
const EXPLICIT_AFFIRMATIVE_START_RE = /^yes\b/;

function ruleAllowsNegation(rule: AnswerRule): boolean {
  const negWords = new Set(['no', 'not', 'isnt', 'dont', 'cant', 'cannot', 'never', 'sorry', 'busy']);
  if (rule.keywords.some((k) => negWords.has(k.toLowerCase()))) return true;
  const allPatterns = [
    ...(rule.autonomousChunkPatterns || []),
    ...(rule.guidedChunkPatterns || []),
    ...(rule.patterns || []),
  ].join(' ');
  return /\b(no|not|isnt|dont|cant|cannot|busy|sorry)\b/i.test(allPatterns);
}

function ruleTargetsNegationOnly(rule: AnswerRule): boolean {
  const hasYes = rule.keywords.some((k) => k.toLowerCase() === 'yes');
  if (hasYes) return false;
  return rule.keywords.some((k) => ['no', 'isnt', 'dont', 'cant', 'cannot', 'not'].includes(k.toLowerCase()));
}

function isContradictoryForRule(rule: AnswerRule, normalized: string): boolean {
  if (matchesAnyPattern(normalized, rule.rejectPatterns)) {
    return true;
  }
  if (!ruleAllowsNegation(rule) && EXPLICIT_NEGATIVE_RE.test(normalized)) {
    return true;
  }
  if (ruleTargetsNegationOnly(rule) && EXPLICIT_AFFIRMATIVE_START_RE.test(normalized)) {
    return true;
  }
  return false;
}

export function evaluateSpokenRules(
  rules: AnswerRule[],
  rawTranscript: string,
  retryText = "Let's try again!",
  retryAudioId = 'retry_try_again',
): MatchResult {
  const normalized = normalizeUtterance(rawTranscript);

  if (
    !normalized ||
    NOISE_ONLY_UTTERANCES.has(normalized) ||
    NON_MEANINGFUL_STANDALONE_WORDS.has(normalized)
  ) {
    return {
      matched: false,
      feedbackText: retryText,
      feedbackAudioId: retryAudioId,
      normalizedText: normalized,
      rawText: rawTranscript,
    };
  }

  for (const rule of rules) {
    // 0. Guard: never accept a contradictory utterance just because it includes a keyword
    if (isContradictoryForRule(rule, normalized)) {
      continue;
    }

    // 1. Check flexible autonomous/guided/grammatical patterns first
    if (
      matchesAnyPattern(normalized, rule.autonomousChunkPatterns) ||
      matchesAnyPattern(normalized, rule.guidedChunkPatterns) ||
      matchesAnyPattern(normalized, rule.patterns)
    ) {
      return buildMatchedResult(rule, normalized, rawTranscript);
    }

    // 2. Check meaningful keyword / phrase match with clean word boundaries
    // Never accept isolated function/stop words even if present in a legacy JSON rule.
    for (const rawKeyword of rule.keywords) {
      const keyword = normalizeUtterance(rawKeyword);
      if (!keyword || NON_MEANINGFUL_STANDALONE_WORDS.has(keyword)) continue;

      if (normalized === keyword) {
        return buildMatchedResult(rule, normalized, rawTranscript);
      }

      const boundaryRegex = new RegExp(`(?:^|\\s)${escapeRegExp(keyword)}(?:$|\\s)`, 'i');
      if (boundaryRegex.test(normalized)) {
        return buildMatchedResult(rule, normalized, rawTranscript);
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

/**
 * Extracts a weekend day mentioned by the student ("friday" | "saturday" | "sunday").
 */
export function extractWeekendDay(raw: string): 'friday' | 'saturday' | 'sunday' | null {
  const norm = normalizeUtterance(raw);
  if (/\bsunday\b/.test(norm)) return 'sunday';
  if (/\bsaturday\b/.test(norm)) return 'saturday';
  if (/\bfriday\b/.test(norm)) return 'friday';
  return null;
}

/**
 * Deterministic, rule-based conversation matcher with optional multi-turn day coherence
 * (e.g., if Sunday was agreed earlier in Royals W3/W5, do not accept Saturday on confirmation!).
 */
export function evaluateAnswer(
  question: PracticeQuestion,
  rawTranscript: string,
  retryText = "Let's try again!",
  retryAudioId = 'retry_try_again',
  agreedDay?: 'friday' | 'saturday' | 'sunday' | null,
): MatchResult {
  if (agreedDay && /confirm|see you on/i.test(`${question.promptText} ${question.exampleText}`)) {
    const spokenDay = extractWeekendDay(rawTranscript);
    if (spokenDay && spokenDay !== agreedDay) {
      const dayTitle = agreedDay.charAt(0).toUpperCase() + agreedDay.slice(1);
      return {
        matched: false,
        feedbackText: `Almost! We agreed on ${dayTitle}! Try: "Great! See you on ${dayTitle}!"`,
        feedbackAudioId: question.exampleAudioId || retryAudioId,
        normalizedText: normalizeUtterance(rawTranscript),
        rawText: rawTranscript,
      };
    }
  }
  return evaluateSpokenRules(question.rules, rawTranscript, retryText, retryAudioId);
}
