import type { AvatarConfig } from '../types/game';

interface AvatarPreviewProps {
  avatar: AvatarConfig;
  size?: number;
  className?: string;
}

export function AvatarPreview({ avatar, size = 96, className = '' }: AvatarPreviewProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={`Avatar de ${avatar.name}`}
    >
      {/* Clean starry backdrop disc */}
      <rect width="120" height="120" rx="20" fill="#13203A" />
      <circle cx="22" cy="24" r="1.5" fill="#FDE68A" opacity="0.7" />
      <circle cx="96" cy="20" r="1.8" fill="#FDE68A" opacity="0.8" />
      <circle cx="102" cy="48" r="1.2" fill="#BAE6FD" opacity="0.65" />
      <circle cx="18" cy="54" r="1.2" fill="#BAE6FD" opacity="0.55" />

      {/* Back hair for long/braids */}
      {avatar.hairStyle === 'longo' && (
        <path
          d="M34 56 C32 82, 34 94, 42 98 L78 98 C86 94, 88 82, 86 56 Z"
          fill={avatar.hairColor}
        />
      )}
      {avatar.hairStyle === 'trancas' && (
        <g fill={avatar.hairColor}>
          <rect x="33" y="58" width="9" height="36" rx="4.5" />
          <rect x="78" y="58" width="9" height="36" rx="4.5" />
          <circle cx="37.5" cy="92" r="3" fill="#F59E0B" />
          <circle cx="82.5" cy="92" r="3" fill="#F59E0B" />
        </g>
      )}

      {/* Festive Tunic Shoulders */}
      <path
        d="M24 118 C26 92, 40 84, 60 84 C80 84, 94 92, 96 118 Z"
        fill={avatar.outfitColor}
      />
      <path d="M55 85 L65 85 L63 118 L57 118 Z" fill="#F8FAFC" opacity="0.9" />

      {/* Neck & Head */}
      <rect x="52" y="74" width="16" height="14" rx="6" fill={avatar.skinTone} />
      <circle cx="60" cy="58" r="24" fill={avatar.skinTone} />

      {/* Ears */}
      <circle cx="36" cy="60" r="4.5" fill={avatar.skinTone} />
      <circle cx="84" cy="60" r="4.5" fill={avatar.skinTone} />

      {/* Hair top */}
      {avatar.hairStyle === 'cacheado' ? (
        <g fill={avatar.hairColor}>
          <circle cx="43" cy="43" r="9" />
          <circle cx="54" cy="37" r="10" />
          <circle cx="67" cy="37" r="10" />
          <circle cx="77" cy="43" r="9" />
        </g>
      ) : (
        <path
          d="M36 56 C36 38, 48 33, 60 33 C72 33, 84 38, 84 56 C78 46, 70 43, 60 43 C50 43, 42 46, 36 56 Z"
          fill={avatar.hairColor}
        />
      )}

      {/* Eyes & cheerful smile */}
      <circle cx="51" cy="58" r="2.7" fill="#0F172A" />
      <circle cx="69" cy="58" r="2.7" fill="#0F172A" />
      <circle cx="52" cy="57" r="0.9" fill="#FFFFFF" />
      <circle cx="70" cy="57" r="0.9" fill="#FFFFFF" />
      <path
        d="M52 67 Q60 73 68 67"
        stroke="#7C2D12"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />

      {/* Hat options */}
      {avatar.hatStyle === 'gorro_noel' && (
        <g>
          <path d="M36 42 C42 18, 66 12, 85 26 L78 42 Z" fill={avatar.outfitColor} />
          <rect x="34" y="38" width="52" height="8.5" rx="4.25" fill="#F8FAFC" />
          <circle cx="86" cy="28" r="5.5" fill="#F8FAFC" />
        </g>
      )}
      {avatar.hatStyle === 'chapeu_cerrado' && (
        <g>
          <ellipse cx="60" cy="41" rx="34" ry="7" fill="#D9A74A" />
          <path d="M41 41 L46 22 L74 22 L79 41 Z" fill="#C48B30" />
          <rect x="44" y="34" width="32" height="4.5" fill="#991B1B" />
        </g>
      )}
      {avatar.hatStyle === 'tiara_rena' && (
        <g>
          <path d="M40 42 Q60 30 80 42" stroke="#991B1B" strokeWidth="4" fill="none" />
          <path d="M45 36 L39 17 M42 25 L34 22" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M75 36 L81 17 M78 25 L86 22" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}
      {avatar.hatStyle === 'boina_estrela' && (
        <g>
          <ellipse cx="62" cy="36" rx="26" ry="11" fill={avatar.outfitColor} />
          <polygon
            points="60,29 62,34 67,34 63,37 64.5,42 60,39 55.5,42 57,37 53,34 58,34"
            fill="#FACC15"
          />
        </g>
      )}

      {/* Accessories */}
      {avatar.accessory === 'oculos' && (
        <g stroke="#0F172A" strokeWidth="2.2" fill="rgba(224,242,254,0.28)">
          <rect x="43" y="53" width="15" height="10" rx="3.5" />
          <rect x="62" y="53" width="15" height="10" rx="3.5" />
          <line x1="58" y1="58" x2="62" y2="58" />
        </g>
      )}
      {avatar.accessory === 'cachecol' && (
        <g>
          <rect x="40" y="80" width="40" height="10" rx="5" fill="#F59E0B" />
          <rect x="66" y="86" width="10" height="20" rx="4" fill="#D97706" />
        </g>
      )}
      {avatar.accessory === 'estrela_dourada' && (
        <polygon
          points="74,93 76,98 81,98 77,101 78.5,106 74,103 69.5,106 71,101 67,98 72,98"
          fill="#FACC15"
        />
      )}
    </svg>
  );
}
