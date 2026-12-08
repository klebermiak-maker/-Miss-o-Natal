import React from 'react';

interface QuestionVisualProps {
  visualId: string;
  altText: string;
  className?: string;
}

/**
 * Crisp, high-contrast vector illustrations for mathematical concepts,
 * geometric figures, fractions, clocks, and Mato Grosso Christmas vocabulary.
 * Every graphic carries full accessible role="img" + aria-label + <title>
 * exposing the exact same visual clues to screen readers.
 */
export function QuestionVisual({ visualId, altText, className = 'w-full h-28' }: QuestionVisualProps) {
  const renderSvgContent = (): React.ReactNode => {
    switch (visualId) {
      // === GEOMETRIC SHAPES (1st-4th grade) ===
      case 'shape_triangle':
        return (
          <g>
            <polygon
              points="80,16 134,98 26,98"
              fill="#f59e0b"
              fillOpacity="0.24"
              stroke="#fbbf24"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <circle cx="80" cy="16" r="4" fill="#fde68a" />
            <circle cx="134" cy="98" r="4" fill="#fde68a" />
            <circle cx="26" cy="98" r="4" fill="#fde68a" />
          </g>
        );
      case 'shape_square':
        return (
          <g>
            <rect
              x="40"
              y="18"
              width="80"
              height="80"
              rx="3"
              fill="#38bdf8"
              fillOpacity="0.22"
              stroke="#38bdf8"
              strokeWidth="4"
            />
            <circle cx="40" cy="18" r="4" fill="#bae6fd" />
            <circle cx="120" cy="18" r="4" fill="#bae6fd" />
            <circle cx="40" cy="98" r="4" fill="#bae6fd" />
            <circle cx="120" cy="98" r="4" fill="#bae6fd" />
          </g>
        );
      case 'shape_circle':
        return (
          <circle
            cx="80"
            cy="58"
            r="41"
            fill="#34d399"
            fillOpacity="0.22"
            stroke="#34d399"
            strokeWidth="4"
          />
        );
      case 'shape_rectangle':
        return (
          <g>
            <rect
              x="22"
              y="28"
              width="116"
              height="60"
              rx="3"
              fill="#f472b6"
              fillOpacity="0.22"
              stroke="#f472b6"
              strokeWidth="4"
            />
            <circle cx="22" cy="28" r="4" fill="#fbcfe8" />
            <circle cx="138" cy="28" r="4" fill="#fbcfe8" />
            <circle cx="22" cy="88" r="4" fill="#fbcfe8" />
            <circle cx="138" cy="88" r="4" fill="#fbcfe8" />
          </g>
        );
      case 'solid_cube':
        return (
          <g>
            {/* Isometric gift cube showing 3 visible square faces & dashed hidden edges */}
            <polygon
              points="80,14 128,36 80,58 32,36"
              fill="#f59e0b"
              fillOpacity="0.35"
              stroke="#fbbf24"
              strokeWidth="3"
            />
            <polygon
              points="32,36 80,58 80,104 32,82"
              fill="#dc2626"
              fillOpacity="0.35"
              stroke="#fbbf24"
              strokeWidth="3"
            />
            <polygon
              points="128,36 80,58 80,104 128,82"
              fill="#991b1b"
              fillOpacity="0.45"
              stroke="#fbbf24"
              strokeWidth="3"
            />
            <line x1="80" y1="14" x2="80" y2="58" stroke="#fde68a" strokeWidth="1.5" strokeDasharray="4 4" />
          </g>
        );

      // === FRACTION PIES ===
      case 'frac_1_4':
        return (
          <g>
            <circle cx="80" cy="58" r="42" fill="#1e293b" stroke="#94a3b8" strokeWidth="3" />
            <path d="M80,58 L80,16 A42,42 0 0,1 122,58 Z" fill="#f59e0b" stroke="#fef3c7" strokeWidth="2.5" />
            <line x1="80" y1="16" x2="80" y2="100" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="38" y1="58" x2="122" y2="58" stroke="#cbd5e1" strokeWidth="2" />
          </g>
        );
      case 'frac_1_2':
        return (
          <g>
            <circle cx="80" cy="58" r="42" fill="#1e293b" stroke="#94a3b8" strokeWidth="3" />
            <path d="M80,58 L80,16 A42,42 0 0,1 80,100 Z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2.5" />
            <line x1="80" y1="16" x2="80" y2="100" stroke="#cbd5e1" strokeWidth="2" />
          </g>
        );
      case 'frac_3_4':
        return (
          <g>
            <circle cx="80" cy="58" r="42" fill="#1e293b" stroke="#94a3b8" strokeWidth="3" />
            <path d="M80,58 L80,16 A42,42 0 1,1 38,58 Z" fill="#10b981" stroke="#d1fae5" strokeWidth="2.5" />
            <line x1="80" y1="16" x2="80" y2="100" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="38" y1="58" x2="122" y2="58" stroke="#cbd5e1" strokeWidth="2" />
          </g>
        );
      case 'frac_2_3':
        return (
          <g>
            <circle cx="80" cy="58" r="42" fill="#1e293b" stroke="#94a3b8" strokeWidth="3" />
            <path d="M80,58 L80,16 A42,42 0 1,1 43.6,79 Z" fill="#f43f5e" stroke="#ffe4e6" strokeWidth="2.5" />
            <line x1="80" y1="58" x2="80" y2="16" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="80" y1="58" x2="116.4" y2="79" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="80" y1="58" x2="43.6" y2="79" stroke="#cbd5e1" strokeWidth="2" />
          </g>
        );
      case 'frac_equiv_3_4_6_8':
        return (
          <g>
            {/* Top bar: 3/4 */}
            {[0, 1, 2, 3].map((i) => (
              <rect
                key={`t${i}`}
                x={20 + i * 30}
                y="24"
                width="28"
                height="22"
                rx="3"
                fill={i < 3 ? '#f59e0b' : '#1e293b'}
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
            ))}
            {/* Bottom bar: 6/8 */}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <rect
                key={`b${i}`}
                x={20 + i * 15}
                y="62"
                width="13.5"
                height="22"
                rx="2"
                fill={i < 6 ? '#38bdf8' : '#1e293b'}
                stroke="#cbd5e1"
                strokeWidth="1.2"
              />
            ))}
            <text x="80" y="102" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">
              3/4  e  6/8
            </text>
          </g>
        );

      // === PERCENTAGE BARS ===
      case 'pct_50':
      case 'pct_25':
      case 'pct_75':
      case 'pct_10': {
        const pctMap: Record<string, { fill: number; color: string }> = {
          pct_50: { fill: 50, color: '#10b981' },
          pct_25: { fill: 25, color: '#f59e0b' },
          pct_75: { fill: 75, color: '#38bdf8' },
          pct_10: { fill: 10, color: '#f43f5e' },
        };
        const cfg = pctMap[visualId];
        return (
          <g>
            <rect x="18" y="38" width="124" height="34" rx="8" fill="#1e293b" stroke="#64748b" strokeWidth="2.5" />
            <rect
              x="20"
              y="40"
              width={(120 * cfg.fill) / 100}
              height="30"
              rx="6"
              fill={cfg.color}
            />
            {[25, 50, 75].map((mark) => (
              <line
                key={mark}
                x1={20 + (120 * mark) / 100}
                y1="38"
                x2={20 + (120 * mark) / 100}
                y2="72"
                stroke="#0f172a"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
            ))}
            <text x="80" y="95" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
              0% ─────── 100%
            </text>
          </g>
        );
      }

      // === CLOCKS (2nd grade time) ===
      case 'clock_22':
      case 'clock_21':
      case 'clock_23':
      case 'clock_18': {
        const hourMap: Record<string, { h: number; label: string }> = {
          clock_22: { h: 10, label: '22:00' },
          clock_21: { h: 9, label: '21:00' },
          clock_23: { h: 11, label: '23:00' },
          clock_18: { h: 6, label: '18:00' },
        };
        const { h, label } = hourMap[visualId];
        const angle = ((h % 12) * 30 - 90) * (Math.PI / 180);
        const hx = 80 + Math.cos(angle) * 21;
        const hy = 49 + Math.sin(angle) * 21;
        return (
          <g>
            <circle cx="80" cy="49" r="34" fill="#0f172a" stroke="#fbbf24" strokeWidth="3" />
            <circle cx="80" cy="49" r="3" fill="#fbbf24" />
            {/* Hour marks */}
            {[0, 3, 6, 9].map((tick) => {
              const a = (tick * 30 - 90) * (Math.PI / 180);
              return (
                <line
                  key={tick}
                  x1={80 + Math.cos(a) * 26}
                  y1={49 + Math.sin(a) * 26}
                  x2={80 + Math.cos(a) * 31}
                  y2={49 + Math.sin(a) * 31}
                  stroke="#94a3b8"
                  strokeWidth="2.5"
                />
              );
            })}
            {/* Minute hand at 12 */}
            <line x1="80" y1="49" x2="80" y2="23" stroke="#38bdf8" strokeWidth="2.8" strokeLinecap="round" />
            {/* Hour hand */}
            <line x1="80" y1="49" x2={hx} y2={hy} stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
            <text x="80" y="103" textAnchor="middle" fill="#fde68a" fontSize="13" fontWeight="bold" fontFamily="monospace">
              {label}
            </text>
          </g>
        );
      }

      // === LABELED RECTANGLE AREA / PERIMETER DIAGRAMS ===
      case 'rect_12x8':
      case 'rect_10x4':
      case 'rect_12x7':
      case 'rect_13x8':
      case 'rect_30x20':
      case 'square_12x12': {
        const dims: Record<string, { w: string; h: string; bw: number; bh: number; color: string }> = {
          rect_12x8: { w: '12 m', h: '8 m', bw: 92, bh: 56, color: '#10b981' },
          rect_10x4: { w: '10 m', h: '4 m', bw: 92, bh: 38, color: '#38bdf8' },
          rect_12x7: { w: '12 m', h: '7 m', bw: 92, bh: 50, color: '#f59e0b' },
          rect_13x8: { w: '13 m', h: '8 m', bw: 98, bh: 56, color: '#f43f5e' },
          rect_30x20: { w: '30 m', h: '20 m', bw: 96, bh: 58, color: '#38bdf8' },
          square_12x12: { w: '12 m', h: '12 m', bw: 62, bh: 62, color: '#f59e0b' },
        };
        const d = dims[visualId];
        const rx = 80 - d.bw / 2;
        const ry = 54 - d.bh / 2;
        return (
          <g>
            <rect
              x={rx}
              y={ry}
              width={d.bw}
              height={d.bh}
              rx="4"
              fill={d.color}
              fillOpacity="0.2"
              stroke={d.color}
              strokeWidth="3"
            />
            <text x="80" y={ry - 6} textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="bold" fontFamily="monospace">
              {d.w}
            </text>
            <text x={rx + d.bw + 6} y="58" textAnchor="start" fill="#f8fafc" fontSize="12" fontWeight="bold" fontFamily="monospace">
              {d.h}
            </text>
          </g>
        );
      }

      // === ORNAMENT COUNT CLUSTERS (1st grade addition visual) ===
      case 'ornaments_11':
      case 'ornaments_10':
      case 'ornaments_12':
      case 'ornaments_9': {
        const cfgMap: Record<string, { red: number; gold: number }> = {
          ornaments_11: { red: 7, gold: 4 },
          ornaments_10: { red: 6, gold: 4 },
          ornaments_12: { red: 7, gold: 5 },
          ornaments_9: { red: 5, gold: 4 },
        };
        const { red, gold } = cfgMap[visualId];
        const items: Array<{ color: string }> = [
          ...Array.from({ length: red }, () => ({ color: '#ef4444' })),
          ...Array.from({ length: gold }, () => ({ color: '#fbbf24' })),
        ];
        return (
          <g>
            {items.map((item, idx) => {
              const col = idx % 6;
              const row = Math.floor(idx / 6);
              return (
                <circle
                  key={idx}
                  cx={30 + col * 20}
                  cy={38 + row * 34}
                  r="8"
                  fill={item.color}
                  stroke="#fef3c7"
                  strokeWidth="1.5"
                />
              );
            })}
          </g>
        );
      }

      // === CHRISTMAS & MATO GROSSO VOCABULARY ILLUSTRATIONS ===
      case 'vocab_patins':
        return (
          <g>
            <path d="M52,24 L82,24 L82,56 L112,62 C118,64 120,74 112,78 L50,78 Z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="3" strokeLinejoin="round" />
            <rect x="48" y="78" width="68" height="7" rx="3" fill="#94a3b8" />
            <circle cx="58" cy="94" r="9" fill="#f59e0b" stroke="#fef3c7" strokeWidth="2.5" />
            <circle cx="82" cy="94" r="9" fill="#f59e0b" stroke="#fef3c7" strokeWidth="2.5" />
            <circle cx="106" cy="94" r="9" fill="#f59e0b" stroke="#fef3c7" strokeWidth="2.5" />
          </g>
        );
      case 'vocab_bola':
        return (
          <g>
            <circle cx="80" cy="58" r="36" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="3" />
            <polygon points="80,44 92,53 87,67 73,67 68,53" fill="#0f172a" />
            <line x1="80" y1="44" x2="80" y2="22" stroke="#0f172a" strokeWidth="2.5" />
            <line x1="92" y1="53" x2="114" y2="48" stroke="#0f172a" strokeWidth="2.5" />
            <line x1="68" y1="53" x2="46" y2="48" stroke="#0f172a" strokeWidth="2.5" />
            <line x1="87" y1="67" x2="102" y2="88" stroke="#0f172a" strokeWidth="2.5" />
            <line x1="73" y1="67" x2="58" y2="88" stroke="#0f172a" strokeWidth="2.5" />
          </g>
        );
      case 'vocab_casa':
        return (
          <g>
            <polygon points="80,18 126,52 34,52" fill="#dc2626" stroke="#fca5a5" strokeWidth="3" strokeLinejoin="round" />
            <rect x="44" y="52" width="72" height="46" fill="#fef3c7" stroke="#f59e0b" strokeWidth="3" />
            <rect x="70" y="68" width="20" height="30" rx="2" fill="#92400e" />
            <rect x="52" y="62" width="13" height="13" fill="#38bdf8" stroke="#0284c7" strokeWidth="2" />
            <rect x="95" y="62" width="13" height="13" fill="#38bdf8" stroke="#0284c7" strokeWidth="2" />
          </g>
        );
      case 'vocab_gato':
        return (
          <g>
            <polygon points="52,46 58,20 72,38" fill="#fb923c" stroke="#fed7aa" strokeWidth="2.5" />
            <polygon points="108,46 102,20 88,38" fill="#fb923c" stroke="#fed7aa" strokeWidth="2.5" />
            <circle cx="80" cy="62" r="28" fill="#fb923c" stroke="#fed7aa" strokeWidth="3" />
            <circle cx="70" cy="57" r="4" fill="#0f172a" />
            <circle cx="90" cy="57" r="4" fill="#0f172a" />
            <polygon points="80,64 76,69 84,69" fill="#be123c" />
            <line x1="42" y1="64" x2="62" y2="66" stroke="#fed7aa" strokeWidth="2" />
            <line x1="98" y1="66" x2="118" y2="64" stroke="#fed7aa" strokeWidth="2" />
          </g>
        );
      case 'vocab_chapeu':
        return (
          <g>
            <ellipse cx="80" cy="78" rx="52" ry="13" fill="#d97706" stroke="#fde68a" strokeWidth="3" />
            <path d="M50,74 C52,32 108,32 110,74 Z" fill="#f59e0b" stroke="#fde68a" strokeWidth="3" />
            <rect x="52" y="62" width="56" height="8" rx="3" fill="#dc2626" />
          </g>
        );
      case 'vocab_estrela':
        return (
          <polygon
            points="80,14 93,44 126,47 101,68 109,100 80,82 51,100 59,68 34,47 67,44"
            fill="#fbbf24"
            stroke="#fef3c7"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        );
      case 'vocab_arvore':
        return (
          <g>
            <rect x="72" y="82" width="16" height="20" rx="2" fill="#92400e" />
            <polygon points="80,14 114,52 46,52" fill="#16a34a" stroke="#86efac" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="80,34 122,84 38,84" fill="#15803d" stroke="#86efac" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="80" cy="14" r="6" fill="#fbbf24" />
            <circle cx="68" cy="58" r="4.5" fill="#ef4444" />
            <circle cx="92" cy="66" r="4.5" fill="#fbbf24" />
            <circle cx="78" cy="74" r="4.5" fill="#38bdf8" />
          </g>
        );
      case 'vocab_boneco':
        return (
          <g>
            <circle cx="80" cy="78" r="22" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2.5" />
            <circle cx="80" cy="42" r="15" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2.5" />
            <rect x="64" y="54" width="32" height="6" rx="3" fill="#dc2626" />
            <circle cx="75" cy="39" r="2.3" fill="#0f172a" />
            <circle cx="85" cy="39" r="2.3" fill="#0f172a" />
            <polygon points="80,43 93,46 80,48" fill="#f97316" />
          </g>
        );
      case 'vocab_arara':
        return (
          <g>
            {/* Blue-and-gold Mato Grosso Macaw */}
            <path d="M54,88 C52,48 70,22 92,26 C102,28 106,38 102,48 C96,62 96,82 88,98 L68,98 Z" fill="#0284c7" stroke="#bae6fd" strokeWidth="2.5" />
            <path d="M68,48 C82,48 92,62 88,88 L64,88 C60,72 60,56 68,48 Z" fill="#facc15" />
            <path d="M98,32 C110,32 114,42 104,48 L96,42 Z" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.5" />
            <circle cx="86" cy="36" r="3" fill="#0f172a" />
          </g>
        );
      case 'vocab_peixe':
        return (
          <g>
            <polygon points="34,58 58,38 58,78" fill="#0ea5e9" stroke="#bae6fd" strokeWidth="2.5" />
            <ellipse cx="86" cy="58" rx="36" ry="22" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2.5" />
            <circle cx="106" cy="52" r="3.5" fill="#0f172a" />
          </g>
        );
      case 'vocab_sino':
        return (
          <g>
            <path d="M80,22 C60,22 52,44 48,74 L112,74 C108,44 100,22 80,22 Z" fill="#f59e0b" stroke="#fef3c7" strokeWidth="3" />
            <rect x="42" y="74" width="76" height="9" rx="4" fill="#d97706" stroke="#fef3c7" strokeWidth="2" />
            <circle cx="80" cy="91" r="7" fill="#fde68a" />
          </g>
        );
      case 'vocab_chamine':
        return (
          <g>
            <polygon points="24,96 80,58 136,96" fill="#b45309" stroke="#fdba74" strokeWidth="3" />
            <rect x="64" y="28" width="32" height="44" fill="#991b1b" stroke="#fca5a5" strokeWidth="3" />
            <rect x="59" y="22" width="42" height="10" rx="2" fill="#7f1d1d" stroke="#fca5a5" strokeWidth="2" />
            <circle cx="80" cy="12" r="5" fill="#e2e8f0" opacity="0.7" />
            <circle cx="90" cy="7" r="4" fill="#e2e8f0" opacity="0.5" />
          </g>
        );
      case 'vocab_caju':
        return (
          <g>
            <ellipse cx="80" cy="60" rx="26" ry="30" fill="#f97316" stroke="#fed7aa" strokeWidth="3" />
            <path d="M80,28 C82,14 96,14 94,28 C92,34 80,34 80,28 Z" fill="#78350f" stroke="#d6d3d1" strokeWidth="2" />
          </g>
        );
      case 'vocab_guirlanda':
        return (
          <g>
            <circle cx="80" cy="58" r="34" fill="none" stroke="#16a34a" strokeWidth="14" />
            <circle cx="80" cy="24" r="5" fill="#ef4444" />
            <circle cx="114" cy="58" r="5" fill="#fbbf24" />
            <circle cx="46" cy="58" r="5" fill="#fbbf24" />
            <polygon points="80,82 68,98 80,93 92,98" fill="#dc2626" />
          </g>
        );
      case 'vocab_treno':
        return (
          <g>
            <path d="M36,78 L120,78 C128,78 132,70 128,64" fill="none" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
            <path d="M44,44 L102,44 C112,44 116,58 112,68 L44,68 Z" fill="#dc2626" stroke="#fde68a" strokeWidth="2.5" />
            <line x1="58" y1="68" x2="58" y2="78" stroke="#fbbf24" strokeWidth="3" />
            <line x1="98" y1="68" x2="98" y2="78" stroke="#fbbf24" strokeWidth="3" />
          </g>
        );
      case 'route_mt_distance':
        return (
          <g>
            <line x1="22" y1="58" x2="138" y2="58" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
            <line x1="22" y1="58" x2="92" y2="58" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
            <circle cx="22" cy="58" r="6" fill="#fbbf24" />
            <circle cx="92" cy="58" r="6" fill="#38bdf8" />
            <circle cx="138" cy="58" r="6" fill="#10b981" />
            <text x="22" y="42" textAnchor="middle" fill="#cbd5e1" fontSize="10">Itaúba</text>
            <text x="92" y="42" textAnchor="middle" fill="#38bdf8" fontSize="10">365 km</text>
            <text x="138" y="42" textAnchor="middle" fill="#cbd5e1" fontSize="10">Cuiabá</text>
            <text x="80" y="84" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Total: 600 km
            </text>
          </g>
        );
      default:
        return (
          <circle cx="80" cy="58" r="30" fill="#38bdf8" fillOpacity="0.2" stroke="#38bdf8" strokeWidth="3" />
        );
    }
  };

  return (
    <svg
      viewBox="0 0 160 112"
      role="img"
      aria-label={altText}
      className={className}
    >
      <title>{altText}</title>
      {renderSvgContent()}
    </svg>
  );
}
