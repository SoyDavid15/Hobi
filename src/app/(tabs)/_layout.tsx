import { Tabs } from 'expo-router';
import { ChartNoAxesColumn, House, UserRound, UsersRound } from 'lucide-react-native';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMotionReduced } from '@/hobi/motion';
import { c, s } from '@/hobi/ui';

const sections = [
  ['index', 'Hoy', House],
  ['amigos', 'Amigos', UsersRound], ['progreso', 'Progreso', ChartNoAxesColumn], ['perfil', 'Perfil', UserRound],
] as const;

export default function Navigation() {
  const { bottom } = useSafeAreaInsets();
  const reduced = useMotionReduced();
  return <Tabs screenOptions={{
    animation: reduced ? 'none' : 'fade',
    sceneStyle: { backgroundColor: c.cream },
    headerShown: false, tabBarHideOnKeyboard: true, tabBarActiveTintColor: c.teal,
    tabBarInactiveTintColor: c.muted, tabBarLabelPosition: 'below-icon',
    tabBarStyle: { backgroundColor: c.paper, borderTopColor: c.line, height: 71 + bottom, paddingTop: 5, paddingBottom: bottom + 7 },
    tabBarLabelStyle: { fontFamily: 'JakartaBold', fontSize: 12, marginTop: 2 },
  }}>
    {sections.map(([name, title, Icon]) => <Tabs.Screen key={name} name={name} options={{
      title, tabBarIcon: ({ focused, color }) => <View style={[s.center, {
        width: 55, height: 32, borderRadius: 22, backgroundColor: focused ? c.mist : 'transparent',
      }]}><Icon size={21} color={color} strokeWidth={focused ? 2.6 : 2} /></View>,
    }} />)}
    <Tabs.Screen name="retos" options={{ href: null }} />
  </Tabs>;
}
