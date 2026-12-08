import type { BNCCQuestion } from '../types/game';

type SpeechStateListener = (activeId: string | null) => void;

let currentSpeechId: string | null = null;
let cachedPtBrVoice: SpeechSynthesisVoice | null = null;
const listeners = new Set<SpeechStateListener>();

function notifyListeners() {
  listeners.forEach((listener) => listener(currentSpeechId));
}

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function resolvePortugueseVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return cachedPtBrVoice;

  const preferred =
    voices.find((v) => v.lang.toLowerCase() === 'pt-br' && /google|luciana|francisca|maria|daniel/i.test(v.name)) ||
    voices.find((v) => v.lang.toLowerCase() === 'pt-br') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('pt'));

  cachedPtBrVoice = preferred ?? null;
  return cachedPtBrVoice;
}

if (isSpeechSynthesisSupported()) {
  resolvePortugueseVoice();
  window.speechSynthesis.onvoiceschanged = () => {
    resolvePortugueseVoice();
  };
}

export function subscribeNarrationState(listener: SpeechStateListener): () => void {
  listeners.add(listener);
  listener(currentSpeechId);
  return () => {
    listeners.delete(listener);
  };
}

export function stopNarration(speechId?: string) {
  if (speechId !== undefined && currentSpeechId !== speechId) {
    return;
  }
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
  if (currentSpeechId !== null) {
    currentSpeechId = null;
    notifyListeners();
  }
}

function normalizeTextForPortugueseSpeech(raw: string): string {
  return raw
    .replace(/_{2,}/g, ' espaço em branco ')
    .replace(/\bkm\/h\b/gi, 'quilômetros por hora')
    .replace(/\b(\d+)\s*km\b/gi, '$1 quilômetros')
    .replace(/\s×\s/g, ' vezes ')
    .replace(/\s÷\s/g, ' dividido por ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildQuestionNarrationText(question: BNCCQuestion): string {
  const parts: string[] = [question.prompt];

  if (question.format === 'true_false' && question.trueFalse?.statement) {
    parts.push(`Afirmação: ${question.trueFalse.statement}. Verdadeiro ou falso?`);
  } else if (question.format === 'fill_blank' && question.fillBlank) {
    const sentence = question.fillBlank.segments.join(' espaço em branco ');
    if (sentence.trim()) {
      parts.push(`Complete a frase: ${sentence}`);
    }
  } else if (question.format === 'matching' && question.matching?.instruction) {
    parts.push(question.matching.instruction);
  } else if (question.format === 'ordering' && question.ordering?.instruction) {
    parts.push(question.ordering.instruction);
  }

  return normalizeTextForPortugueseSpeech(parts.join(' '));
}

export function speakNarration(speechId: string, text: string): boolean {
  if (!isSpeechSynthesisSupported()) return false;
  const cleanText = normalizeTextForPortugueseSpeech(text);
  if (!cleanText) return false;

  // Toggle off if the same control is clicked while already speaking
  if (currentSpeechId === speechId) {
    stopNarration();
    return false;
  }

  window.speechSynthesis.cancel();
  currentSpeechId = speechId;
  notifyListeners();

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = 'pt-BR';
  utterance.rate = 0.94;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  const voice = resolvePortugueseVoice();
  if (voice) {
    utterance.voice = voice;
  }

  const finishIfCurrent = () => {
    if (currentSpeechId === speechId) {
      currentSpeechId = null;
      notifyListeners();
    }
  };

  utterance.onend = finishIfCurrent;
  utterance.onerror = finishIfCurrent;

  window.speechSynthesis.speak(utterance);
  return true;
}
