import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';

// ❌ HAPUS ATAU KOMENTARI BAGIAN INI
// export const unstable_settings = {
//   anchor: '(tabs)',
// };

// ✅ custom theme biar ga putih
const MyLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: "#F3F4F6",
  },
};

const MyDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: "#F3F4F6",
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? MyDarkTheme : MyLightTheme}>
      
      {/* ✅ WRAPPER UTAMA (INI KUNCI ANTI FLASH) */}
      <View style={{ flex: 1, backgroundColor: "#F3F4F6" }}>
        
        <Stack
          screenOptions={{
            headerShown: false,
            animation: "none",

            // ❗ biar ga double layer
            contentStyle: {
              backgroundColor: "transparent",
            },
          }}
        >
          {/* ✅ DAFTARKAN HALAMAN BARUMU DI SINI */}
          {/* Taruh index paling atas karena dia yang mau kita buka pertama */}
          <Stack.Screen name="index" /> 
          <Stack.Screen name="login" />

          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
        </Stack>

        <StatusBar style="dark" backgroundColor="#F3F4F6" />
      </View>

    </ThemeProvider>
  );
}