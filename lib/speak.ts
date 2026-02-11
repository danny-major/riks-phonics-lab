/**
 * Speak text aloud using the Web Speech Synthesis API.
 *
 * - Prefers high-quality female English voices (Google cloud voices in Chrome,
 *   Enhanced / Siri voices on macOS/iOS, premium voices on Android).
 * - Adds natural pauses to phonics prompts for a teacher-like cadence.
 * - No-ops when audioEnabled is false or synthesis is unavailable.
 */

let cachedVoice: SpeechSynthesisVoice | null = null;

/** Score a voice — higher is better. */
function scoreVoice(v: SpeechSynthesisVoice): number {
  if (!v.lang.startsWith("en")) return -1;

  const name = v.name.toLowerCase();
  let score = 0;

  // Google cloud voices (Chrome) — by far the most natural-sounding
  if (name.includes("google uk english female")) score += 80;
  if (name.includes("google us english")) score += 60;

  // Premium / enhanced / Siri voices (macOS, iOS)
  if (name.includes("premium")) score += 55;
  if (name.includes("enhanced")) score += 45;
  if (name.includes("natural")) score += 45;
  if (name.includes("siri")) score += 40;

  // Known high-quality female voices across platforms
  const preferred = [
    "samantha", "karen", "kate", "fiona", "victoria",
    "hazel", "martha", "serena", "moira", "tessa",
    "zira", "jenny", "aria",
  ];
  if (preferred.some((n) => name.includes(n))) score += 20;
  if (name.includes("female")) score += 10;

  // Prefer en-GB for British teacher feel
  if (v.lang === "en-GB") score += 5;

  // Local voices are lower quality than remote/cloud voices
  if (v.localService === false) score += 15;

  return score;
}

function pickBestVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;

  for (const v of voices) {
    const s = scoreVoice(v);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }
  return best;
}

// Pre-cache voice as soon as the list is available
if (typeof window !== "undefined" && window.speechSynthesis) {
  const tryCache = () => {
    cachedVoice = pickBestVoice();
  };
  if (window.speechSynthesis.getVoices().length > 0) {
    tryCache();
  }
  window.speechSynthesis.addEventListener("voiceschanged", tryCache);
}

/**
 * Add natural pauses to phonics prompts so the teacher voice
 * doesn't rush through the sentence. Inserts micro-pauses before
 * quoted sounds and after key phrases.
 */
function addBreathing(text: string): string {
  return (
    text
      // Pause before a quoted phoneme: "the /s/ sound" → "the... /s/ sound"
      .replace(/\s+(\/[^/]+\/)/g, " ... $1")
      // Pause before quoted words: 'ship' → ... 'ship'
      .replace(/\s+'([^']+)'/g, " ... '$1'")
      // Pause after "Which word" / "How many" / "Put the sounds"
      .replace(/(Which word|How many sounds|Put the sounds in order)/gi, "$1,")
      // Pause after encouragement words
      .replace(/(Well done|Great job|Try again|Not quite)/gi, "$1!")
  );
}

/**
 * Speak a phrase with a warm, smooth teacher voice.
 *
 * @param text     – The text to speak.
 * @param audioEnabled – Respected as a kill-switch; no-ops when false.
 * @param style    – "prompt" for level prompts (slower, with breathing pauses),
 *                   "feedback" for short reactions like "Well done!" (normal pace).
 */
export function speak(
  text: string,
  audioEnabled: boolean,
  style: "prompt" | "feedback" = "feedback",
): void {
  if (!audioEnabled) return;
  if (typeof window === "undefined" || !window.speechSynthesis) return;

  // Cancel any in-progress utterance
  window.speechSynthesis.cancel();

  const spokenText = style === "prompt" ? addBreathing(text) : text;
  const utterance = new SpeechSynthesisUtterance(spokenText);
  utterance.lang = "en-GB";
  utterance.volume = 1;

  // Prompts: slower + slightly lower pitch for a calm teacher reading a question.
  // Feedback: normal pace + brighter pitch for encouraging reactions.
  if (style === "prompt") {
    utterance.rate = 0.82;
    utterance.pitch = 1.0;
  } else {
    utterance.rate = 0.92;
    utterance.pitch = 1.1;
  }

  const voice = cachedVoice ?? pickBestVoice();
  if (voice) {
    utterance.voice = voice;
    if (!cachedVoice) cachedVoice = voice;
  }

  window.speechSynthesis.speak(utterance);
}
