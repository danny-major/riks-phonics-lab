/**
 * Speak text aloud using the Web Speech Synthesis API.
 *
 * - Prefers a female English voice when available.
 * - No-ops when audioEnabled is false or synthesis is unavailable.
 */
export function speak(text: string, audioEnabled: boolean): void {
  if (!audioEnabled) return;
  if (typeof window === "undefined" || !window.speechSynthesis) return;

  // Cancel any in-progress utterance
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-GB";
  utterance.rate = 0.9;

  const voices = window.speechSynthesis.getVoices();

  // Try common female English voice names across platforms
  const femaleNames = ["samantha", "kate", "karen", "fiona", "victoria", "female"];
  const preferred =
    voices.find(
      (v) =>
        v.lang.startsWith("en") &&
        femaleNames.some((n) => v.name.toLowerCase().includes(n)),
    ) ?? voices.find((v) => v.lang.startsWith("en"));

  if (preferred) {
    utterance.voice = preferred;
  }

  window.speechSynthesis.speak(utterance);
}
