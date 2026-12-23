import React from 'react';
import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { dayName, today, useApp, yesterday } from '../state/store';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { Icon } from './Icon';
import { Txt } from './Txt';

/** How long the streak is right now. Miss a day and it is gone. */
export const streakNow = (d: { last: string; streak: number }) => (d.last === today() || d.last === yesterday() ? d.streak : 0);

/** The last seven days of detours: a cone for each day you took it. */
export function Week() {
  const { ui, text } = useTheme();
  const daily = useApp((s) => s.daily);
  const n = streakNow(daily);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return { key: dayName(d), letter: 'SMTWTFS'[d.getDay()], today: i === 6 };
  });
  return (
    <View style={{ backgroundColor: ui.card, borderRadius: 20, padding: 16, gap: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Txt v="heading" size={19}>{n === 0 ? 'No streak yet' : n === 1 ? '1 day' : `${n} days in a row`}</Txt>
        {daily.best > 1 && <Txt v="small" soft>Best: {daily.best}</Txt>}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {days.map((d) => {
          const done = daily.days.includes(d.key);
          return (
            <View key={d.key} accessible accessibilityLabel={`${d.today ? 'Today' : d.key}: ${done ? 'done' : 'not done'}`} style={{ alignItems: 'center', gap: 4 }}>
              <View style={{ width: 38 * text, height: 42 * text, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: ui.bg, borderWidth: 2.5, borderColor: d.today ? sign.orange : 'transparent' }}>
                {done ? (
                  <Svg width={28 * text} height={30 * text} viewBox="0 0 28 30">
                    <Path d="M11 3 Q14 0 17 3 L23 25 H5 Z" fill={sign.orange} />
                    <Path d="M9.300 10 H18.700 L20 15 H8 Z M6.600 19.500 H21.400 L22.500 23 H5.500 Z" fill="#FFF" />
                    <Rect x={1} y={25} width={26} height={4.500} rx={2} fill={sign.orangeDeep} />
                  </Svg>
                ) : (
                  <Icon name="minus" size={16} color={ui.faint} />
                )}
              </View>
              <Txt v="tiny" soft>{d.letter}</Txt>
            </View>
          );
        })}
      </View>
    </View>
  );
}
