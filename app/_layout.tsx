import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { COLORS } from '../constants/theme';
import { useFonts, Cinzel_700Bold } from '@expo-google-fonts/cinzel';
import { CrimsonPro_400Regular, CrimsonPro_600SemiBold } from '@expo-google-fonts/crimson-pro';
import { JetBrainsMono_400Regular } from '@expo-google-fonts/jetbrains-mono';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Cinzel: Cinzel_700Bold,
    CrimsonPro: CrimsonPro_400Regular,
    CrimsonProSemi: CrimsonPro_600SemiBold,
    JetBrainsMono: JetBrainsMono_400Regular,
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: COLORS.bg,
          },
          headerTintColor: COLORS.text,
          headerTitleStyle: {
            fontFamily: 'Cinzel',
            fontWeight: 'bold',
          },
          contentStyle: {
            backgroundColor: COLORS.bg,
          },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
