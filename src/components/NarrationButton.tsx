import { useEffect, useId, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import {
  isSpeechSynthesisSupported,
  speakNarration,
  stopNarration,
  subscribeNarrationState,
} from '../game/tts';

interface NarrationButtonProps {
  text: string;
  idleLabel?: string;
  speakingLabel?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function NarrationButton({
  text,
  idleLabel = 'Ouvir enunciado',
  speakingLabel = 'Parar áudio',
  size = 'md',
  className = '',
}: NarrationButtonProps) {
  const speechId = useId();
  const [activeSpeechId, setActiveSpeechId] = useState<string | null>(null);
  const supported = isSpeechSynthesisSupported();
  const isSpeaking = activeSpeechId === speechId;

  useEffect(() => {
    return subscribeNarrationState(setActiveSpeechId);
  }, []);

  // Stop narration cleanly if the question text changes or component unmounts
  useEffect(() => {
    return () => {
      stopNarration(speechId);
    };
  }, [text, speechId]);

  if (!supported) {
    return null;
  }

  const handleToggle = () => {
    speakNarration(speechId, text);
  };

  const sizeClasses =
    size === 'sm' ? 'px-2.5 py-1.5 text-[11px] rounded-lg' : 'px-3 py-2 text-xs rounded-xl';

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isSpeaking}
      aria-label={isSpeaking ? speakingLabel : idleLabel}
      title={isSpeaking ? 'Parar leitura em voz alta' : 'Ouvir leitura em voz alta'}
      className={`inline-flex items-center gap-1.5 border font-semibold transition-colors whitespace-nowrap shrink-0 ${sizeClasses} ${
        isSpeaking
          ? 'bg-amber-500 border-amber-400 text-slate-950'
          : 'bg-[#131e36] border-slate-700 text-sky-200 hover:text-white hover:border-sky-400/70'
      } ${className}`}
    >
      {isSpeaking ? (
        <Square className="w-3.5 h-3.5 fill-current shrink-0" />
      ) : (
        <Volume2 className="w-3.5 h-3.5 text-sky-300 shrink-0" />
      )}
      <span>{isSpeaking ? speakingLabel : idleLabel}</span>
    </button>
  );
}
