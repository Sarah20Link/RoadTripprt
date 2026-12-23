import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import Animated, { Easing, FadeInDown, FadeInUp } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { APP_NAME } from '../app';
import { VehicleBody } from '../art/Vehicle';
import { back } from '../nav';
import { auth } from '../services';
import { play } from '../services/feel';
import { formatMiles, useApp, type Account } from '../state/store';
import { sign } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { face } from '../theme/type';
import { Button } from '../ui/Button';
import { Press } from '../ui/Press';
import { Screen } from '../ui/Screen';
import { Txt } from '../ui/Txt';

const validEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

/** Signing up is getting your license: the card shows exactly what an account keeps. */
export function SignUp() {
  const { ui, device } = useTheme();
  const account = useApp((s) => s.account);
  const onboarded = useApp((s) => s.onboarded);
  const [busy, setBusy] = useState<Account['provider'] | null>(null);
  const [email, setEmail] = useState('');
  const [open, setOpen] = useState(false);

  const run = async (provider: Account['provider']) => {
    if (busy) return;
    setBusy(provider);
    await auth.signIn(provider, email.trim());
    setBusy(null);
    play('sticker');
  };

  return (
    <Screen
      title={account ? 'You are licensed' : 'Get your license'}
      footer={
        account ? (
          <Button label={onboarded ? 'Hit the road' : 'Next, pick your ride'} sound="honk" onPress={back} />
        ) : (
          <View style={{ gap: 9 }}>
            {open ? (
              <Animated.View entering={FadeInDown.duration(240)} style={{ gap: 9 }}>
                <TextInput value={email} onChangeText={setEmail} autoFocus placeholder="you@example.com" placeholderTextColor={ui.faint} keyboardType="email-address" autoCapitalize="none" autoComplete="email" autoCorrect={false} accessibilityLabel="Email address" style={{ height: 56, borderRadius: 14, backgroundColor: ui.card, borderWidth: 2, borderColor: ui.line, paddingHorizontal: 16, paddingTop: 3, fontSize: 18, fontFamily: face.semi, color: ui.ink }} />
                <Button label={busy ? 'One moment' : 'Email me a code'} disabled={!validEmail(email) || !!busy} onPress={() => run('email')} />
              </Animated.View>
            ) : (
              <>
                <Brand label={busy === 'apple' ? 'One moment' : 'Continue with Apple'} dark logo="apple" onPress={() => run('apple')} />
                <Brand label={busy === 'google' ? 'One moment' : 'Continue with Google'} logo="google" onPress={() => run('google')} />
                <Button label="Use email" tone="green" onPress={() => setOpen(true)} />
              </>
            )}
            <Press onPress={open ? () => setOpen(false) : back} style={{ height: 40, alignItems: 'center', justifyContent: 'center' }}>
              <Txt v="label" size={16} soft>{open ? 'Other ways to sign up' : 'Not now'}</Txt>
            </Press>
            <Txt v="small" soft center>Preview: sign up is pretend, and nothing leaves this {device}.</Txt>
          </View>
        )
      }
    >
      <License />
      <View style={{ gap: 6, paddingTop: 4 }}>
        <Txt v="heading" size={20}>{account ? 'Your miles, stickers, plates and crew are kept safe.' : 'Keep your miles, stickers, plates and crew'}</Txt>
        <Txt v="body" soft>{account ? `Signed in with ${account.provider === 'email' ? account.label : account.provider === 'apple' ? 'Apple' : 'Google'}.` : 'If you change phones, everything comes with you. Friends you add in the car don’t need an account.'}</Txt>
      </View>
    </Screen>
  );
}

function License() {
  const { unit, narrow } = useTheme();
  const me = useApp((s) => s.me);
  const miles = useApp((s) => s.miles);
  const won = useApp((s) => Object.keys(s.stickers).length);
  const units = useApp((s) => s.settings.units);
  const account = useApp((s) => s.account);
  const ink = '#173A45';
  const field = (label: string, value: string) => (
    <View key={label}>
      <Txt v="tiny" px={11.5 * unit} c="#4A6A74">{label}</Txt>
      <Txt v="label" px={17.5 * unit} c={ink} numberOfLines={1}>{value}</Txt>
    </View>
  );
  return (
    <Animated.View entering={FadeInUp.duration(380).easing(Easing.bezier(0.22, 1, 0.36, 1))} style={{ transform: [{ rotate: '-1.5deg' }], marginVertical: 6, width: narrow - 32, alignSelf: 'center' }}>
      <View style={{ backgroundColor: '#9FC3C6', borderRadius: 18, paddingBottom: 5 }}>
        <View style={{ backgroundColor: '#DDF0EE', borderRadius: 18, overflow: 'hidden' }}>
          <Svg style={{ position: 'absolute' }} width="100%" height="100%" viewBox="0 0 358 226" preserveAspectRatio="xMidYMid slice">
            {Array.from({ length: 13 }, (_, i) => <Path key={i} d={`M-10 ${62 + i * 15} q46 ${i % 2 ? -18 : 18} 92 0 t92 0 t92 0 t110 0`} stroke="#BFE0DD" strokeWidth={2} fill="none" />)}
          </Svg>
          <View style={{ backgroundColor: sign.green, paddingHorizontal: 16, height: 46 * unit, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Txt v="heading" px={18.5 * unit} c="#FFF">Passenger license</Txt>
            <Txt v="label" px={14 * unit} c="#FFF">{APP_NAME}</Txt>
          </View>
          <View style={{ flexDirection: 'row', padding: 16, gap: 16 }}>
            <View style={{ width: 118 * unit, height: 142 * unit, borderRadius: 9, backgroundColor: '#8FCBE4', overflow: 'hidden', borderWidth: 3, borderColor: '#FFF' }}>
              <Svg width={112 * unit} height={136 * unit} viewBox="6 -22 108 131">
                <Path d="M0 78 H120 V120 H0 Z" fill="#6FB4D2" />
                <VehicleBody ride={me.ride} paint={me.paint} plate=" " mood={account ? 'happy' : 'idle'} />
              </Svg>
            </View>
            <View style={{ flex: 1, justifyContent: 'space-between' }}>
              {field('Name', me.name || 'Your name')}
              {field('Class', 'Snacks, music, maps')}
              {field('Driven', formatMiles(miles, units))}
              {field('Stickers', String(won))}
            </View>
          </View>
          {account && (
            <Animated.View entering={FadeInDown.duration(260)} style={{ position: 'absolute', right: 14, bottom: 14, borderWidth: 4, borderColor: '#C9281D', borderRadius: 9, paddingHorizontal: 9, paddingTop: 6, paddingBottom: 2, transform: [{ rotate: '-10deg' }] }}>
              <Txt v="title" px={22 * unit} c="#C9281D">Valid</Txt>
            </Animated.View>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

function Brand({ label, dark, logo, onPress }: { label: string; dark?: boolean; logo: 'apple' | 'google'; onPress: () => void }) {
  const c = dark ? '#FFF' : '#1F1F1F';
  return (
    <Press onPress={onPress} accessibilityLabel={label} style={{ height: 56, borderRadius: 15, backgroundColor: dark ? '#000' : '#FFF', borderWidth: dark ? 1 : 1.5, borderColor: dark ? '#3A3A3A' : '#C9CEC9', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
      <Svg width={22} height={22} viewBox="0 0 24 24">
        {logo === 'apple' ? (
          <Path fill={c} d="M16.4 12.700c0-2.300 1.900-3.400 2-3.500-1.100-1.600-2.800-1.800-3.400-1.800-1.400-.1-2.800.9-3.500.9s-1.800-.8-3-.8c-1.500 0-3 .9-3.800 2.300-1.600 2.800-.4 7 1.200 9.300.8 1.100 1.700 2.400 2.900 2.300 1.200 0 1.600-.7 3-.7s1.800.7 3 .7c1.300 0 2-1.100 2.800-2.200.9-1.300 1.200-2.500 1.300-2.600-.1 0-2.500-.9-2.500-3.900zM14.100 5.800c.6-.8 1.100-1.900 1-3-.9 0-2.100.6-2.700 1.400-.6.7-1.100 1.800-1 2.900 1 .1 2-.5 2.700-1.300z" />
        ) : (
          <>
            <Path fill="#4285F4" d="M22.500 12.200c0-.8-.1-1.500-.2-2.200H12v4.200h5.900a5 5 0 0 1-2.200 3.300v2.700h3.500c2.100-1.900 3.300-4.700 3.300-8z" />
            <Path fill="#34A853" d="M12 23c3 0 5.500-1 7.200-2.700l-3.500-2.700c-1 .7-2.200 1-3.700 1-2.900 0-5.300-1.900-6.200-4.500H2.200v2.800A11 11 0 0 0 12 23z" />
            <Path fill="#FBBC05" d="M5.800 14.100a6.600 6.600 0 0 1 0-4.200V7.100H2.200a11 11 0 0 0 0 9.800z" />
            <Path fill="#EA4335" d="M12 5.400c1.600 0 3.100.6 4.200 1.600l3.100-3.100A11 11 0 0 0 2.200 7.100l3.600 2.800C6.700 7.300 9.100 5.400 12 5.400z" />
          </>
        )}
      </Svg>
      <Txt v="label" size={18} c={c} style={{ top: 1 }}>{label}</Txt>
    </Press>
  );
}
