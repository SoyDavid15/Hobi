import { Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { useMotionReduced } from './motion';
import { c, s } from './ui';

const bounce = {
  animationDuration: 850,
  animationIterationCount: 'infinite' as const,
  animationTimingFunction: 'ease-in-out' as const,
};

function ball(y: number, xScale = 1, yScale = 1) {
  return { transform: [{ translateY: y }, { scaleX: xScale }, { scaleY: yScale }] };
}

const flight = {
  ...bounce,
  animationTimingFunction: 'linear' as const,
  animationName: {
    from: ball(-34), '22%': ball(-26), '44%': ball(-4, 0.94, 1.08),
    '50%': ball(4, 1.15, 0.8), '56%': ball(-4, 0.94, 1.08),
    '78%': ball(-26), to: ball(-34),
  },
};
const shadow = {
  ...bounce,
  animationName: {
    from: { opacity: 0.1, transform: [{ scaleX: 0.55 }] },
    '50%': { opacity: 0.24, transform: [{ scaleX: 1 }] },
    to: { opacity: 0.1, transform: [{ scaleX: 0.55 }] },
  },
};

export function LoadingBall({ label }: { label: string }) {
  const reduced = useMotionReduced();
  return <View accessible accessibilityRole="progressbar" accessibilityLabel={label}
    accessibilityLiveRegion="polite" aria-busy style={[s.center, { paddingVertical: 14, gap: 12 }]}>
    <View aria-hidden style={{ width: 62, height: 84, alignItems: 'center', justifyContent: 'flex-end' }}>
      <Animated.View style={[{ position: 'absolute', bottom: -2, width: 48, height: 7, borderRadius: 24,
        backgroundColor: c.teal, opacity: 0.18 }, !reduced && shadow]} />
      <Animated.View style={[{ width: 42, height: 42, borderRadius: 21, backgroundColor: c.coral,
        overflow: 'hidden' }, !reduced && flight]}>
        <View style={{ width: 37, height: 37, borderRadius: 19, backgroundColor: c.sun, top: -3, left: -2 }} />
        <View style={{ position: 'absolute', top: 7, left: 10, width: 10, height: 7, borderRadius: 5,
          backgroundColor: c.paper, transform: [{ rotate: '-32deg' }] }} />
      </Animated.View>
    </View>
    <Text style={{ color: c.teal, fontSize: 16, fontWeight: '600', textAlign: 'center' }}>{label}</Text>
  </View>;
}

const appear = {
  animationDuration: 520,
  animationTimingFunction: 'ease-out' as const,
  animationName: {
    from: { opacity: 0, transform: [{ scale: 0.3 }, { rotate: '-18deg' }] },
    '55%': { opacity: 1, transform: [{ scale: 1.12 }, { rotate: '8deg' }] },
    '80%': { opacity: 1, transform: [{ scale: 0.96 }, { rotate: '-3deg' }] },
    to: { opacity: 1, transform: [{ scale: 1 }, { rotate: '0deg' }] },
  },
};

export function HappyFace() {
  const reduced = useMotionReduced();
  return <Animated.View aria-hidden style={[{ alignSelf: 'center' }, !reduced && appear]}>
    <Svg width={112} height={88} viewBox="0 0 112 88">
      <Path d="M12 19L7 13M10 31L3 30M99 54L107 56M96 65L101 71" stroke={c.coral}
        strokeWidth={4} strokeLinecap="round" />
      <Circle cx={56} cy={44} r={39} fill={c.sun} />
      <Circle cx={32} cy={49} r={6} fill={c.coral} />
      <Circle cx={80} cy={49} r={6} fill={c.coral} />
      <Path d="M35 36Q41 24 47 36M65 36Q71 24 77 36M40 49C45 66 67 66 72 49"
        fill="none" stroke={c.ink} strokeWidth={4.5} strokeLinecap="round" />
    </Svg>
  </Animated.View>;
}
