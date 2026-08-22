/**
 * Umeed's mascot - "Bloom".
 * A soft, round, species-neutral, non-gendered original character.
 * Same silhouette everywhere; only expression/pose + a couple of held
 * props change between moods so it always reads as "the same friend".
 */

export type MascotMood =
  | "wave" // onboarding / greeting
  | "happy" // celebration, milestones
  | "calm" // VR briefing / companion, "I'm right here"
  | "thinking" // generation progress / loading
  | "curious" // prompts, empty states
  | "sleepy"; // low-stimulation contexts

interface MascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
  animate?: boolean;
  label?: string;
}

const BODY_FILL = "#F0A386";
const BODY_SHADE = "#E2916F";
const CHEEK = "#F6C8AE";

export function Mascot({ mood = "happy", size = 96, className = "", animate = true, label }: MascotProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role="img"
      aria-label={label ?? `Bloom the mascot, ${mood}`}
      className={`${animate ? "animate-float" : ""} ${className}`}
    >
      {/* soft shadow */}
      <ellipse cx="60" cy="108" rx="30" ry="6" fill="#000" opacity="0.06" />

      {/* little ear-bumps */}
      <circle cx="34" cy="30" r="12" fill={BODY_FILL} />
      <circle cx="86" cy="30" r="12" fill={BODY_FILL} />

      {/* body */}
      <circle cx="60" cy="62" r="46" fill={BODY_FILL} />
      <circle cx="60" cy="70" r="46" fill={BODY_SHADE} opacity="0.15" />

      {/* cheeks */}
      <circle cx="34" cy="68" r="8" fill={CHEEK} opacity="0.8" />
      <circle cx="86" cy="68" r="8" fill={CHEEK} opacity="0.8" />

      <MascotFace mood={mood} />

      {mood === "calm" && (
        // a tiny held heart - "I'll be right here"
        <path
          d="M60 92 c-4 -5 -12 -4 -12 3 c0 5 6 9 12 13 c6 -4 12 -8 12 -13 c0 -7 -8 -8 -12 -3 z"
          fill="#fff"
          opacity="0.9"
        />
      )}
    </svg>
  );
}

function MascotFace({ mood }: { mood: MascotMood }) {
  switch (mood) {
    case "wave":
      return (
        <g>
          <circle cx="46" cy="58" r="5" fill="#3D3A34" />
          <circle cx="74" cy="58" r="5" fill="#3D3A34" />
          <path d="M44 76 Q60 88 76 76" stroke="#3D3A34" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      );
    case "happy":
      return (
        <g>
          <path d="M40 56 Q46 50 52 56" stroke="#3D3A34" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M68 56 Q74 50 80 56" stroke="#3D3A34" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M42 74 Q60 92 78 74" stroke="#3D3A34" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      );
    case "calm":
      return (
        <g>
          <path d="M40 58 Q46 54 52 58" stroke="#3D3A34" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M68 58 Q74 54 80 58" stroke="#3D3A34" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M48 78 Q60 84 72 78" stroke="#3D3A34" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      );
    case "thinking":
      return (
        <g>
          <circle cx="46" cy="58" r="5" fill="#3D3A34" />
          <circle cx="74" cy="55" r="5" fill="#3D3A34" />
          <path d="M48 78 Q60 74 72 80" stroke="#3D3A34" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      );
    case "curious":
      return (
        <g>
          <circle cx="46" cy="58" r="6" fill="#3D3A34" />
          <circle cx="74" cy="58" r="6" fill="#3D3A34" />
          <circle cx="48" cy="56" r="2" fill="#fff" />
          <circle cx="76" cy="56" r="2" fill="#fff" />
          <ellipse cx="60" cy="80" rx="8" ry="6" fill="#3D3A34" />
        </g>
      );
    case "sleepy":
      return (
        <g>
          <path d="M40 58 h12" stroke="#3D3A34" strokeWidth="4" strokeLinecap="round" />
          <path d="M68 58 h12" stroke="#3D3A34" strokeWidth="4" strokeLinecap="round" />
          <path d="M52 78 Q60 82 68 78" stroke="#3D3A34" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      );
  }
}
