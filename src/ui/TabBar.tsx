import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { Icon, type IconName } from './Icon';
import { Mark } from './Mark';
import { Press } from './Press';
import { Txt } from './Txt';

export const TAB_H = 64;
const icons: Record<string, IconName> = { Play: 'road', Crew: 'group', Garage: 'garage' };

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { ui, narrow } = useTheme();
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: TAB_H + insets.bottom, paddingBottom: insets.bottom, backgroundColor: ui.card, borderTopWidth: 1, borderTopColor: ui.line, flexDirection: 'row', justifyContent: 'center' }}>
      <View style={{ width: narrow, flexDirection: 'row' }}>
      {state.routes.map((r, i) => {
        const on = state.index === i;
        return (
          <Press key={r.key} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={r.name} onPress={() => navigation.navigate(r.name)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
            {r.name === 'Crew' && <Mark id="crew" style={{ top: 9, bottom: 10, left: 14, right: 14 }} />}
            <Icon name={icons[r.name]} size={25} color={on ? ui.ink : ui.faint} stroke={on ? 2.7 : 2.2} />
            <Txt v="tiny" size={13} c={on ? ui.ink : ui.faint}>{r.name}</Txt>
            <View style={{ position: 'absolute', top: 0, width: 38, height: 5, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, backgroundColor: on ? sign.yellow : 'transparent' }} />
          </Press>
        );
      })}
      </View>
    </View>
  );
}
