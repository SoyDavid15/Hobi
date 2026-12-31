import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { Care } from './care';

export function Treat({ kind, size = 32 }: { kind: Care | 'star'; size?: number }) {
  return <Svg width={size} height={size} viewBox="0 0 40 40">
    {kind === 'feed' && <G transform="rotate(14 20 20)">
      <Path fill="#DC3546" d="M4 18Q3 8 20 8Q37 8 36 18C35 28 25 38 20 38S5 28 4 18" />
      <Path fill="#FF6151" d="M4 18Q3 8 20 8Q32 8 32 16C31 26 23 33 15 35Q6 29 4 18" />
      <Path fill="#208257" d="M20 9Q20 2 29 1Q24 5 24 9Q32 6 36 12Q29 11 25 13Q27 15 26 19L19 14Q14 18 10 17L13 12L4 11Q7 6 16 8L13 2Q18 2 20 9" />
      <Path fill="#69BA4A" d="M6 10Q10 6 17 9L14 3Q19 3 20 9Q26 7 31 10Q22 10 16 14L17 11Z" />
      <Path d="M10 20v1m9-2v1m10 0v1m-14 5v1m9-1v1m-5 4v1" stroke="#FFEC9A" strokeWidth="2.6" strokeLinecap="round" />
    </G>}
    {kind === 'play' && <G transform="rotate(-26 20 20)">
      <Circle cx="20" cy="20" r="18" fill="#258DC1" />
      <Path d="M3 14A18 18 0 0 1 37 14Q36 29 20 33Q4 30 3 14" fill="#55C9EA" />
      <Path fill="#FFF6D6" d="M22 2.1Q7 18 20 38Q-2 19 17 2.3Z" />
      <Path fill="#FFAC33" d="M23 2.3Q30 17 38 20Q38 29 30 35Q24 26 23 2.3" />
      <Path fill="#FF6D4D" d="M10 5Q2 17 8 33Q-6 18 10 5" />
      <Ellipse cx="13" cy="9" rx="4" ry="2.3" fill="white" />
    </G>}
    {kind === 'pet' && <G>
      <Path fill="#DE4267" d="M20 36C-14 16 8 -5 20 9C32 -5 54 16 20 36" />
      <Path fill="#FF7185" d="M17 32C-11 13 9 -4 20 9Q26 2 33 6Q39 19 17 32" />
      <Path d="M9 15Q9 11 13 11" stroke="#FFDDD9" strokeWidth="3.3" strokeLinecap="round" fill="none" />
    </G>}
    {kind === 'star' && <G>
      <Path fill="#EF9324" d="M16 6Q20-1 24 6L27 12L34 13Q42 14 36 20L31 25L32 33Q33 40 26 36L20 33L14 36Q7 40 8 33L9 25L4 20Q-2 14 6 13L13 12Z" />
      <Path fill="#FFCD3C" d="M16 5Q20-2 24 5L27 11L34 12Q41 13 35 19L30 23L31 30Q32 36 26 33L20 30L14 33Q8 36 9 30L10 23L5 19Q-1 13 6 12L13 11Z" />
      <Path stroke="#FFF4AE" d="M16 13L19 7" strokeWidth="3" strokeLinecap="round" />
    </G>}
  </Svg>;
}

function Flower({ x, y, pink }: { x: number; y: number; pink?: boolean }) {
  return <G transform={`translate(${x} ${y})`}>
    {[0, 72, 144, 216, 288].map(angle => <Ellipse key={angle} cy="-4" rx="3" ry="4.6"
      fill={pink ? '#FF8166' : '#FFFDF0'} transform={`rotate(${angle})`} />)}
    <Circle r="3.5" fill="#FFBF34" />
  </G>;
}

// The distant ridges, trees and foreground plants frame an open clearing.
export function Andes() {
  return <Svg width="100%" height="100%" viewBox="0 0 360 240" preserveAspectRatio="none">
    <Defs>
      <LinearGradient id="miloSky" x1="0%" y1="0%" x2="0%" y2="75%">
        <Stop offset="0" stopColor="#91DAE8" />
        <Stop offset="0.74" stopColor="#D0F1DF" />
        <Stop offset="1" stopColor="#FFF2BF" />
      </LinearGradient>
    </Defs>
    <Rect width="360" height="240" fill="url(#miloSky)" />
    <Circle cx="302" cy="66" r="33" fill="#FFF2AB" opacity=".6" />
    <Circle cx="302" cy="66" r="26" fill="#FFD562" />
    <Path fill="#FAFFEB" d="M-8 84Q-8 73 9 74C12 53 44 50 51 71Q67 66 71 79Q91 77 92 87H-8ZM260 87Q262 78 277 79Q283 65 302 74Q311 50 333 66Q348 58 363 76V89Z" />
    <Path d="M82 69q5-1 9 4q1-6 7-7m9 12q4 0 6 3q2-4 6-5" stroke="#58ACAD" fill="none" strokeLinecap="round" strokeWidth="2.4" />
    <Path fill="#82C9BE" d="M0 135L57 96Q65 90 73 96L116 128L189 80Q195 76 204 83L249 124L287 102Q297 96 306 104L360 140V200H0Z" />
    <Path fill="#B5E5CE" d="M28 116L57 96Q65 90 73 96L95 112L76 106L68 112L60 105L44 116L43 109ZM264 115L287 102Q297 96 306 104L321 117L304 111L292 117L285 110Z" />
    <Path fill="#4CAD99" d="M0 106Q55 116 137 174L221 176Q275 128 360 106V205H0Z" />
    {[[-4, 93, 1.4], [29, 119, 1], [76, 135, 0.8], [265, 135, 0.7], [318, 106, 1.2], [353, 90, 1.5]].map(([x, y, scale]) =>
      <G key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
        <Path fill="#278E82" d="M-18 33L-4 3Q0-4 4 3L18 33L11 32L24 55H-24L-11 32Z" />
        <Path fill="#20796F" d="M0 1L4 3L18 33L11 32L24 55H0Z" />
      </G>)}
    <Path fill="#7AC66C" d="M0 145Q77 149 183 179Q293 135 360 144V240H0Z" />
    <Path fill="#ABDA70" d="M0 200Q170 145 360 195V240H0Z" />
    <Path fill="#C8E97D" d="M26 225Q113 178 284 194Q319 199 360 217V240H0Z" />
    <Path stroke="#81BC59" strokeWidth="3" strokeLinecap="round" d="M83 213l-4-4m10 4 3-6m177 19 2-5m5 6 4-4M249 188l3-3" />
    {[false, true].map(right => <G key={String(right)} transform={right ? 'translate(360 5) scale(-1 1)' : undefined}>
      <Path fill="#2B9564" d="M0 157Q17 156 23 181Q31 151 44 158Q54 165 35 195Q72 167 73 189Q74 201 47 210L0 227Z" />
      <Path fill="#147661" d="M0 173Q18 182 27 213Q51 184 57 201Q60 214 43 221Q80 207 91 240H0Z" />
      <Path fill="#4ABA65" d="M0 211Q18 188 39 220Q45 207 59 216Q72 220 66 240H0Z" />
      <Path fill="#92D359" d="M0 234Q15 211 34 236Q53 221 60 240H0Z" />
      <Flower x={right ? 40 : 19} y={right ? 200 : 193} pink={!right} />
      <Flower x={right ? 14 : 51} y={right ? 183 : 212} pink={right} />
      <Circle cx="69" cy="227" r="3.5" fill="#FFD447" />
    </G>)}
  </Svg>;
}
