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
    voices.find(
      (v) =>
        v.lang.toLowerCase() === 'pt-br' &&
        /google|luciana|francisca|maria|daniel/i.test(v.name),
    ) ||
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

  if (question.promptVisual?.altText) {
    parts.push(`Descrição da imagem: ${question.promptVisual.altText}.`);
  }

  if (question.format === 'true_false' && question.trueFalse?.statement) {
    parts.push(`Afirmação: ${question.trueFalse.statement}. Verdadeiro ou falso?`);
  } else if (question.format === 'fill_blank' && question.fillBlank) {
    const sentence = question.fillBlank.segments.join(' espaço em branco ');
    if (sentence.trim()) {
      parts.push(`Frase para completar: ${sentence}`);
    }
  } else if (question.format === 'matching' && question.matching?.instruction) {
    parts.push(question.matching.instruction);
  } else if (question.format === 'ordering' && question.ordering?.instruction) {
    parts.push(question.ordering.instruction);
  }

  return normalizeTextForPortugueseSpeech(parts.join(' '));
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export function buildAlternativesNarrationText(question: BNCCQuestion): string {
  const format = question.format ?? 'multiple_choice';

  if (format === 'true_false') {
    return 'Alternativas: Verdadeiro, ou Falso.';
  }

  if (format === 'image_choice' && question.imageChoice) {
    const items = question.imageChoice.options.map((opt, idx) => {
      const letter = LETTERS[idx] ?? String(idx + 1);
      const desc = opt.caption ? `${opt.caption} (${opt.altText})` : opt.altText;
      return `Alternativa ${letter}: ${desc}.`;
    });
    return normalizeTextForPortugueseSpeech(items.join(' '));
  }

  if (format === 'fill_blank' && question.fillBlank) {
    const bankList = question.fillBlank.bank.join(', ');
    return normalizeTextForPortugueseSpeech(`Opções do banco para preencher a lacuna: ${bankList}.`);
  }

  if (format === 'matching' && question.matching) {
    const lefts = question.matching.pairs.map((p) => p.left).join(', ');
    const rights = question.matching.pairs.map((p) => p.right).join(', ');
    return normalizeTextForPortugueseSpeech(
      `Coluna da esquerda: ${lefts}. Coluna da direita: ${rights}.`,
    );
  }

  if (format === 'ordering' && question.ordering) {
    const items = question.ordering.correctOrder.map((it) => it.label).join(', ');
    return normalizeTextForPortugueseSpeech(`Itens para ordenar: ${items}.`);
  }

  if (format === 'classification' && question.classification) {
    const cats = question.classification.categories.join(' e ');
    const items = question.classification.items.map((it) => it.label).join(', ');
    return normalizeTextForPortugueseSpeech(
      `Categorias disponíveis: ${cats}. Itens para classificar: ${items}.`,
    );
  }

  const items = question.options.map((opt, idx) => {
    const letter = LETTERS[idx] ?? String(idx + 1);
    return `Alternativa ${letter}: ${opt}.`;
  });
  return normalizeTextForPortugueseSpeech(items.join(' '));
}

const PT_BR_CHAR_SPELLING: Record<string, string> = {
  Á: 'A com acento agudo',
  À: 'A com crase',
  Â: 'A com acento circunflexo',
  Ã: 'A com til',
  É: 'E com acento agudo',
  Ê: 'E com acento circunflexo',
  Í: 'I com acento agudo',
  Ó: 'O com acento agudo',
  Ô: 'O com acento circunflexo',
  Õ: 'O com til',
  Ú: 'U com acento agudo',
  Ü: 'U com trema',
  Ç: 'C cedilha',
  '-': 'hífen',
  '?': 'ponto de interrogação',
  '!': 'ponto de exclamação',
  '.': 'ponto final',
  ',': 'vírgula',
};

export function spellWordInPortuguese(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  const chars = Array.from(trimmed.toUpperCase());
  const spelled = chars
    .map((ch) => {
      if (ch === ' ') return 'espaço';
      if (PT_BR_CHAR_SPELLING[ch]) return PT_BR_CHAR_SPELLING[ch];
      return ch;
    })
    .join(', ');
  return spelled;
}

export function buildSpellingNarrationText(question: BNCCQuestion): string {
  const format = question.format ?? 'multiple_choice';

  if (format === 'fill_blank' && question.fillBlank) {
    const items = question.fillBlank.bank.map((item, idx) => {
      const letter = LETTERS[idx] ?? String(idx + 1);
      return `Opção ${letter}, ${item}: soletrando: ${spellWordInPortuguese(item)}.`;
    });
    return items.join(' ');
  }

  const items = question.options.map((opt, idx) => {
    const letter = LETTERS[idx] ?? String(idx + 1);
    return `Alternativa ${letter}, ${opt}: soletrando: ${spellWordInPortuguese(opt)}.`;
  });
  return items.join(' ');
}

export function buildExplanationNarrationText(
  question: BNCCQuestion,
  isCorrect: boolean,
): string {
  const prefix = isCorrect ? 'Resposta correta!' : 'Explicação da resposta:';
  return normalizeTextForPortugueseSpeech(
    `${prefix} ${question.explanation} Habilidade BNCC ${question.bnccCode}: ${question.bnccSkill}.`,
  );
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
