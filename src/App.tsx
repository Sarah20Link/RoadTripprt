import { Overpass_400Regular } from '@expo-google-fonts/overpass/400Regular';
import { Overpass_600SemiBold } from '@expo-google-fonts/overpass/600SemiBold';
import { Overpass_700Bold } from '@expo-google-fonts/overpass/700Bold';
import { Overpass_800ExtraBold } from '@expo-google-fonts/overpass/800ExtraBold';
import { Overpass_900Black } from '@expo-google-fonts/overpass/900Black';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import * as ScreenOrientation from 'expo-screen-orientation';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Dimensions, Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { go, nav, type Routes } from './nav';
import { Alphabet } from './screens/Alphabet';
import { Bingo } from './screens/Bingo';
import { Cows } from './screens/Cows';
import { Crew } from './screens/Crew';
import { EditRide } from './screens/EditRide';
import { Games } from './screens/Games';
import { Garage } from './screens/Garage';
import { Home } from './screens/Home';
import { Join } from './screens/Join';
import { Overheat } from './screens/Overheat';
import { Plates } from './screens/Plates';
import { Room } from './screens/Room';
import { Round } from './screens/round/Round';
import { Settings } from './screens/Settings';
import { Setup } from './screens/Setup';
import { SlowLane } from './screens/SlowLane';
import { SignUp } from './screens/SignUp';
import { Toll } from './screens/Toll';
import { PostcardScreen, Trip } from './screens/Trip';
import { Trunk } from './screens/Trunk';
import { Visor } from './screens/Visor';
import { Welcome } from './screens/Welcome';
import { useApp } from './state/store';
import { ThemeProvider, useTheme } from './theme/ThemeProvider';
import { AdHost } from './ui/AdHost';
import { TabBar } from './ui/TabBar';
import { TourHost } from './ui/TourHost';

const Stack = createNativeStackNavigator<Routes>();
const Tab = createBottomTabNavigator();

const Tabs = () => (
  <Tab.Navigator tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false }}>
    <Tab.Screen name="Play" component={Home} />
    <Tab.Screen name="Crew" component={Crew} />
    <Tab.Screen name="Garage" component={Garage} />
  </Tab.Navigator>
);

/** Dark clock and battery by day, light ones once the sky goes dark. */
const Bar = () => <StatusBar style={useTheme().ui.dark ? 'light' : 'dark'} />;

// Phones stay upright. iPads turn on their own, but Android tablets have to be let loose.
const screen = Dimensions.get('screen');
if (Platform.OS === 'android' && Math.min(screen.width, screen.height) >= 600) void ScreenOrientation.unlockAsync().catch(() => undefined);

if (__DEV__) Object.assign(globalThis, { rt: { go } });

export default function App() {
  const [ready, fontError] = useFonts({ Overpass_400Regular, Overpass_600SemiBold, Overpass_700Bold, Overpass_800ExtraBold, Overpass_900Black });
  const [loaded, setLoaded] = useState(() => useApp.persist.hasHydrated());
  useEffect(() => useApp.persist.onFinishHydration(() => setLoaded(true)), []);
  if (!(ready || fontError) || !loaded) return null;
  const { onboarded } = useApp.getState();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <View style={{ flex: 1, overflow: 'hidden', backgroundColor: '#1D2326' }}>
              <NavigationContainer ref={nav} documentTitle={{ enabled: false }}>
                <Stack.Navigator initialRouteName={onboarded ? 'Tabs' : 'Welcome'} screenOptions={{ headerShown: false }}>
                  <Stack.Screen name="Welcome" component={Welcome} />
                  <Stack.Screen name="Tabs" component={Tabs} />
                  <Stack.Screen name="Games" component={Games} />
                  <Stack.Screen name="Setup" component={Setup} />
                  <Stack.Screen name="Round" component={Round} />
                  <Stack.Screen name="Plates" component={Plates} />
                  <Stack.Screen name="Bingo" component={Bingo} />
                  <Stack.Screen name="Alphabet" component={Alphabet} />
                  <Stack.Screen name="Join" component={Join} />
                  <Stack.Screen name="Room" component={Room} />
                  <Stack.Screen name="Toll" component={Toll} />
                  <Stack.Screen name="SignUp" component={SignUp} />
                  <Stack.Screen name="Settings" component={Settings} />
                  <Stack.Screen name="EditRide" component={EditRide} />
                  <Stack.Screen name="Visor" component={Visor} />
                  <Stack.Screen name="Overheat" component={Overheat} />
                  <Stack.Screen name="Trunk" component={Trunk} />
                  <Stack.Screen name="Cows" component={Cows} />
                  <Stack.Screen name="SlowLane" component={SlowLane} />
                  <Stack.Screen name="Trip" component={Trip} />
                  <Stack.Screen name="Postcard" component={PostcardScreen} />
                </Stack.Navigator>
              </NavigationContainer>
              <TourHost />
              <AdHost />
          </View>
          <Bar />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
