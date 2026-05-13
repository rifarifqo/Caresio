import { useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';

export default function CustomSplashScreen() {
  const router = useRouter();

  useEffect(() => {
    SplashScreen.hideAsync();

    // Timer selama 3 detik sebelum pindah halaman ke login
    const timer = setTimeout(() => {
      router.replace('/login');
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      
      {/* --- BAGIAN UTAMA (LOGO DI ATAS, TEKS DI BAWAH) --- */}
      <View style={styles.brandContainer}>
        <Image 
          source={require('../assets/images/caresio logo.png')} 
          style={styles.logoImage}
          resizeMode="contain"
        />
        <Text style={styles.logoText}>Caresio</Text>
      </View>

      <Text style={styles.subtitle}>Memuat aplikasi...</Text>
      <ActivityIndicator size="small" color="#ffffff" style={{ marginTop: 15 }} />
      
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#ffffff', 
  },
  brandContainer: {
    alignItems: 'center', // Ini bikin logo dan teks Caresio rata tengah (center)
    marginBottom: 30, // Jarak agak jauh ke tulisan "Memuat aplikasi..."
  },
  logoImage: {
    width: 90, // Logonya kita perbesar sedikit biar lebih pas di atas
    height: 90,
    marginBottom: 16, // 💡 Ini yang ngasih jarak antara logo (atas) ke teks "Caresio" (bawah)
  },
  logoText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#000000', 
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(0, 0, 0, 0.7)', 
    marginTop: 5,
  },
});