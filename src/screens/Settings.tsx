import React, { useState } from 'react';
import { View } from 'react-native';
import { back, go, home, nav } from '../nav';
import { ads, auth, purchases } from '../services';
import { TANK, today, useApp } from '../state/store';
import { useTour } from '../state/tour';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { Icon } from '../ui/Icon';
import { Press } from '../ui/Press';
import { Screen } from '../ui/Screen';
import { Txt } from '../ui/Txt';
import { Leave } from './round/Leave';

const planName = { free: 'Free', noads: 'No ads', unlimited: 'Unlimited' } as const;

export function Settings() {
  const s = useApp((x) => x.settings);
  const set = useApp((x) => x.setSettings);
  const plan = useApp((x) => x.plan);
  const account = useApp((x) => x.account);
  const [asking, setAsking] = useState(false);
  const [restored, setRestored] = useState('');

  return (
    <View style={{ flex: 1 }}>
      <Screen title="Settings">
        <Group title="Help">
          <Row label="Show me around" note="A short tour of the road" onPress={() => { home(); useTour.getState().start(); }} chevron last />
        </Group>
        <Group title="In the car">
          <Toggle label="Read questions out loud" note="Reads each question as it appears" on={s.readAloud} onPress={() => set({ readAloud: !s.readAloud })} />
          <Toggle label="Sounds" on={s.sound} onPress={() => set({ sound: !s.sound })} />
          <Toggle label="Vibration" on={s.haptics} onPress={() => set({ haptics: !s.haptics })} last />
        </Group>
        <Group title="Light">
          <View style={{ padding: 12, gap: 10 }}>
            <Segment value={s.light} options={[['auto', 'Outside'], ['day', 'Day'], ['dusk', 'Dusk'], ['night', 'Night']]} onPick={(light) => set({ light })} />
            <Txt v="small" soft center>{s.light === 'auto' ? 'The app gets dark when it gets dark outside' : 'Always the same, whatever the time'}</Txt>
          </View>
        </Group>
        <Group title="Distance">
          <View style={{ padding: 12 }}><Segment value={s.units} options={[['mi', 'Miles'], ['km', 'Kilometers']]} onPick={(units) => set({ units })} /></View>
        </Group>
        <Group title="Account">
          {account ? (
            <>
              <Row label={account.label || 'Signed in'} note="Signed in" />
              <Row label="Sign out" onPress={() => auth.signOut()} />
            </>
          ) : (
            <Row label="Sign up or sign in" onPress={() => go('SignUp')} chevron />
          )}
          <Row label="Your pass" value={planName[plan]} onPress={() => go('Toll')} chevron />
          <Row label="Restore purchases" note={restored} onPress={async () => { const p = await purchases.restore(); setRestored(p === 'free' ? 'Nothing to restore' : `${planName[p]} pass is on`); }} />
          <Row label="Delete my data" danger onPress={() => setAsking(true)} last />
        </Group>
        <Group title="Preview tools">
          <Row label="Fill the tank" onPress={() => useApp.getState().set({ fuel: { day: today(), used: 0, bonus: 0 } })} />
          <Row label="Empty the tank" onPress={() => useApp.getState().set({ fuel: { day: today(), used: TANK, bonus: 0 } })} />
          <Row label="Go back to the free plan" onPress={() => useApp.getState().set({ plan: 'free' })} />
          <Row label="Show the sample ad" onPress={() => ads.rewarded('extra_round')} last />
        </Group>
        <Txt v="small" soft center>These tools are only here while you try the app out.</Txt>
      </Screen>
      {asking && (
        <Leave
          title="Delete everything?"
          body="Your ride, crew, miles and stickers will be gone for good."
          leave="Delete"
          onStay={() => setAsking(false)}
          onLeave={async () => {
            await auth.deleteAccount();
            back();
            nav.reset({ index: 0, routes: [{ name: 'Welcome' }] } as never);
          }}
        />
      )}
    </View>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const { ui } = useTheme();
  return (
    <View style={{ gap: 8 }}>
      <Txt v="heading" size={18} style={{ paddingLeft: 4 }}>{title}</Txt>
      <View style={{ backgroundColor: ui.card, borderRadius: 18, overflow: 'hidden' }}>{children}</View>
    </View>
  );
}

type RowProps = { label: string; note?: string; value?: string; onPress?: () => void; chevron?: boolean; danger?: boolean; last?: boolean };
function Row({ label, note, value, onPress, chevron, danger, last }: RowProps) {
  const { ui } = useTheme();
  return (
    <Press disabled={!onPress} onPress={onPress} scaleTo={0.99} accessibilityLabel={label} style={{ marginHorizontal: 16, minHeight: 56, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: last ? 0 : 1, borderColor: ui.line }}>
      <View style={{ flex: 1 }}>
        <Txt v="strong" c={danger ? (ui.dark ? '#FF8D80' : sign.redDeep) : undefined} numberOfLines={1}>{label}</Txt>
        {!!note && <Txt v="small" soft>{note}</Txt>}
      </View>
      {value && <Txt v="strong" soft>{value}</Txt>}
      {chevron && <Icon name="next" size={20} color={ui.faint} />}
    </Press>
  );
}

function Toggle({ label, note, on, onPress, last }: { label: string; note?: string; on: boolean; onPress: () => void; last?: boolean }) {
  const { ui } = useTheme();
  return (
    <Press onPress={onPress} scaleTo={0.99} accessibilityRole="switch" accessibilityState={{ checked: on }} accessibilityLabel={label} style={{ marginHorizontal: 16, minHeight: 60, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: last ? 0 : 1, borderColor: ui.line }}>
      <View style={{ flex: 1 }}>
        <Txt v="strong">{label}</Txt>
        {note && <Txt v="small" soft>{note}</Txt>}
      </View>
      <View style={{ width: 56, height: 33, borderRadius: 17, padding: 3, backgroundColor: on ? sign.greenLit : ui.raised, alignItems: on ? 'flex-end' : 'flex-start' }}>
        <View style={{ width: 27, height: 27, borderRadius: 14, backgroundColor: '#FFF' }} />
      </View>
    </Press>
  );
}

export function Segment<T extends string>({ value, options, onPick }: { value: T; options: [T, string][]; onPick: (v: T) => void }) {
  const { ui } = useTheme();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: ui.raised, borderRadius: 13, padding: 4 }}>
      {options.map(([id, label]) => (
        <Press key={id} onPress={() => onPick(id)} accessibilityRole="radio" accessibilityState={{ checked: value === id }} accessibilityLabel={label} style={{ flex: 1, height: 44, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: value === id ? ui.ink : 'transparent' }}>
          <Txt v="label" size={15.5} c={value === id ? ui.bg : ui.soft} style={{ top: 1 }}>{label}</Txt>
        </Press>
      ))}
    </View>
  );
}
