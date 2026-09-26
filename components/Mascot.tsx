import React from 'react';
import Svg, {
  Defs,
  RadialGradient,
  Stop,
  LinearGradient,
  Path,
  Ellipse,
  Circle,
} from 'react-native-svg';

export type MascotMood = 'happy' | 'thinking' | 'excited' | 'neutral';

interface MascotProps {
  size?: number;
  mood?: MascotMood;
}

/**
 * Grapely mascot — a friendly wine drop character.
 * Reusable anywhere: onboarding, chat bubbles, achievements, etc.
 */
export default function Mascot({ size = 120, mood = 'happy' }: MascotProps) {
  const scale = size / 120;

  // Eye shape changes by mood
  const eyeY = mood === 'thinking' ? 62 : 64;
  const mouthPath = getMouthPath(mood);

  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Defs>
        {/* Body gradient — deep burgundy to ruby */}
        <RadialGradient id="bodyGrad" cx="40%" cy="35%" r="65%">
          <Stop offset="0%" stopColor="#C0395B" />
          <Stop offset="55%" stopColor="#8B0030" />
          <Stop offset="100%" stopColor="#4A0018" />
        </RadialGradient>

        {/* Shine highlight */}
        <RadialGradient id="shineGrad" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <Stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </RadialGradient>

        {/* Cheek blush */}
        <RadialGradient id="blushGrad" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#FF8FAB" stopOpacity="0.5" />
          <Stop offset="100%" stopColor="#FF8FAB" stopOpacity="0" />
        </RadialGradient>

        {/* Shadow under drop */}
        <RadialGradient id="shadowGrad" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#000000" stopOpacity="0.18" />
          <Stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </RadialGradient>
      </Defs>

      {/* Drop shadow */}
      <Ellipse cx="60" cy="113" rx="26" ry="5" fill="url(#shadowGrad)" />

      {/* Body — wine drop shape */}
      {/* Rounded bottom + pointed top (teardrop upside down) */}
      <Path
        d="M60 8 C60 8 28 45 28 72 C28 90 42 108 60 108 C78 108 92 90 92 72 C92 45 60 8 60 8 Z"
        fill="url(#bodyGrad)"
      />

      {/* Inner shine */}
      <Path
        d="M60 18 C60 18 40 48 40 68 C40 78 48 88 58 90 C44 82 38 68 42 56 C46 44 60 22 60 18 Z"
        fill="url(#shineGrad)"
      />

      {/* Small top shine dot */}
      <Ellipse cx="48" cy="38" rx="6" ry="9" fill="#ffffff" fillOpacity={0.18} />

      {/* Eyes */}
      <Circle cx="48" cy={eyeY} r={mood === 'thinking' ? 4.5 : 5} fill="#1A0008" />
      <Circle cx="72" cy={eyeY} r={mood === 'thinking' ? 4.5 : 5} fill="#1A0008" />

      {/* Eye shine */}
      <Circle cx="50" cy={eyeY - 1.5} r="1.8" fill="#ffffff" fillOpacity={0.9} />
      <Circle cx="74" cy={eyeY - 1.5} r="1.8" fill="#ffffff" fillOpacity={0.9} />

      {/* Thinking eyebrow */}
      {mood === 'thinking' && (
        <>
          <Path d="M44 56 Q48 53 52 56" stroke="#1A0008" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <Path d="M68 56 Q72 54 76 57" stroke="#1A0008" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </>
      )}

      {/* Cheeks */}
      <Ellipse cx="40" cy="74" rx="7" ry="4.5" fill="url(#blushGrad)" />
      <Ellipse cx="80" cy="74" rx="7" ry="4.5" fill="url(#blushGrad)" />

      {/* Mouth */}
      <Path
        d={mouthPath}
        stroke="#1A0008"
        strokeWidth="2"
        fill={mood === 'excited' ? '#FF6B8A' : 'none'}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function getMouthPath(mood: MascotMood): string {
  switch (mood) {
    case 'happy':
      return 'M52 80 Q60 88 68 80';
    case 'excited':
      return 'M50 78 Q60 92 70 78 Q60 82 50 78 Z';
    case 'thinking':
      return 'M54 82 Q60 82 66 80';
    case 'neutral':
    default:
      return 'M53 82 Q60 85 67 82';
  }
}
