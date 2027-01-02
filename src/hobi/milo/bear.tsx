import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Treat } from './art';
import type { Care } from './care';

type Reaction = Care | 'star';
const fur = '#733E29';
const dark = '#5E301D';
const ink = '#442215';
const cream = '#F9CDA2';
const scarves = ['#008578', '#D95234', '#7951AE', '#227AA5'];
const canvas = '0 0 300 300';

function Body({ level }: { level: number }) {
  const scarf = level >= 2 ? scarves[(level - 2) % scarves.length] : undefined;
  return <Svg width="100%" height="100%" viewBox={canvas}>
    <Path fill={fur} d="M96 87H204L205 104L209 142Q219 167 220 194V208Q220 235 209 264
      Q218 266 218 277Q218 286 206 286H172Q160 286 160 275L159 236H141L140 275
      Q140 286 128 286H94Q82 286 82 277Q82 266 91 264Q80 235 80 208V194Q81 167 91 142L95 104Z" />
    <Path fill="none" stroke={dark} strokeWidth="2.6" strokeLinecap="round"
      d="M91 142Q81 167 80 193M209 142Q219 167 220 193M122 230Q150 241 178 230
         M91 264Q101 260 114 264M186 264Q199 260 209 264" />
    <Path fill={cream} d="M123 119Q123 114 128 115Q150 122 172 115Q177 114 177 119V139
      A27 27 0 0 1 123 139Z" />
    {scarf && <G>
      <Path fill={scarf} d="M95 98Q150 112 205 98L207 111Q150 128 93 111Z" />
      <Path fill={scarf} d="M190 108Q209 119 209 145L197 139L188 148Q180 127 183 112Z" />
      <Circle cx="189" cy="114" r="10" fill="#FFCA58" />
      <Path fill={dark} d="M182 118L187 109L190 114L193 111L197 118Z" />
    </G>}
  </Svg>;
}

function Arm({ left = false }: { left?: boolean }) {
  return <Svg width="100%" height="100%" viewBox={canvas}>
    <G transform={left ? 'translate(300 0) scale(-1 1)' : undefined}>
      <Path fill={fur} d="M204 102C224 120 242 153 244 175Q246 196 221 194
        Q208 194 204 174L183 125Q176 100 204 102Z" />
    </G>
  </Svg>;
}

function Head({ happy }: { happy: boolean }) {
  return <Svg width="100%" height="100%" viewBox={canvas}>
    {[112, 188].map(x => <G key={x}>
      <Circle cx={x} cy="28" r="16" fill={fur} />
      <Circle cx={x} cy="29" r="10" fill={dark} />
    </G>)}
    <Path fill={fur} d="M95 95L98 51Q99 23 125 23H175Q201 23 202 51L205 95Q150 102 95 95" />
    <Path fill={cream} d="M98 51C109 32 138 32 144 54Q150 52 156 54C162 32 191 32 202 51
      L203.5 77Q184 93 161 78H139Q116 93 96.5 77Z" />
    <Ellipse cx="150" cy="85" rx="19" ry="16" fill={cream} />
    <Path fill={ink} d="M142 74Q139 70 150 70T158 74L153 80Q150 83 147 80Z" />
    <Path fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" d="M150 79V91" />
    {happy ? <G>
      <Path fill={ink} d="M137 86Q150 91 163 86Q162 98 150 98T137 86" />
      <Path fill="#F58E76" d="M142 96Q150 90 158 96Q150 101 142 96" />
    </G> : <Path stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" d="M138 86Q150 97 162 86" />}
  </Svg>;
}

function Eyes({ sleepy, reaction, moving }: { sleepy: boolean; reaction?: Reaction; moving: boolean }) {
  if (sleepy || reaction === 'feed' || reaction === 'pet') {
    return <Svg width="100%" height="100%" viewBox="0 0 300 42">
      <Path d={sleepy ? 'M116 21q10 10 20 0m28 0q10 10 20 0' : 'M116 24q10-13 20 0m28 0q10-13 20 0'}
        stroke={ink} strokeWidth="4" strokeLinecap="round" fill="none" />
    </Svg>;
  }
  return <>
    <Svg width="100%" height="100%" viewBox="0 0 300 42">
      <Rect x="114" y="5" width="24" height="32" rx="12" fill="white" />
      <Rect x="162" y="5" width="24" height="32" rx="12" fill="white" />
    </Svg>
    <Animated.View style={[StyleSheet.absoluteFill, moving && (reaction ? follow : glance)]}>
      <Svg width="100%" height="100%" viewBox="0 0 300 42">
        {[128, 172].map(x => <G key={x}>
          <Rect x={x - 6} y="11" width="12" height="20" rx="6" fill="#363330" />
          <Circle cx={x - 5} cy="15" r="3.5" fill="white" />
        </G>)}
      </Svg>
    </Animated.View>
  </>;
}

const breathe = {
  animationName: {
    from: { transform: [{ scaleY: 1 }] },
    to: { transform: [{ scaleY: 1.013 }] },
  }, animationDuration: 2050, animationIterationCount: 'infinite', animationDirection: 'alternate',
  animationTimingFunction: 'ease-in-out',
} as const;

const idle = {
  animationName: {
    '0%, 11%, 39%, 65%, 100%': { transform: [{ rotate: '0deg' }] },
    '22%, 29%': { transform: [{ rotate: '-3deg' }] },
    '76%': { transform: [{ rotate: '2deg' }] },
  }, animationDuration: 8000, animationIterationCount: 'infinite', animationTimingFunction: 'ease-in-out',
} as const;

const blink = {
  animationName: {
    '0%, 90%, 100%': { transform: [{ scaleY: 1 }] },
    '95%': { transform: [{ scaleY: 0.06 }] },
  }, animationDuration: 3600, animationIterationCount: 'infinite',
} as const;

const glance = {
  animationName: {
    '0%, 60%, 78%, 100%': { transform: [{ translateX: '0%' }] },
    '63%, 75%': { transform: [{ translateX: '1%' }] },
  }, animationDuration: 8000, animationIterationCount: 'infinite', animationTimingFunction: 'ease-in-out',
} as const;

const follow = {
  animationName: {
    '0%, 100%': { transform: [{ translateX: '0%' }, { translateY: '0%' }] },
    '12%, 60%': { transform: [{ translateX: '-1%' }, { translateY: '0%' }] },
    '38%, 81%': { transform: [{ translateX: '-1%' }, { translateY: '6%' }] },
  }, animationDuration: 1350,
} as const;

const wave = {
  animationName: {
    '0%, 12%, 39%, 100%': { transform: [{ rotate: '0deg' }] },
    '19%, 25%, 31%': { transform: [{ rotate: '-112deg' }] },
    '22%, 28%': { transform: [{ rotate: '-91deg' }] },
  }, animationDuration: 8000, animationIterationCount: 'infinite', animationTimingFunction: 'ease-in-out',
} as const;

const hop = {
  animationName: {
    '0%, 100%': { transform: [{ translateY: 0 }, { scaleY: 1 }] },
    '18%': { transform: [{ translateY: 0 }, { scaleY: 0.95 }] },
    '48%': { transform: [{ translateY: -9 }, { scaleY: 1 }] },
    '80%': { transform: [{ translateY: 0 }, { scaleY: 0.97 }] },
  }, animationDuration: 560, animationIterationCount: 2, animationTimingFunction: 'ease-in-out',
} as const;

const cheer = {
  animationName: {
    from: { transform: [{ rotate: '0deg' }] },
    '26%, 60%': { transform: [{ rotate: '-117deg' }] },
    to: { transform: [{ rotate: '0deg' }] },
  }, animationDuration: 1350, animationTimingFunction: 'ease-in-out',
} as const;

const nod = {
  animationName: {
    '0%, 100%': { transform: [{ rotate: '0deg' }, { translateY: 0 }] },
    '50%': { transform: [{ rotate: '3deg' }, { translateY: 3 }] },
  }, animationDuration: 470, animationIterationCount: 3, animationTimingFunction: 'ease-in-out',
} as const;

export function Bear({ size, level, active, sleepy, happy, reaction }: {
  size: number; level: number; active: boolean; sleepy?: boolean; happy?: boolean; reaction?: Reaction;
}) {
  const jump = reaction === 'play' || reaction === 'star';
  const resting = !!sleepy && !reaction;
  const moving = active && !resting;
  return <View aria-hidden pointerEvents="none" style={{ width: size, height: size }}>
    <View style={{ position: 'absolute', bottom: '2%', left: '22%', width: '56%', height: '6%',
      borderRadius: size, backgroundColor: '#166F6926' }} />
    <Animated.View style={[styles.grounded, active && jump && hop]}>
      <Animated.View style={[styles.grounded, active && !jump && breathe]}>
        <View style={StyleSheet.absoluteFill}><Arm left /></View>
        <Animated.View style={[styles.shoulder, moving && (jump ? cheer : !reaction && wave)]}>
          <Arm />
        </Animated.View>
        <View style={StyleSheet.absoluteFill}><Body level={level} /></View>
        <Animated.View style={[styles.neck, moving && (reaction && !jump ? nod : idle)]}>
          <Head happy={!!reaction || (!!happy && !resting)} />
          <Animated.View style={[styles.eyes, moving && !reaction && blink]}>
            <Eyes sleepy={resting} reaction={reaction} moving={moving} />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </Animated.View>
    {reaction && <Animated.View key={reaction} style={[{ position: 'absolute', top: '9%', left: '3%' },
      active && {
        animationName: reaction === 'feed' ? {
          from: { opacity: 0, transform: [{ translateX: 0 }, { translateY: 12 }, { scale: 0.4 }] },
          '30%': { opacity: 1, transform: [{ translateX: 0 }, { translateY: -4 }, { scale: 1 }] },
          '55%': { opacity: 1, transform: [{ translateX: 0 }, { translateY: -4 }, { scale: 1 }] },
          '86%': { opacity: 1, transform: [{ translateX: size * 0.37 }, { translateY: size * 0.12 }, { scale: 0.8 }] },
          to: { opacity: 0, transform: [{ translateX: size * 0.37 }, { translateY: size * 0.12 }, { scale: 0 }] },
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
      }]}><Treat size={size * 0.20} kind={reaction} /></Animated.View>}
  </View>;
}

// Pivots follow the feet, right shoulder, neck and eye line on the 300-unit canvas.
const styles = StyleSheet.create({
  grounded: { ...StyleSheet.absoluteFill, transformOrigin: '50% 95%' },
  shoulder: { ...StyleSheet.absoluteFill, transformOrigin: '66% 42%' },
  neck: { ...StyleSheet.absoluteFill, transformOrigin: '50% 34%' },
  eyes: { position: 'absolute', top: '13.67%', width: '100%', height: '14%' },
});
