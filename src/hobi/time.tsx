import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Clock3 } from 'lucide-react-native';
import { Pressable } from 'react-native';
import { c, s, T } from './ui';

export type TimeProps = { label: string; value: string; onChange: (value: string) => void; disabled?: boolean };
export function Time({ label, value, onChange, disabled }: TimeProps) {
  const date = new Date();
  const [hour, minutes] = value.split(':').map(Number);
  date.setHours(hour, minutes, 0, 0);
  const select = (_: unknown, selected: Date) => onChange(selected.toTimeString().slice(0, 5));
  if (process.env.EXPO_OS === 'ios') {
    return <DateTimePicker mode="time" display="compact" accessibilityLabel={label}
      value={date} disabled={disabled} onValueChange={select} />;
  }
  return <Pressable accessibilityRole="button" accessibilityLabel={label + ', ' + value} disabled={disabled}
    style={[s.row, { minHeight: 48 }]}
    onPress={() => DateTimePickerAndroid.open({ mode: 'time', value: date, onValueChange: select })}>
    <Clock3 aria-hidden size={18} color={c.blue} /><T bold color={c.blue}>{value}</T>
  </Pressable>;
}
