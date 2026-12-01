import Svg, { Circle, Path } from 'react-native-svg';

// ── Icônes d'interface sobres ───────────────────────────────────────────────
// Style filaire, bordeaux par défaut, assorties aux onglets du bas.
// Réservées au chrome (menus, stats, boutons) — le contenu (leçons, vins,
// mascotte, étapes de dégustation) garde ses emojis.

export const WINE = '#8B0030';

interface IconProps {
  size?: number;
  color?: string;
}

function base({ size = 22, color = WINE }: IconProps) {
  return { size, color };
}

export function BookIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 5C4 4 5 3.5 6 3.5H20V18H6C5 18 4 18.5 4 19.5V5Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M4 19.5C4 20.5 5 21 6 21H20V18" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M9 8H15" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function TrophyIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M7 4H17V9C17 12 14.8 14.2 12 14.2C9.2 14.2 7 12 7 9V4Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M7 5.5H4.5C4.5 8.5 6 10.5 8.5 11M17 5.5H19.5C19.5 8.5 18 10.5 15.5 11" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M12 14.2V17.5M8.5 20.5H15.5M10 17.5H14" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function GraduationIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 4L2.5 9L12 14L21.5 9L12 4Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M6.5 11.5V16C6.5 17.5 9 19 12 19C15 19 17.5 17.5 17.5 16V11.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M21.5 9V15" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function PinIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M9 4H15L14 10.5L19 11V13H14.5L13.5 20H10.5L9.5 13H5V11L10 10.5L9 4Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}

export function FlameIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 21C7.5 21 4.5 17.8 4.5 13.5C4.5 10 6.5 7.5 8.5 5.5C9.5 8 11 9 12.5 9C12 6.5 12.8 4 14.5 2.5C17 5 19.5 8.5 19.5 13.5C19.5 17.8 16.5 21 12 21Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}

export function ClockIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8.5} stroke={color} strokeWidth={1.8} />
      <Path d="M12 7.5V12L15 14" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function PlayIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8.5} stroke={color} strokeWidth={1.8} />
      <Path d="M10 8.8L15 12L10 15.2V8.8Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}

export function RefreshIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M19.5 12C19.5 16.1 16.1 19.5 12 19.5C8.4 19.5 5.4 17 4.6 13.5M4.5 12C4.5 7.9 7.9 4.5 12 4.5C15.6 4.5 18.6 7 19.4 10.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M19.8 3.8V10.5H13.1M4.2 20.2V13.5H10.9" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function SealIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={9} r={5.5} stroke={color} strokeWidth={1.8} />
      <Path d="M9.8 9L11.5 10.8L14.4 7.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M9.7 13.7L8 21L12 18.8L16 21L14.3 13.7" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}

export function GlassIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M7 3H17V11C17 14.5 14.5 17 12 17C9.5 17 7 14.5 7 11V3Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M12 17V21M8.5 21H15.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M7.5 8.5H16.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function CameraIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 8H7.5L9.5 5.5H14.5L16.5 8H20V19H4V8Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Circle cx={12} cy={13.5} r={3.2} stroke={color} strokeWidth={1.8} />
    </Svg>
  );
}

export function ImageIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 5.5H20V18.5H4V5.5Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Circle cx={9} cy={10} r={1.4} fill={color} />
      <Path d="M4 16.5L9.5 11.5L13.5 15L16 12.8L20 16.2" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function CartIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M3.5 5H6L8.5 15H18L20.5 8H7" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={9.5} cy={19} r={1.3} stroke={color} strokeWidth={1.8} />
      <Circle cx={16.5} cy={19} r={1.3} stroke={color} strokeWidth={1.8} />
    </Svg>
  );
}

export function BottleIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M10 2.5H14V7L16.5 9.5V19.5C16.5 20.5 15.9 21.5 15 21.5H9C8.1 21.5 7.5 20.5 7.5 19.5V9.5L10 7V2.5Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M7.5 13.5H16.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function CrownIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 17L3 7L8.5 10.5L12 4L15.5 10.5L21 7L20 17H4Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M4 20.5H20" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function HelpIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8.5} stroke={color} strokeWidth={1.8} />
      <Path d="M9.5 9.5C9.5 8 10.7 7 12.2 7C13.7 7 14.8 8 14.8 9.3C14.8 11.3 12 11.3 12 13.3" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Circle cx={12} cy={16.5} r={0.4} fill={color} />
    </Svg>
  );
}

export function LinkIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M10 14C9 13 9 11.5 10 10.5L12.5 8C13.5 7 15 7 16 8C17 9 17 10.5 16 11.5L14.5 13M14 10C15 11 15 12.5 14 13.5L11.5 16C10.5 17 9 17 8 16C7 15 7 13.5 8 12.5L9.5 11" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function SortIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M8 5V19M8 19L5 16M8 19L11 16M16 19V5M16 5L13 8M16 5L19 8" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function PenIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 20L5 15.5L14.5 6C15.3 5.2 16.6 5.2 17.4 6L18 6.6C18.8 7.4 18.8 8.7 18 9.5L8.5 19L4 20Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}

export function TargetIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8.5} stroke={color} strokeWidth={1.8} />
      <Circle cx={12} cy={12} r={4.8} stroke={color} strokeWidth={1.8} />
      <Circle cx={12} cy={12} r={1.2} fill={color} />
    </Svg>
  );
}

export function BellIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 16V11C6 7.5 8.5 5 12 5C15.5 5 18 7.5 18 11V16L19.5 18.5H4.5L6 16Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M10 21C10.6 21.6 11.2 22 12 22C12.8 22 13.4 21.6 14 21" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function LockIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 11H18V20H6V11Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M8.5 11V8C8.5 6 10 4.5 12 4.5C14 4.5 15.5 6 15.5 8V11" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Circle cx={12} cy={15.5} r={1} fill={color} />
    </Svg>
  );
}

export function DocIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 3.5H14L19 8.5V20.5H6V3.5Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M14 3.5V8.5H19" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M9 12.5H15M9 16H13" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function ChatIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M20 13.5C20 14.6 19.1 15.5 18 15.5H8L4.5 19V6C4.5 4.9 5.4 4 6.5 4H18C19.1 4 20 4.9 20 6V13.5Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}

export function LogoutIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M13 4.5H6V19.5H13" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M9.5 12H20M20 12L17 8.5M20 12L17 15.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function TrashIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4.5 6.5H19.5M9.5 6V4.5C9.5 3.9 10 3.5 10.5 3.5H13.5C14 3.5 14.5 3.9 14.5 4.5V6M6.5 6.5L7.4 20C7.4 20.8 8.1 21.5 9 21.5H15C15.9 21.5 16.6 20.8 16.6 20L17.5 6.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M10 10.5V17M14 10.5V17" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function ChartIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 4V20H20" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M8 16V12M12 16V8M16 16V10.5" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
  );
}

export function HeartIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.5C3.5 7 5.5 5 8 5C9.7 5 11.1 5.9 12 7.2C12.9 5.9 14.3 5 16 5C18.5 5 20.5 7 20.5 9.5C20.5 13.3 17 16.5 12 20.5Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}

export function FriendsIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={9} cy={8} r={3.2} stroke={color} strokeWidth={1.8} />
      <Path d="M3.5 19C3.5 16.2 6 14 9 14C12 14 14.5 16.2 14.5 19" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Circle cx={16.5} cy={9} r={2.6} stroke={color} strokeWidth={1.8} />
      <Path d="M16 14.2C18.6 14.2 20.5 16 20.5 18.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function SettingsIcon(props: IconProps) {
  const { size, color } = base(props);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 7H16M18.5 7H20M4 17H10M12.5 17H20" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Circle cx={17.2} cy={7} r={2} stroke={color} strokeWidth={1.8} />
      <Circle cx={11.2} cy={17} r={2} stroke={color} strokeWidth={1.8} />
    </Svg>
  );
}
