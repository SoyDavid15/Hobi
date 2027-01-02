import Svg, { Circle, G, Path } from 'react-native-svg';
import type { Care } from './care';

export function Treat({ kind, size = 32 }: { kind: Care | 'star'; size?: number }) {
  return <Svg width={size} height={size} viewBox="0 0 40 40">
    {kind === 'feed' && <G transform="rotate(14 20 20)">
      <Path fill="#FF5247" d="M4 18Q3 8 20 8Q37 8 36 18C35 28 25 38 20 38S5 28 4 18" />
      <Path fill="#208257" d="M20 9Q20 2 29 1Q24 5 24 9Q32 6 36 12Q29 11 25 13Q27 15 26 19L19 14Q14 18 10 17L13 12L4 11Q7 6 16 8L13 2Q18 2 20 9" />
      <Path d="M10 20v1m9-2v1m10 0v1m-14 5v1m9-1v1m-5 4v1" stroke="#FFEC9A" strokeWidth="2.6" strokeLinecap="round" />
    </G>}
    {kind === 'play' && <G transform="rotate(-26 20 20)">
      <Circle cx="20" cy="20" r="18" fill="#26ACEB" />
      <Path fill="#FFF6D6" d="M22 2.1Q7 18 20 38Q-2 19 17 2.3Z" />
      <Path fill="#FFAC33" d="M23 2.3Q30 17 38 20Q38 29 30 35Q24 26 23 2.3" />
      <Path fill="#FF6D4D" d="M10 5Q2 17 8 33Q-6 18 10 5" />
    </G>}
    {kind === 'pet' && <G>
      <Path fill="#FF5875" d="M20 36C-14 16 8 -5 20 9C32 -5 54 16 20 36" />
    </G>}
    {kind === 'star' && <G>
      <Path fill="#FFCD3C" d="M16 5Q20-2 24 5L27 11L34 12Q41 13 35 19L30 23L31 30Q32 36 26 33L20 30L14 33Q8 36 9 30L10 23L5 19Q-1 13 6 12L13 11Z" />
    </G>}
  </Svg>;
}
