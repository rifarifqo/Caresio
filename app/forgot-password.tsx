import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
// ✅ IMPORT BARU: Mengambil ikon panah kembali dari Expo Vector Icons
import { Ionicons } from '@expo/vector-icons';

const C = {
  primary: "#2263BE",
  dark: "#1A1A2E",
  gray: "#8A96A8",
  border: "#C8D0DC",
  white: "#FFFFFF",
  bg: "#FFFFFF"
};

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleBack = () => {
    if (step === 1) {
      router.replace('/login');
    } else {
      setStep(step - 1);
    }
  };

  const handleSendEmail = () => {
    if (!email) {
      Alert.alert("Perhatian", "Harap masukkan email Anda terlebih dahulu.");
      return;
    }
    setStep(2);
  };

  const handleVerifyOtp = () => {
    if (otp.length < 4) {
      Alert.alert("Perhatian", "Harap masukkan 4 digit kode verifikasi.");
      return;
    }
    setStep(3);
  };

  const handleSavePassword = () => {
    if (!newPassword || !confirmPassword) {
      Alert.alert("Perhatian", "Harap isi kedua kolom kata sandi.");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "Kata sandi dan konfirmasi kata sandi tidak cocok.");
      return;
    }
    Alert.alert("Berhasil", "Kata sandi Anda telah berhasil diubah! Silakan masuk dengan sandi baru.");
    router.replace('/login');
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          {/* ✅ IKON BARU: Panah kembali persis seperti di foto desain */}
          <Ionicons name="chevron-back" size={28} color={C.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Lupa Kata Sandi</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {step === 1 && (
          <View style={styles.formContainer}>
            <Text style={styles.label}>Masukan Email</Text>
            <TextInput 
              style={styles.input} 
              placeholder="Contoh@gmail.com" 
              placeholderTextColor={C.gray}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TouchableOpacity style={styles.primaryButton} onPress={handleSendEmail}>
              <Text style={styles.primaryButtonText}>Kirim</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 2 && (
          <View style={styles.formContainer}>
            <Text style={styles.label}>Masukan Kode Verifikasi</Text>
            <View style={styles.otpWrapper}>
              {[0, 1, 2, 3].map((index) => (
                <TextInput
                  key={index}
                  style={[styles.otpInput, otp[index] ? styles.otpInputActive : null]}
                  maxLength={1}
                  keyboardType="number-pad"
                  value={otp[index] || ""}
                  onChangeText={(val) => {
                    const cleanedVal = val.replace(/[^0-9]/g, "");
                    let newOtp = otp.split("");
                    newOtp[index] = cleanedVal;
                    setOtp(newOtp.join("").slice(0, 4));
                  }}
                />
              ))}
            </View>
            <TouchableOpacity style={styles.primaryButton} onPress={handleVerifyOtp}>
              <Text style={styles.primaryButtonText}>Kirim</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 3 && (
          <View style={styles.formContainer}>
            <TextInput 
              style={styles.input} 
              placeholder="Masukan Kata Sandi Baru" 
              placeholderTextColor={C.gray}
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <TextInput 
              style={styles.input} 
              placeholder="Konfirmasi Kata Sandi" 
              placeholderTextColor={C.gray}
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
            <TouchableOpacity style={styles.primaryButton} onPress={handleSavePassword}>
              <Text style={styles.primaryButtonText}>Simpan</Text>
            </TouchableOpacity>
          </View>
        )}

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: {
    backgroundColor: C.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50, 
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 15, 
    borderBottomRightRadius: 15,
  },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'flex-start' },
  headerTitle: { color: C.white, fontSize: 18, fontWeight: 'bold' },
  content: { padding: 30, marginTop: 20 },
  formContainer: { alignItems: 'center' },
  label: { fontSize: 14, fontWeight: 'bold', color: C.dark, marginBottom: 20 },
  input: { 
    width: '100%', height: 52, borderWidth: 1, borderColor: C.border, borderRadius: 26, 
    paddingHorizontal: 20, fontSize: 14, color: C.dark, marginBottom: 16, backgroundColor: C.white 
  },
  otpWrapper: { flexDirection: 'row', justifyContent: 'center', gap: 15, marginBottom: 30 },
  otpInput: {
    width: 55, height: 55, borderWidth: 1, borderColor: C.border, borderRadius: 30, 
    textAlign: 'center', fontSize: 24, fontWeight: 'bold', color: C.dark, backgroundColor: C.white,
  },
  otpInputActive: { borderColor: C.primary },
  primaryButton: { 
    width: '100%', height: 52, backgroundColor: C.primary, borderRadius: 26, 
    justifyContent: 'center', alignItems: 'center', marginTop: 10 
  },
  primaryButtonText: { color: C.white, fontSize: 16, fontWeight: 'bold' },
});