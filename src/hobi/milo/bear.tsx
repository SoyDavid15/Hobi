import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Treat } from './art';
import type { Care } from './care';

type Reaction = Care | 'star';
const fur = '#97522F';
const dark = '#71391F';
const ink = '#342629';
const cream = '#FFCA82';
const scarves = ['#00B69C', '#FF6041', '#9464DC', '#229BE8'];

function Body({ level }: { level: number }) {
  const scarf = scarves[(level - 1) % scarves.length];
  return <Svg width="100%" height="100%" viewBox="0 0 240 240">
    <Rect x="64" y="204" width="43" height="28" rx="14" fill={dark} />
    <Rect x="133" y="204" width="43" height="28" rx="14" fill={dark} />
    <Path fill={fur} d="M45 98H195L201 159C206 204 168 220 120 220S34 204 39 159Z" />
    <Path fill={scarf} d="M62 147Q120 163 178 147L177 158L128 180Q120 184 112 180L63 158Z" />
    <Path fill="#BF7744" d="M95 188h20a10 10 0 0 1-20 0m30 0h20a10 10 0 0 1-20 0m-15 13h20a10 10 0 0 1-20 0" />
  </Svg>;
}

function Head({ happy, level }: { happy: boolean; level: number }) {
  return <Svg width="100%" height="100%" viewBox="0 0 240 240">
    {[59, 181].map(x => <G key={x}>
      <Circle cx={x} cy="45" r="31" fill={fur} />
      <Circle cx={x} cy="45" r="17" fill={dark} />
    </G>)}
    <Path fill={fur} d="M38 105C38 49 67 27 120 27S202 49 202 105V123Q202 155 120 155T38 123Z" />
    <Path fill={cream} d="M120 70C100 47 54 50 54 89V99Q54 132 90 132Q99 148 120 148T150 132Q186 132 186 99V89C186 50 140 47 120 70Z" />
    <Path fill={ink} d="M105 112Q105 106 120 106T135 112C135 117 126 124 120 124S105 117 105 112" />
    {happy ? <G>
      <Path fill={ink} d="M104 129Q103 127 107 127H133Q137 127 136 129C132 150 108 150 104 129" />
      <Path fill="#FF7061" d="M109 139Q120 132 131 139Q120 151 109 139" />
    </G> : <Path stroke={ink} strokeWidth="5" strokeLinecap="round" fill="none" d="M109 130Q120 141 131 130" />}
    {level >= 2 && <G transform="translate(177 46)">
      {[0, 72, 144, 216, 288].map(a => <Ellipse key={a} cy="-9" rx="7" ry="10" transform={`rotate(${a})`} fill="white" />)}
      <Circle r="7" fill="#FFBC20" />
    </G>}
  </Svg>;
}

function Eyes({ closed, sleepy }: { closed: boolean; sleepy: boolean }) {
  return <Svg width="100%" height="100%" viewBox="0 0 240 60">
    {[88, 152].map(x => <G key={x} transform={`translate(${x} 30)`}>
      {closed || sleepy ? <Path d={sleepy ? 'M-15 0Q0 16 15 0' : 'M-15 4Q0-17 15 4'}
        stroke={ink} strokeWidth="8" strokeLinecap="round" fill="none" /> : <>
        <Rect x="-23" y="-29" width="46" height="58" rx="23" fill="white" />
        <G transform={`translate(${x < 120 ? 4 : -4} 0)`}>
          <Rect x="-11" y="-17" width="22" height="34" rx="11" fill={ink} />
          <Circle cx="-9" cy="-9" r="6" fill="white" />
        </G>
      </>}
    </G>)}
  </Svg>;
}

function Paw({ raised }: { raised: boolean }) {
  return <Svg width="100%" height="100%" viewBox="0 0 240 240">
    <Path fill={dark} d={raised
      ? 'M177 142L208 114C223 100 237 114 233 133Q226 173 184 183Z'
      : 'M57 115L12 165C0 181 12 193 31 187Q51 181 65 157Z'} />
  </Svg>;
}

const idle = {
  animationName: {
    from: { transform: [{ translateY: 0 }, { rotate: '-3deg' }] },
    to: { transform: [{ translateY: -3 }, { rotate: '3deg' }] },
  }, animationDuration: 1900, animationIterationCount: 'infinite', animationDirection: 'alternate',
  animationTimingFunction: 'ease-in-out',
} as const;
const blink = {
  animationName: {
    '0%, 90%, 100%': { transform: [{ scaleY: 1 }] }, '95%': { transform: [{ scaleY: 0.06 }] },
  }, animationDuration: 3700, animationIterationCount: 'infinite',
} as const;
const wave = {
  animationName: {
    '0%, 60%, 100%': { transform: [{ rotate: '0deg' }] },
    '70%, 90%': { transform: [{ rotate: '22deg' }] },
    '80%': { transform: [{ rotate: '-6deg' }] },
  }, animationDuration: 3400, animationIterationCount: 'infinite',
} as const;
const hop = {
  animationName: {
    from: { transform: [{ translateY: 0 }, { scaleY: 1 }] },
    '18%': { transform: [{ translateY: 4 }, { scaleY: 0.93 }] },
    '48%': { transform: [{ translateY: -11 }, { scaleY: 1.05 }] },
    '80%': { transform: [{ translateY: 3 }, { scaleY: 0.96 }] },
    to: { transform: [{ translateY: 0 }, { scaleY: 1 }] },
  }, animationDuration: 560, animationIterationCount: 2,
} as const;
const nod = {
  animationName: {
    '0%, 100%': { transform: [{ rotate: '-5deg' }, { translateY: 0 }] },
    '50%': { transform: [{ rotate: '5deg' }, { translateY: 5 }] },
  }, animationDuration: 430, animationIterationCount: 3,
} as const;

export function Bear({ size, level, active, sleepy, happy, reaction }: {
  size: number; level: number; active: boolean; sleepy?: boolean; happy?: boolean; reaction?: Reaction;
}) {
  const jump = reaction === 'play' || reaction === 'star';
  const resting = !!sleepy && !reaction;
  return <View aria-hidden pointerEvents="none" style={{ width: size, height: size }}>
    <View style={{ position: 'absolute', bottom: '1%', left: '20%', width: '60%', height: '7%',
      borderRadius: size, backgroundColor: '#166F6926' }} />
    <Animated.View style={[StyleSheet.absoluteFill, active && jump && hop]}>
      <View style={StyleSheet.absoluteFill}><Paw raised={false} /></View>
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: '78% 65%' }, resting ? { transform: [{ rotate: '67deg' }] } : active && wave]}>
        <Paw raised />
      </Animated.View>
      <Body level={level} />
      <Animated.View style={[StyleSheet.absoluteFill, active && (reaction && !jump ? nod : idle)]}>
        <Head happy={!!reaction || (!!happy && !resting)} level={level} />
        <Animated.View style={[{ position: 'absolute', top: '26.25%', width: '100%', height: '25%' },
          active && !reaction && !resting && blink]}>
          <Eyes closed={!!reaction && !jump} sleepy={resting} />
        </Animated.View>
      </Animated.View>
    </Animated.View>
    {reaction && <Animated.View key={reaction} style={[{ position: 'absolute', top: '23%', left: '-8%' },
      active && {
        animationName: reaction === 'feed' ? {
          from: { opacity: 0, transform: [{ translateX: 0 }, { translateY: 12 }, { scale: 0.4 }] },
          '30%': { opacity: 1, transform: [{ translateX: 0 }, { translateY: -4 }, { scale: 1 }] },
          '55%': { opacity: 1, transform: [{ translateX: 0 }, { translateY: -4 }, { scale: 1 }] },
          '86%': { opacity: 1, transform: [{ translateX: size * 0.47 }, { translateY: size * 0.23 }, { scale: 0.8 }] },
          to: { opacity: 0, transform: [{ translateX: size * 0.47 }, { translateY: size * 0.23 }, { scale: 0 }] },
        } : reaction === 'play' ? {
          from: { opacity: 0, transform: [{ translateY: 0 }, { rotate: '0deg' }] },
          '12%': { opacity: 1, transform: [{ translateY: 0 }, { rotate: '45deg' }] },
          '38%': { opacity: 1, transform: [{ translateY: size * 0.48 }, { rotate: '120deg' }] },
          '60%': { opacity: 1, transform: [{ translateY: size * 0.1 }, { rotate: '180deg' }] },
          '81%': { opacity: 1, transform: [{ translateY: size * 0.48 }, { rotate: '240deg' }] },
          to: { opacity: 0, transform: [{ translateY: size * 0.28 }, { rotate: '300deg' }] },
        } : {
          from: { opacity: 0, transform: [{ translateY: 28 }, { scale: 0.3 }] },
          '25%': { opacity: 1, transform: [{ translateY: 0 }, { scale: 1.1 }] },
          '70%': { opacity: 1, transform: [{ translateY: -10 }, { scale: 1 }] },
          to: { opacity: 0, transform: [{ translateY: -25 }, { scale: 0.7 }] },
        }, animationDuration: 1350, animationFillMode: 'both',
      }]}><Treat size={size * 0.22} kind={reaction} /></Animated.View>}
  </View>;
}
