import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import Svg, { Path, Circle } from 'react-native-svg';
import { Fonts } from '@/constants/fonts';
import { FLOATING_TAB_BAR_STYLE } from '@/constants/tabBarStyle';

import { ColorValue } from 'react-native';

// ── Icônes SVG inline ─────────────────────────────────────────────────────────

function HomeIcon({ color }: { color: ColorValue }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Path d="M3 12L12 3L21 12V21H15V15H9V21H3V12Z" stroke={color} strokeWidth={2} strokeLinejoin="round" />
    </Svg>
  );
}

function BookIcon({ color }: { color: ColorValue }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Path d="M4 5.5C4 4.5 4.8 4 5.8 4H20V18H5.8C4.8 18 4 18.5 4 19.5V5.5Z" stroke={color} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M4 19.5C4 20.5 4.8 21 5.8 21H20V18" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M9 8.5H15" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}
function ChatIcon({ color }: { color: ColorValue }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Path d="M21 15C21 16.1 20.1 17 19 17H7L3 21V5C3 3.9 3.9 3 5 3H19C20.1 3 21 3.9 21 5V15Z" stroke={color} strokeWidth={2} strokeLinejoin="round" />
    </Svg>
  );
}

function ProfileIcon({ color }: { color: ColorValue }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={8} r={4} stroke={color} strokeWidth={2} />
      <Path d="M4 20C4 17 7.6 14 12 14C16.4 14 20 17 20 20" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function ScanIcon({ color }: { color: ColorValue }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Path d="M4 8H7.5L9.5 5.5H14.5L16.5 8H20V19H4V8Z" stroke={color} strokeWidth={2} strokeLinejoin="round" />
      <Circle cx={12} cy={13.5} r={3.2} stroke={color} strokeWidth={2} />
    </Svg>
  );
}

// ── Layout ────────────────────────────────────────────────────────────────────

export default function TabsLayout() {
  return (
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: false,
          tabBarHideOnKeyboard: true,
          tabBarActiveTintColor: '#8B0030',
          tabBarInactiveTintColor: '#9E8A8F',
          tabBarBackground: () =>
            Platform.OS === 'ios' ? (
              <BlurView
                intensity={80}
                tint="light"
                style={{
                  flex: 1,
                  borderRadius: 30,
                  overflow: 'hidden',
                  backgroundColor: 'rgba(255,255,255,0.65)',
                }}
              />
            ) : undefined,
          tabBarStyle: FLOATING_TAB_BAR_STYLE,
        }}
      >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color }) => <HomeIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="lecons"
        options={{
          title: 'Leçons',
          tabBarIcon: ({ color }) => <BookIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="scan"
        options={{
          title: 'Scan',
          tabBarIcon: ({ color }) => <ScanIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Sommelier',
          tabBarIcon: ({ color }) => <ChatIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color }) => <ProfileIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="memo"
        options={{ href: null }}
      />
    </Tabs>
  );
}
