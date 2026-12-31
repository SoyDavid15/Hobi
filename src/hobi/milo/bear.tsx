import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { Treat } from './art';
import type { Care } from './care';

type Reaction = Care | 'star';
const cocoa = '#603426';
const caramel = '#955033';
const coffee = '#42231F';
const vanilla = '#FFE5AD';
const scarves = ['#079E99', '#F65A42', '#8960CC', '#2D84D7'];

function Body({ level }: { level: number }) {
  const scarf = scarves[(level - 1) % scarves.length];
  return <Svg width="100%" height="100%" viewBox="0 0 240 240">
    <Path fill={coffee} d="M56 184Q55 131 120 130Q185 131 184 185Q188 228 120 228Q52 228 56 184" />
    <Ellipse cx="120" cy="181" rx="57" ry="42" fill={cocoa} />
    <Ellipse cx="120" cy="191" rx="35" ry="29" fill="#C17747" />
    <Path fill="#FFCF8B" d="M91 182Q95 162 120 162Q145 162 149 182Q135 177 120 194Q105 177 91 182" />
    <Path fill={scarf} d="M77 141Q48 128 42 145Q62 162 77 155Q54 159 50 177Q72 179 87 153" />
    <Path fill={scarf} d="M65 131H175Q179 148 166 155L129 178Q120 184 111 178L74 155Q61 147 65 131" />
    <Path fill="#281E29" opacity=".17" d="M66 141H174L171 150Q120 178 69 150" />
    <Circle cx="120" cy="166" r="10" fill="#EA8628" />
    <Circle cx="120" cy="164.5" r="9.5" fill="#FFCD40" />
    <Path d="M120 158L122 162L127 163L123 166L124 171L120 169L116 171L117 166L113 163L118 162Z" fill="#FFF7CF" />
    {[false, true].map(right => <G key={String(right)} transform={right ? 'translate(240 0) scale(-1 1)' : undefined}>
      <G transform="rotate(-24 72 205)">
        <Ellipse cx="72" cy="205" rx="27" ry="29" fill={coffee} />
        <Ellipse cx="72" cy="202" rx="25" ry="27" fill="#77412E" />
        <Ellipse cx="72" cy="210" rx="14" ry="11" fill={coffee} />
        <Circle cx="60" cy="194" r="4.5" fill={coffee} />
        <Circle cx="72" cy="190" r="5" fill={coffee} />
        <Circle cx="84" cy="194" r="4.5" fill={coffee} />
      </G>
    </G>)}
  </Svg>;
}

function Head({ happy, level }: { happy: boolean; level: number }) {
  return <Svg width="100%" height="100%" viewBox="0 0 240 240">
    {[51, 189].map(x => <G key={x}>
      <Circle cx={x} cy="55" r="29" fill={cocoa} />
      <Circle cx={x} cy="52" r="26" fill={caramel} />
      <Circle cx={x} cy="55" r="18" fill="#51291F" />
      <Circle cx={x} cy="59" r="15" fill="#DA875D" />
    </G>)}
    <Path fill={cocoa} d="M120 25C69 25 42 49 36 88C24 137 58 157 120 157S216 137 204 88C198 49 171 25 120 25" />
    <Path fill="#84462E" d="M120 25C69 25 42 49 36 88C31 124 62 147 120 147S209 124 204 88C198 49 171 25 120 25" />
    <Path fill={caramel} d="M43 67Q62 31 101 27Q97 22 90 20Q107 12 119 22Q122 13 136 11L132 23Q149 18 158 27L146 30Q181 37 196 69Q166 43 120 46Q70 42 43 67" />
    <Path fill="#B2643F" d="M94 20Q110 15 119 25L108 24ZM121 26Q125 16 135 13L129 23Z" />
    {[false, true].map(right => <G key={String(right)} transform={right ? 'translate(240 0) scale(-1 1)' : undefined}>
      <Path fill={vanilla} d="M122 88Q107 59 85 60C40 59 35 123 74 131Q99 137 123 116Z" />
      <Path fill={cocoa} d="M114 96C109 63 65 60 59 92C53 123 94 132 111 112Z" />
      <Path stroke={coffee} strokeWidth="7" strokeLinecap="round" fill="none" d="M71 58Q79 51 90 53" />
      <Ellipse cx="55" cy="123" rx="10" ry="6" fill="#F58A73" />
    </G>)}
    <Path fill={vanilla} d="M120 102C99 102 82 115 82 132Q84 152 120 152Q156 152 158 132C158 115 141 102 120 102" />
    <Path d="M104 115Q104 109 120 109T136 115Q136 122 120 126Q104 122 104 115" fill="#301D20" />
    <Ellipse cx="115" cy="113.5" rx="5" ry="2" fill="#76504B" />
    {happy ? <G>
      <Path fill="#482224" d="M102 129Q120 133 138 129Q135 149 120 149Q105 149 102 129" />
      <Path fill="#FF776A" d="M108 143Q119 135 132 143Q120 155 108 143" />
    </G> : <Path stroke="#492721" strokeWidth="4" strokeLinecap="round" fill="none" d="M120 124V130Q112 140 104 131M120 130Q128 140 136 131" />}
    {level >= 2 && <G transform="translate(178 48)">
      {[0, 72, 144, 216, 288].map(a => <Ellipse key={a} cy="-9" rx="6.5" ry="10" transform={`rotate(${a})`} fill="#FFFCED" />)}
      <Circle r="7" fill="#FFBF28" />
    </G>}
  </Svg>;
}

function Eyes({ closed, sleepy }: { closed: boolean; sleepy: boolean }) {
  return <Svg width="100%" height="100%" viewBox="0 0 240 48">
    {[87, 153].map(x => <G key={x} transform={`translate(${x} 24)`}>
      {closed || sleepy ? <Path d={sleepy ? 'M-13 0Q0 13 13 0' : 'M-13 3Q0-15 13 3'}
        stroke="#271B1E" strokeWidth="7" strokeLinecap="round" fill="none" /> : <>
        <Ellipse rx="20" ry="22" fill="#FFFEF7" />
        <G transform={`translate(${x < 120 ? 4 : -4} 1)`}>
          <Ellipse rx="14.5" ry="18" fill="#2A1B1E" />
          <Path d="M-10 10Q0 15 10 10Q1 23-10 10" fill="#74422B" />
          <Circle cx="-5" cy="-8" r="5" fill="white" />
          <Circle cx="6" cy="2" r="2.4" fill="white" />
        </G>
      </>}
    </G>)}
  </Svg>;
}

function Paw({ raised }: { raised: boolean }) {
  return <Svg width="100%" height="100%" viewBox="0 0 240 240">
    {raised ? <G transform="rotate(20 192 148)">
      <Path fill="#6B3727" d="M171 151Q170 123 192 123Q215 123 213 151L210 178Q207 197 191 197Q166 197 171 173Z" />
      <Ellipse cx="192" cy="152" rx="11" ry="9" fill="#E8A077" />
      <Circle cx="181" cy="140" r="4" fill="#E8A077" />
      <Circle cx="191" cy="135" r="4.5" fill="#E8A077" />
      <Circle cx="202" cy="139" r="4" fill="#E8A077" />
    </G> : <Path d="M65 149Q35 139 29 173Q25 198 46 198Q63 198 62 182L72 158Z" fill={cocoa} />}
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
    <View style={{ position: 'absolute', bottom: '1%', left: '12%', width: '76%', height: '10%',
      borderRadius: size, backgroundColor: '#35693D4D' }} />
    <Animated.View style={[StyleSheet.absoluteFill, active && jump && hop]}>
      <Body level={level} />
      <View style={StyleSheet.absoluteFill}><Paw raised={false} /></View>
      <Animated.View style={[StyleSheet.absoluteFill, active && (reaction && !jump ? nod : idle)]}>
        <Head happy={!!reaction || (!!happy && !resting)} level={level} />
        <Animated.View style={[{ position: 'absolute', top: '30%', width: '100%', height: '20%' },
          active && !reaction && !resting && blink]}>
          <Eyes closed={!!reaction && !jump} sleepy={resting} />
        </Animated.View>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: '76% 75%' }, active && !resting && wave]}>
        <Paw raised />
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
