import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

// ✅ IMPORT FIREBASE AUTH & DATABASE
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';

// --- TEMA WARNA ---
const C = {
  primary: "#2263BE",
  primaryLight: "#EBF2FA",
  dark: "#1A1A2E",
  gray: "#8A96A8",
  border: "#C8D0DC",
  white: "#FFFFFF",
  red: "#DC2626",
  warningBg: "#FEF3C7",
  warningText: "#92400E",
  warningBorder: "#FDE68A",
};

export default function LoginScreen() {
  const router = useRouter();

  const [loginMode, setLoginMode] = useState<'user' | 'admin'>('user'); 
  const [adminStep, setAdminStep] = useState<1 | 2>(1); 

  const [email, setEmail] = useState('');
  const [userPass, setUserPass] = useState('');
  const [showUserPass, setShowUserPass] = useState(false);
  const [loadingUser, setLoadingUser] = useState(false);

  const [adminUsername, setAdminUsername] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [showAdminPass, setShowAdminPass] = useState(false);
  const [adminRole, setAdminRole] = useState<'admin' | 'rs'>('admin');
  const [otp, setOtp] = useState('');
  const [realOtp, setRealOtp] = useState(''); // ✅ State untuk nyimpen OTP Asli
  const [loadingAdmin, setLoadingAdmin] = useState(false);

  // ✅ FUNGSI LOGIN USER
  const handleUserLogin = async () => {
    if (!email || !userPass) return alert("Email dan kata sandi wajib diisi.");
    setLoadingUser(true);
    
    try {
      await signInWithEmailAndPassword(auth, email, userPass);
      setLoadingUser(false);
      router.replace('/(tabs)/home'); 
    } catch (error: any) {
      setLoadingUser(false);
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        alert("Email atau kata sandi salah. Coba lagi ya!");
      } else if (error.code === 'auth/invalid-email') {
        alert("Format email tidak valid.");
      } else {
        alert("Gagal masuk: " + error.message);
      }
    }
  };

  // ✅ FUNGSI LOGIN ADMIN + CEK DATABASE
  const handleAdminNext = async () => {
    if (!adminUsername || !adminPass) return alert("Username/Email dan kata sandi wajib diisi.");
    setLoadingAdmin(true);
    
    try {
      // 1. Login ke Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, adminUsername, adminPass);
      const user = userCredential.user;

      // 2. Cek identitas di database tabel 'admins'
      const adminDoc = await getDoc(doc(db, "admins", user.uid));

      if (adminDoc.exists()) {
        const adminData = adminDoc.data();

        // 3. Cek apakah jabatannya cocok
        if (adminData.role === adminRole) {
          setLoadingAdmin(false);
          
          // Bikin OTP Simulasi
          const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
          setRealOtp(generatedOtp); 
          alert(`[SIMULASI SISTEM]\nKode OTP Anda adalah: ${generatedOtp}`);
          
          setAdminStep(2); 
        } else {
          setLoadingAdmin(false);
          auth.signOut(); 
          alert(`Akses Ditolak! Akun ini terdaftar sebagai ${adminData.role}, bukan ${adminRole}.`);
        }
      } else {
        setLoadingAdmin(false);
        auth.signOut();
        alert("Akses Ilegal! Anda tidak terdaftar sebagai Admin.");
      }

    } catch (error: any) {
      setLoadingAdmin(false);
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        alert("Kredensial salah. Periksa kembali username/email dan kata sandi admin.");
      } else {
        alert("Gagal memverifikasi admin: " + error.message);
      }
    }
  };

  // ✅ FUNGSI PENGECEKAN OTP
  const handleAdminOtp = () => {
    if (otp.length < 6) return alert("Masukkan 6 digit kode OTP.");
    
    if (otp !== realOtp) {
      return alert("❌ Kode OTP salah! Silakan periksa kembali.");
    }

    setLoadingAdmin(true);
    setTimeout(() => {
      setLoadingAdmin(false);
      
      if (adminRole === 'admin') {
        router.replace('/admin-inti' as any);
      } else if (adminRole === 'rs') {
        router.replace('/admin-rs' as any);
      }
    }, 1500);
  };

  // ✅ FUNGSI KIRIM ULANG OTP
  const handleResendOtp = () => {
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setRealOtp(newOtp);
    alert(`[SIMULASI SISTEM]\nKode OTP BARU Anda adalah: ${newOtp}`);
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.logoContainer}>
          <Image 
            source={require('../assets/images/caresio logo.png')} 
            style={styles.logoImage}
            resizeMode="contain"
          />
          <Text style={styles.logoText}>Caresio</Text>
          <Text style={styles.subtitle}>
            {loginMode === 'user' ? 'Masuk ke akun Anda' : 'Portal Admin'}
          </Text>
        </View>

        {/* USER LOGIN */}
        {loginMode === 'user' && (
          <View>
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={C.gray}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Kata sandi"
                placeholderTextColor={C.gray}
                value={userPass}
                onChangeText={setUserPass}
                secureTextEntry={!showUserPass}
              />
              <TouchableOpacity onPress={() => setShowUserPass(!showUserPass)} style={styles.eyeButton}>
                <Ionicons 
                  name={showUserPass ? "eye-off-outline" : "eye-outline"} 
                  size={22} 
                  color={C.gray} 
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.forgotPassword} onPress={() => router.push('/forgot-password' as any)}>
              <Text style={styles.forgotPasswordText}>Lupa kata sandi?</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.primaryButton} onPress={handleUserLogin} disabled={loadingUser}>
              {loadingUser ? <ActivityIndicator color={C.white} /> : <Text style={styles.primaryButtonText}>Masuk</Text>}
            </TouchableOpacity>

            <View style={styles.registerContainer}>
              <Text style={styles.registerText}>Belum punya akun? </Text>
              <TouchableOpacity onPress={() => router.push('/register' as any)}>
                <Text style={styles.registerLink}>Daftar</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>atau masuk sebagai</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity style={styles.outlineButton} onPress={() => setLoginMode('admin')}>
              <Text style={styles.outlineButtonText}>Masuk sebagai Admin</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ADMIN STEP 1 */}
        {loginMode === 'admin' && adminStep === 1 && (
          <View>
            <View style={styles.warningBanner}>
              <Text style={styles.warningIcon}>🔐</Text>
              <Text style={styles.warningText}>Akses terbatas untuk admin CARESIO. Aktivitas login dipantau.</Text>
            </View>

            <Text style={styles.roleTitle}>Pilih Peran Akses:</Text>
            <View style={styles.roleContainer}>
              <TouchableOpacity 
                style={[styles.roleCard, adminRole === 'admin' && styles.roleCardActive]}
                onPress={() => setAdminRole('admin')}
              >
                <Text style={[styles.roleText, adminRole === 'admin' && styles.roleTextActive]}>Admin Inti</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.roleCard, adminRole === 'rs' && styles.roleCardActive]}
                onPress={() => setAdminRole('rs')}
              >
                <Text style={[styles.roleText, adminRole === 'rs' && styles.roleTextActive]}>Admin RS</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Username / Email admin"
              placeholderTextColor={C.gray}
              value={adminUsername}
              onChangeText={setAdminUsername}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Kata sandi admin"
                placeholderTextColor={C.gray}
                value={adminPass}
                onChangeText={setAdminPass}
                secureTextEntry={!showAdminPass}
              />
              <TouchableOpacity onPress={() => setShowAdminPass(!showAdminPass)} style={styles.eyeButton}>
                <Ionicons 
                  name={showAdminPass ? "eye-off-outline" : "eye-outline"} 
                  size={22} 
                  color={C.gray} 
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.primaryButton} onPress={handleAdminNext} disabled={loadingAdmin}>
              {loadingAdmin ? <ActivityIndicator color={C.white} /> : <Text style={styles.primaryButtonText}>Lanjut</Text>}
            </TouchableOpacity>

            <TouchableOpacity style={styles.backButton} onPress={() => setLoginMode('user')}>
              <Text style={styles.backButtonText}>Kembali ke login pengguna</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ADMIN STEP 2 */}
        {loginMode === 'admin' && adminStep === 2 && (
          <View style={styles.otpContainer}>
            <Text style={styles.otpTitle}>Kode OTP dikirim</Text>
            <Text style={styles.otpDesc}>Masukkan 6 digit kode yang telah dikirim ke email & nomor HP terdaftar.</Text>

            <TextInput
              style={styles.otpInput}
              placeholder="000000"
              placeholderTextColor={C.gray}
              value={otp}
              onChangeText={setOtp}
              keyboardType="number-pad"
              maxLength={6}
              textAlign="center"
            />

            {/* ✅ Tombol Kirim Ulang Sudah Aktif */}
            <TouchableOpacity style={styles.resendContainer} onPress={handleResendOtp}>
              <Text style={styles.resendText}>Tidak menerima kode? </Text>
              <Text style={styles.resendLink}>Kirim ulang</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.primaryButton, otp.length < 6 && { backgroundColor: C.gray }]} 
              onPress={handleAdminOtp} 
              disabled={loadingAdmin || otp.length < 6}
            >
              {loadingAdmin ? <ActivityIndicator color={C.white} /> : <Text style={styles.primaryButtonText}>Verifikasi & Masuk </Text>}
            </TouchableOpacity>

            <TouchableOpacity style={styles.backButton} onPress={() => { setAdminStep(1); setOtp(''); }}>
              <Text style={styles.backButtonText}> Kembali ke Kredensial</Text>
            </TouchableOpacity>
          </View>
        )}

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// --- STYLING ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.white },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 28 },
  
  logoContainer: { alignItems: 'center', marginBottom: 40, marginTop: 20 },
  logoImage: { width: 70, height: 70, marginBottom: 3 },
  logoText: { fontSize: 32, fontWeight: '900', color: C.dark },
  subtitle: { fontSize: 14, color: C.gray, marginTop: 4 },

  input: { height: 52, borderWidth: 1, borderColor: C.border, borderRadius: 26, paddingHorizontal: 20, fontSize: 14, color: C.dark, marginBottom: 16, backgroundColor: C.white },
  
  passwordContainer: { flexDirection: 'row', alignItems: 'center', height: 52, borderWidth: 1, borderColor: C.border, borderRadius: 26, paddingHorizontal: 20, marginBottom: 10, backgroundColor: C.white },
  passwordInput: { flex: 1, fontSize: 14, color: C.dark },
  eyeButton: { padding: 6 },

  forgotPassword: { alignSelf: 'flex-start', marginBottom: 24, paddingLeft: 10 },
  forgotPasswordText: { fontSize: 12, color: C.dark, fontWeight: '600' },

  primaryButton: { height: 52, backgroundColor: C.primary, borderRadius: 26, justifyContent: 'center', alignItems: 'center', marginTop: 8, width: '100%' },
  primaryButtonText: { color: C.white, fontSize: 15, fontWeight: 'bold' },

  registerContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 16 },
  registerText: { fontSize: 13, color: C.gray },
  registerLink: { fontSize: 13, color: C.primary, fontWeight: 'bold' },

  dividerContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 30 },
  dividerLine: { flex: 1, height: 1, backgroundColor: C.border },
  dividerText: { marginHorizontal: 10, fontSize: 12, color: C.gray },

  outlineButton: { height: 52, borderWidth: 2, borderColor: C.primary, borderRadius: 26, justifyContent: 'center', alignItems: 'center' },
  outlineButtonText: { color: C.primary, fontSize: 15, fontWeight: 'bold' },

  warningBanner: { flexDirection: 'row', backgroundColor: C.warningBg, borderColor: C.warningBorder, borderWidth: 1, padding: 12, borderRadius: 12, marginBottom: 20, alignItems: 'center' },
  warningIcon: { fontSize: 16, marginRight: 8 },
  warningText: { flex: 1, fontSize: 12, color: C.warningText, lineHeight: 18 },

  roleTitle: { fontSize: 13, color: C.gray, fontWeight: '600', marginBottom: 8, paddingLeft: 4, marginTop: 8 },
  roleContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  roleCard: { flex: 1, borderWidth: 1.5, borderColor: C.border, borderRadius: 16, padding: 12, alignItems: 'center', marginHorizontal: 4 },
  roleCardActive: { borderColor: C.primary, backgroundColor: C.primaryLight },
  roleText: { fontSize: 13, fontWeight: '600', color: C.gray },
  roleTextActive: { color: C.primary, fontWeight: 'bold' },

  backButton: { marginTop: 24, alignItems: 'center' },
  backButtonText: { fontSize: 13, color: C.gray, fontWeight: '600' },

  otpContainer: { alignItems: 'center' },
  otpTitle: { fontSize: 20, fontWeight: 'bold', color: C.dark, marginBottom: 8 },
  otpDesc: { fontSize: 13, color: C.gray, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  otpInput: { width: '100%', height: 60, borderWidth: 2, borderColor: C.primary, borderRadius: 16, fontSize: 28, fontWeight: 'bold', color: C.dark, letterSpacing: 10, backgroundColor: C.primaryLight, marginBottom: 20 },
  resendContainer: { flexDirection: 'row', marginBottom: 24, padding: 5 },
  resendText: { fontSize: 13, color: C.gray },
  resendLink: { fontSize: 13, color: C.primary, fontWeight: 'bold' },
});