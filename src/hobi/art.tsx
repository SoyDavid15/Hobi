import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { c } from './ui';

export function Landscape() {
  return <Svg viewBox="0 0 360 231" width="100%" height="100%">
    <Rect width="360" height="231" rx="30" fill={c.teal} />
    <Circle cx="261" cy="93" r="65" fill={c.sun} />
    <Path fill="#FFAC48" d="M198 109h126a65 65 0 0 1-126 0" />
    <Path fill={c.coral} d="M95 231Q200 105 360 130V201Q360 231 330 231Z" />
    <Path fill={c.blue} d="M0 125Q122 96 287 231H30Q0 231 0 201Z" />
    <Path fill="#25818A" d="M0 192Q121 143 237 231H30Q0 231 0 201Z" />
    <Path fill="#103945" d="M132 231Q248 160 360 178V201Q360 231 330 231Z" />
    <Path d="M220 65q8 -2 14 5q2 -10 11 -13M270 83q7 -3 12 4q1 -8 10 -11" stroke={c.teal} strokeWidth="3" strokeLinecap="round" fill="none" />
    <Path fill={c.paper} d="M75 28q1 14 13 15q-12 1-13 15q-1-14-13-15q12-1 13-15M293 159q1 10 10 11q-9 1-10 11q-1-10-10-11q9-1 10-11" />
    <Circle cx="51" cy="83" r="3.5" fill={c.sun} /><Circle cx="152" cy="31" r="3" fill={c.coral} />
    <G transform="rotate(-11 155 125)">
      <Path d="M96 108C16 89 19 178 98 164" stroke="#092E37" fill="none" strokeWidth="8" />
      <Rect x="87" y="76" width="30" height="16" rx="5" fill={c.coral} />
      <Path d="M125 95L139 69Q141 65 147 65H185Q191 65 193 69L205 95" fill={c.cream} />
      <Rect x="76" y="89" width="156" height="100" rx="16" fill="#082E39" />
      <Rect x="76" y="85" width="156" height="98" rx="15" fill={c.paper} />
      <Rect x="76" y="111" width="156" height="57" fill={c.coral} />
      <Rect x="145" y="74" width="40" height="9" rx="3" fill={c.teal} />
      <Rect x="199" y="93" width="22" height="10" rx="3" fill={c.teal} />
      <Circle cx="94" cy="99" r="5" fill={c.sun} />
      <Circle cx="163" cy="137" r="44" fill="#CA573B" />
      <Circle cx="163" cy="133" r="44" fill={c.teal} />
      <Circle cx="163" cy="133" r="36" fill={c.mist} />
      <Circle cx="163" cy="133" r="30" fill="#0A3039" />
      <Circle cx="163" cy="133" r="20" fill={c.blue} />
      <Circle cx="173" cy="123" r="8" fill={c.paper} />
      <Circle cx="151" cy="144" r="4" fill={c.mist} />
    </G>
  </Svg>;
}
