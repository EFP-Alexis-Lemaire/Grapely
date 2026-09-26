import { Tabs } from 'expo-router';
import Svg, { Path, Circle } from 'react-native-svg';
import { Fonts } from '@/constants/fonts';

import { ColorValue } from 'react-native';

// ── Icônes SVG inline ─────────────────────────────────────────────────────────

function HomeIcon({ color }: { color: ColorValue }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path d="M3 12L12 3L21 12V21H15V15H9V21H3V12Z" stroke={color} strokeWidth={2} strokeLinejoin="round" />
    </Svg>
  );
}

function MemoIcon({ color }: { color: ColorValue }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path d="M4 4H14L20 10V20H4V4Z" stroke={color} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M14 4V10H20" stroke={color} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M8 13H16M8 17H13" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function ChatIcon({ color }: { color: ColorValue }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path d="M21 15C21 16.1 20.1 17 19 17H7L3 21V5C3 3.9 3.9 3 5 3H19C20.1 3 21 3.9 21 5V15Z" stroke={color} strokeWidth={2} strokeLinejoin="round" />
    </Svg>
  );
}

function ProfileIcon({ color }: { color: ColorValue }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={8} r={4} stroke={color} strokeWidth={2} />
      <Path d="M4 20C4 17 7.6 14 12 14C16.4 14 20 17 20 20" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

// ── Layout ────────────────────────────────────────────────────────────────────

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#8B0030',
        tabBarInactiveTintColor: '#9E8A8F',
        tabBarLabelStyle: {
          fontFamily: Fonts.bodyMedium,
          fontSize: 11,
          marginTop: 2,
        },
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E8D5DB',
          borderTopWidth: 1,
          height: 72,
          paddingBottom: 12,
          paddingTop: 8,
        },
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
        name="memo"
        options={{
          title: 'Mémos',
          tabBarIcon: ({ color }) => <MemoIcon color={color} />,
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
    </Tabs>
  );
}
