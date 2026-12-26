import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Pressable, type PressableProps, type ViewProps } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';

const ReducedMotion = createContext(false);
const easeOut = cubicBezier(0.23, 1, 0.32, 1);

export function MotionProvider({ children }: { children: ReactNode }) {
  const [reduced, setReduced] = useState(useReducedMotion());
  useEffect(() => {
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => subscription?.remove();
  }, []);
  return <ReducedMotion value={reduced}>{children}</ReducedMotion>;
}

export function useMotionReduced() {
  return use(ReducedMotion);
}

function entrance(scale: number, rise: number, duration: number) {
  return {
    animationName: {
      from: { opacity: 0, transform: [{ translateY: rise }, { scale }] },
      to: { opacity: 1, transform: [{ translateY: 0 }, { scale: 1 }] },
    },
    animationDuration: duration,
    animationTimingFunction: easeOut,
    animationFillMode: 'backwards' as const,
  };
}

const entrances = {
  badge: entrance(0.9, 0, 160),
  card: entrance(0.95, 10, 220),
  photo: entrance(0.92, 14, 280),
};

// Web stacks and steps within a single route have no native push transition.
export const pageEntrance = entrance(1, 12, 220);

export function PopIn({ variant = 'card', delay = 0, style, ...props }: ViewProps & {
  variant?: keyof typeof entrances; delay?: number;
}) {
  const reduced = useMotionReduced();
  return <Animated.View {...props} style={[style,
    !reduced && { ...entrances[variant], animationDelay: delay },
  ]} />;
}

const pressTransition = {
  transitionProperty: 'transform' as const,
  transitionDuration: 120,
  transitionTimingFunction: easeOut,
};

// Keep the hit area and keyboard focus ring fixed while the surface moves.
export function ScalePressable({ children, surfaceStyle, ...props }: Omit<PressableProps, 'children'> & {
  children: ReactNode; surfaceStyle: ViewProps['style'];
}) {
  const reduced = useMotionReduced();
  return <Pressable {...props}>
    {({ pressed }) => <Animated.View style={[surfaceStyle, !reduced && pressTransition,
      { transform: [{ scale: pressed && !reduced ? 0.97 : 1 }] },
      pressed && { opacity: 0.9 },
    ]}>{children}</Animated.View>}
  </Pressable>;
}
