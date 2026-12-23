import React from 'react';
import { View } from 'react-native';
import { GameSign } from '../art/GameSign';
import { gameById, openGame, signposts, type GameId } from '../content/games';
import { go, home } from '../nav';
import { useSurprise, useTour } from '../state/tour';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Press } from '../ui/Press';
import { Screen } from '../ui/Screen';
import { Txt } from '../ui/Txt';

/** Every game as a plain list, for anyone who would rather read than scroll down the road. */
export function Games() {
  return (
    <Screen
      title="All games"
      footer={<Button label="Surprise me" icon="shuffle" onPress={() => { home(); useSurprise.getState().ask(); }} />}
    >
      <Rows ids={['mix', 'daily']} />
      {signposts.map((g) => (
        <View key={g.title} style={{ gap: 8 }}>
          <View style={{ paddingLeft: 4, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <Txt v="heading" size={20} accessibilityRole="header">{g.title}</Txt>
            {g.free && <Txt v="small" soft style={{ paddingRight: 4 }}>Always free</Txt>}
          </View>
          <Rows ids={g.ids} />
        </View>
      ))}
      <Press onPress={() => { home(); useTour.getState().start(); }} style={{ height: 48, alignItems: 'center', justifyContent: 'center' }}>
        <Txt v="label" size={16} soft>Show me around again</Txt>
      </Press>
    </Screen>
  );
}

function Rows({ ids }: { ids: GameId[] }) {
  const { ui, tablet, text } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {ids.map((id) => {
        const g = gameById(id);
        return (
          <Press key={id} onPress={() => openGame(id, go)} accessibilityLabel={`${g.name}. ${g.line}`} style={{ width: tablet ? '49%' : '100%', flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 74 * text, borderRadius: 18, backgroundColor: ui.card, paddingHorizontal: 12, paddingVertical: 8 }}>
            <View style={{ width: 62 * text, height: 58 * text, alignItems: 'center', justifyContent: 'center' }}><GameSign id={id} size={56 * text} /></View>
            <View style={{ flex: 1 }}>
              <Txt v="heading" size={19} numberOfLines={1}>{g.name}</Txt>
              <Txt v="small" soft numberOfLines={2}>{g.line}{g.min ? `. Needs ${g.min} people` : ''}</Txt>
            </View>
            <Icon name="next" size={20} color={ui.faint} />
          </Press>
        );
      })}
    </View>
  );
}
