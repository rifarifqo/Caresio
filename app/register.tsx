import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

// ✅ TAMBAH INI (IONICONS)
import { Ionicons } from '@expo/vector-icons';

// ✅ IMPORT FIREBASE AUTH & DATABASE
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';

const C = {
  primary: "#2263BE",
  dark: "#1A1A2E",
  gray: "#8A96A8",
  border: "#C8D0DC",
  white: "#FFFFFF",
  red: "#DC2626",
};

export default function RegisterScreen() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    nama: '', nik: '', tglLahir: '', gender: '',
    provinsi: '', kota: '', alamat: '', telp: '',
    email: '', pekerjaan: ''
  });

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleNext = () => {
    const { nama, nik, tglLahir, gender, provinsi, kota, alamat, telp, email, pekerjaan } = formData;
    
    if (!nama || !nik || !tglLahir || !gender || !provinsi || !kota || !alamat || !telp || !email || !pekerjaan) {
      Alert.alert("Data Belum Lengkap", "Tolong isi semua kotak teks yang ada ya, tidak boleh ada yang kosong.");
      return;
    }
    
    setStep(2);
  };

  const handleRegister = async () => {
    if (!password || !confirmPassword) {
      Alert.alert("Perhatian", "Kata sandi wajib diisi.");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Kata sandi dan ulang kata sandi tidak cocok.");
      return;
    }

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, password);
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        ...formData,
        role: "user",
        createdAt: new Date().toISOString()
      });

      setLoading(false);
      Alert.alert("Berhasil!", "Akun kamu sudah terdaftar. Silakan masuk!");
      router.replace('/login');

    } catch (error: any) {
      setLoading(false);

      if (error.code === 'auth/email-already-in-use') {
        Alert.alert("Gagal", "Email ini sudah pernah didaftarkan.");
      } else if (error.code === 'auth/weak-password') {
        Alert.alert("Gagal", "Password minimal 6 karakter.");
      } else if (error.code === 'auth/invalid-email') {
        Alert.alert("Gagal", "Format email tidak valid.");
      } else {
        Alert.alert("Error", error.message);
      }
    }
  };

  const updateForm = (key: string, value: string) => {
    setFormData({ ...formData, [key]: value });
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
        </View>

        {step === 1 && (
          <View>
            <TextInput style={styles.input} placeholder="Nama lengkap" value={formData.nama} onChangeText={(t) => updateForm('nama', t)} />
            <TextInput style={styles.input} placeholder="NIK" keyboardType="numeric" value={formData.nik} onChangeText={(t) => updateForm('nik', t)} />
            <TextInput style={styles.input} placeholder="Tanggal Lahir" value={formData.tglLahir} onChangeText={(t) => updateForm('tglLahir', t)} />
            <TextInput style={styles.input} placeholder="Jenis Kelamin" value={formData.gender} onChangeText={(t) => updateForm('gender', t)} />
            <TextInput style={styles.input} placeholder="Provinsi" value={formData.provinsi} onChangeText={(t) => updateForm('provinsi', t)} />
            <TextInput style={styles.input} placeholder="Kota" value={formData.kota} onChangeText={(t) => updateForm('kota', t)} />
            <TextInput style={styles.input} placeholder="Alamat Lengkap" value={formData.alamat} onChangeText={(t) => updateForm('alamat', t)} />
            <TextInput style={styles.input} placeholder="Nomor Telepon" keyboardType="phone-pad" value={formData.telp} onChangeText={(t) => updateForm('telp', t)} />
            <TextInput style={styles.input} placeholder="Email" keyboardType="email-address" autoCapitalize="none" value={formData.email} onChangeText={(t) => updateForm('email', t)} />
            <TextInput style={styles.input} placeholder="Pekerjaan" value={formData.pekerjaan} onChangeText={(t) => updateForm('pekerjaan', t)} />

            <TouchableOpacity style={styles.primaryButton} onPress={handleNext}>
              <Text style={styles.primaryButtonText}>Lanjut</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 2 && (
          <View>
            <View style={styles.passwordContainer}>
              <TextInput style={styles.passwordInput} placeholder="Kata Sandi" secureTextEntry={!showPass} value={password} onChangeText={setPassword} />
              <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeButton}>
                <Ionicons 
                  name={showPass ? "eye-off-outline" : "eye-outline"} 
                  size={22} 
                  color={C.gray} 
                />
              </TouchableOpacity>
            </View>

            <View style={styles.passwordContainer}>
              <TextInput style={styles.passwordInput} placeholder="Ulang Kata sandi" secureTextEntry={!showConfirm} value={confirmPassword} onChangeText={setConfirmPassword} />
              <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)} style={styles.eyeButton}>
                <Ionicons 
                  name={showConfirm ? "eye-off-outline" : "eye-outline"} 
                  size={22} 
                  color={C.gray} 
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.primaryButton} onPress={handleRegister} disabled={loading}>
              {loading ? <ActivityIndicator color={C.white} /> : <Text style={styles.primaryButtonText}>Daftar</Text>}
            </TouchableOpacity>

            <TouchableOpacity style={styles.backButton} onPress={() => setStep(1)} disabled={loading}>
              <Text style={styles.backButtonText}>Kembali ke Data Diri</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.loginLinkContainer}>
          <Text style={styles.loginText}>Sudah punya akun? </Text>
          <TouchableOpacity onPress={() => router.replace('/login')}>
            <Text style={styles.loginLink}>Masuk</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.white },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 40 },
  
  logoContainer: { alignItems: 'center', marginBottom: 30, marginTop: 10 },
  logoImage: { width: 60, height: 60, marginBottom: 3 },
  
  logoText: { fontSize: 32, fontWeight: '900', color: C.dark },
  input: { height: 52, borderWidth: 1, borderColor: C.border, borderRadius: 26, paddingHorizontal: 20, fontSize: 14, color: C.dark, marginBottom: 16, backgroundColor: C.white },
  passwordContainer: { flexDirection: 'row', alignItems: 'center', height: 52, borderWidth: 1, borderColor: C.border, borderRadius: 26, paddingHorizontal: 20, marginBottom: 16, backgroundColor: C.white },
  passwordInput: { flex: 1, fontSize: 14, color: C.dark },
  eyeButton: { padding: 5 },
  primaryButton: { height: 52, backgroundColor: C.primary, borderRadius: 26, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  primaryButtonText: { color: C.white, fontSize: 15, fontWeight: 'bold' },
  backButton: { marginTop: 16, alignItems: 'center', paddingVertical: 10 },
  backButtonText: { fontSize: 13, color: C.gray, fontWeight: '600' },
  loginLinkContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 24 },
  loginText: { fontSize: 13, color: C.gray },
  loginLink: { fontSize: 13, color: C.primary, fontWeight: 'bold' },
});