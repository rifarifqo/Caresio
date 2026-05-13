import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import * as Notifications from "expo-notifications";
import { router, Stack } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";

// ✅ IMPORT PENTING
import * as Device from 'expo-device';
import * as Network from 'expo-network';

import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  LogBox,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

// --- MENGHILANGKAN PERINGATAN MERAH EXPO GO ---
LogBox.ignoreLogs(['expo-notifications: Android Push notifications']);

// --- PENGATURAN NOTIFIKASI EXPO ---
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  } as any), 
});

const C = {
  primary: "#2263BE",
  primaryDark: "#1A4E99",
  primaryLight: "#EBF2FA",
  primaryMid: "#3B7FD4",
  dark: "#0F1E35",
  mid: "#3B5270",
  gray: "#6B7FA0",
  grayLight: "#A8B8CC",
  border: "#E2EAF4",
  bg: "#F5F8FC",
  white: "#FFFFFF",
  red: "#DC2626",
  redLight: "#FEE2E2",
  green: "#16A34A",
  greenLight: "#DCFCE7",
  orange: "#D97706",
  orangeLight: "#FEF3C7",
};

// ══════════════════════════════════════════════════════════════
// KOMPONEN PEMBANTU (REUSABLE HEADER)
// ══════════════════════════════════════════════════════════════
function Header({ title, onBack }: { title: string, onBack: () => void }) {
  return (
    <View style={styles.headerContainer}>
      <TouchableOpacity onPress={onBack} style={styles.headerBackButton}>
        <Ionicons name="chevron-back" size={24} color={C.white} />
      </TouchableOpacity>
      <Text style={styles.headerTitleText}>{title}</Text>
      <View style={{ width: 36 }} />
    </View>
  );
}

// ══════════════════════════════════════════════════════════════
// HALAMAN 1 — UBAH PASSWORD
// ══════════════════════════════════════════════════════════════
function UbahPasswordPage({ onBack }: { onBack: () => void }) {
  const [current, setCurrent] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showCur, setShowCur] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showCon, setShowCon] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const canSubmit = current && newPass.length >= 8 && newPass === confirm;

  const handleSubmit = () => {
    if (!canSubmit) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); setSuccess(true); }, 1500);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Ubah Password" onBack={onBack} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {success ? (
            <View style={styles.successContainer}>
              <View style={styles.successIconWrap}><Text style={styles.successIcon}>✅</Text></View>
              <Text style={styles.successTitle}>Password Diubah</Text>
              <Text style={styles.successDesc}>Password Anda telah diperbarui.{"\n"}Silakan gunakan password baru untuk login.</Text>
              <TouchableOpacity onPress={onBack} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>Kembali ke Pengaturan</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              <View style={styles.infoBanner}>
                <Text style={styles.infoIcon}>🔒</Text>
                <Text style={styles.infoText}>Password baru harus minimal <Text style={{fontWeight: 'bold'}}>8 karakter</Text> dan mengandung huruf besar, angka, serta karakter khusus.</Text>
              </View>

              <Text style={styles.inputLabel}>Password Saat Ini</Text>
              <View style={styles.inputWrap}>
                <TextInput style={styles.inputField} placeholder="Masukkan password lama" secureTextEntry={!showCur} value={current} onChangeText={setCurrent} />
                <TouchableOpacity onPress={() => setShowCur(!showCur)}><Text style={{fontSize: 18}}>{showCur ? "🙈" : "👁️"}</Text></TouchableOpacity>
              </View>

              <View style={styles.divider} />

              <Text style={styles.inputLabel}>Password Baru</Text>
              <View style={styles.inputWrap}>
                <TextInput style={styles.inputField} placeholder="Minimal 8 karakter" secureTextEntry={!showNew} value={newPass} onChangeText={setNewPass} />
                <TouchableOpacity onPress={() => setShowNew(!showNew)}><Text style={{fontSize: 18}}>{showNew ? "🙈" : "👁️"}</Text></TouchableOpacity>
              </View>

              <Text style={styles.inputLabel}>Konfirmasi Password Baru</Text>
              <View style={[styles.inputWrap, confirm && newPass !== confirm && {borderColor: C.red}]}>
                <TextInput style={styles.inputField} placeholder="Ulangi password baru" secureTextEntry={!showCon} value={confirm} onChangeText={setConfirm} />
                <TouchableOpacity onPress={() => setShowCon(!showCon)}><Text style={{fontSize: 18}}>{showCon ? "🙈" : "👁️"}</Text></TouchableOpacity>
              </View>
              {confirm && newPass !== confirm && <Text style={styles.errorTextCenter}>⚠️ Kata sandi tidak cocok</Text>}

              <TouchableOpacity 
                style={[styles.primaryButton, (!canSubmit || loading) && {backgroundColor: C.grayLight}]} 
                onPress={handleSubmit} disabled={!canSubmit || loading}
              >
                {loading ? <ActivityIndicator color={C.white} /> : <Text style={styles.primaryButtonText}>Simpan Password Baru</Text>}
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// ══════════════════════════════════════════════════════════════
// HALAMAN 2 — UBAH PIN 
// ══════════════════════════════════════════════════════════════
function UbahPINPage({ onBack }: { onBack: () => void }) {
  const [step, setStep] = useState(1);
  const [activePin, setActivePin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [showPin, setShowPin] = useState(false); 

  const PIN_LABELS: any = { 1: "Masukkan PIN Saat Ini", 2: "Masukkan PIN Baru", 3: "Konfirmasi PIN Baru" };

  const handleLanjut = () => {
    if (activePin.length < 6) { setError("PIN harus 6 digit angka."); return; }
    if (step === 1) { setStep(2); setActivePin(""); }
    else if (step === 2) { setStep(3); setNewPin(activePin); setActivePin(""); }
    else {
      if (newPin !== activePin) { setError("PIN tidak cocok. Coba lagi."); setActivePin(""); return; }
      setLoading(true);
      setTimeout(() => { setLoading(false); setSuccess(true); }, 1400);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Ubah PIN" onBack={onBack} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {success ? (
            <View style={styles.successContainer}>
              <View style={styles.successIconWrap}><Text style={styles.successIcon}>✅</Text></View>
              <Text style={styles.successTitle}>PIN Diubah</Text>
              <Text style={styles.successDesc}>PIN baru Anda telah aktif.{"\n"}Gunakan PIN baru untuk transaksi berikutnya.</Text>
              <TouchableOpacity onPress={onBack} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>Kembali ke Pengaturan</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              <Text style={styles.pinLabel}>{PIN_LABELS[step]}</Text>
              <Text style={styles.pinSub}>Ketik 6 digit angka kerahasiaan Anda</Text>
              
              <View style={[styles.inputWrap, error ? {borderColor: C.red} : null]}>
                <TextInput 
                  style={styles.inputField} 
                  placeholder="Masukkan 6 digit PIN" 
                  keyboardType="number-pad" 
                  maxLength={6} 
                  secureTextEntry={!showPin} 
                  value={activePin} 
                  onChangeText={(val) => {
                    setActivePin(val.replace(/[^0-9]/g, '')); 
                    setError("");
                  }} 
                  autoFocus={true} 
                />
                <TouchableOpacity onPress={() => setShowPin(!showPin)}>
                  <Text style={{fontSize: 18}}>{showPin ? "🙈" : "👁️"}</Text>
                </TouchableOpacity>
              </View>

              {error ? <Text style={styles.errorTextCenter}>{error}</Text> : null}

              <TouchableOpacity 
                style={[styles.primaryButton, activePin.length < 6 && {backgroundColor: C.grayLight}]} 
                onPress={handleLanjut} 
                disabled={activePin.length < 6 || loading}
              >
                {loading ? <ActivityIndicator color={C.white} /> : <Text style={styles.primaryButtonText}>Lanjut</Text>}
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// ══════════════════════════════════════════════════════════════
// HALAMAN 3 — AKTIVITAS LOGIN 
// ══════════════════════════════════════════════════════════════
function AktivitasLoginPage({ onBack }: { onBack: () => void }) {
  const [showConfirm, setShowConfirm] = useState(false);
  
  const [hpAsli, setHpAsli] = useState({
    device: "Mendeteksi Perangkat...",
    os: "Memuat OS...",
    ip: "Memuat IP...",
    waktu: "Baru saja",
    icon: "📱"
  });

  useEffect(() => {
    async function getDeviceInfo() {
      let currentIp = "Tidak diketahui";
      try {
        currentIp = await Network.getIpAddressAsync();
      } catch (error) {
        console.log("Gagal ambil IP");
      }

      let osName = Device.osName || "Unknown";
      let deviceIcon = "📱";
      if (osName.includes("Android")) deviceIcon = "📲";
      if (osName.includes("Windows") || osName.includes("Mac")) deviceIcon = "💻";

      setHpAsli({
        device: Device.modelName || Device.deviceName || "Perangkat Saya",
        os: `${osName} ${Device.osVersion || ""}`,
        ip: currentIp,
        waktu: "Hari ini, " + new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        icon: deviceIcon
      });
    }

    getDeviceInfo();
  }, []);

  const handleLogoutDevice = (deviceName: string) => {
    Alert.alert(
      "Keluar Perangkat", 
      `Apakah Anda yakin ingin mengeluarkan akun dari ${deviceName}?`, 
      [
        { text: "Batal", style: "cancel" },
        { text: "Ya, Keluar", style: "destructive", onPress: () => Alert.alert("Berhasil", `${deviceName} telah dikeluarkan.`) }
      ]
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Aktivitas Login" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.infoBanner, {backgroundColor: C.orangeLight, borderColor: C.orange}]}>
          <Text style={styles.infoIcon}>⚠️</Text>
          <Text style={[styles.infoText, {color: "#92400E"}]}>Terdeteksi <Text style={{fontWeight: 'bold'}}>1 percobaan login gagal</Text> dari Jakarta pada 2 Feb 2026. Jika bukan Anda, segera ubah password.</Text>
        </View>

        <Text style={styles.sectionTitleMini}>Riwayat Perangkat Terkini</Text>
        
        <View style={styles.logCard}>
          <View style={styles.logHeader}>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1}}>
              <View style={[styles.logIcon, {backgroundColor: C.primaryLight}]}>
                <Text style={{fontSize: 20}}>{hpAsli.icon}</Text>
              </View>
              <View style={{flex: 1}}>
                <Text style={styles.logDevice} numberOfLines={1}>{hpAsli.device}</Text>
                <Text style={styles.logOs} numberOfLines={1}>{hpAsli.os}</Text>
              </View>
            </View>
            <View style={styles.badgeSesi}><Text style={styles.badgeSesiText}>Sesi Ini</Text></View>
          </View>
          <Text style={styles.logDetail}>📍 Tasikmalaya, Jawa Barat (Default)</Text>
          <Text style={styles.logDetail}>🌐 IP: {hpAsli.ip}</Text>
          <Text style={styles.logDetail}>🕐 {hpAsli.waktu}</Text>
        </View>

        <View style={[styles.logCard, {borderColor: C.border, opacity: 0.8}]}>
          <View style={styles.logHeader}>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1}}>
              <View style={[styles.logIcon, {backgroundColor: "#F8FAFD"}]}><Text style={{fontSize: 20}}>💻</Text></View>
              <View style={{flex: 1}}>
                <Text style={styles.logDevice} numberOfLines={1}>MacBook Pro M2</Text>
                <Text style={styles.logOs} numberOfLines={1}>macOS Sonoma</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => handleLogoutDevice("MacBook Pro M2")} style={styles.btnLogOutDevice}>
               <Text style={styles.btnLogOutDeviceText}>Keluar</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.logDetail}>📍 Bandung, Jawa Barat</Text>
          <Text style={styles.logDetail}>🌐 IP: 114.10.22.1</Text>
          <Text style={styles.logDetail}>🕐 Kemarin, 14:05</Text>
        </View>

        <TouchableOpacity onPress={() => setShowConfirm(true)} style={styles.logoutAllBtn}>
          <Text style={styles.logoutAllText}> Keluar dari Semua Perangkat</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Modal Keluar Semua */}
      <Modal visible={showConfirm} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalDragBar} />
            <Text style={{fontSize: 40, textAlign: 'center', marginBottom: 10}}>🔐</Text>
            <Text style={styles.modalTitle}>Keluar dari Semua Perangkat?</Text>
            <Text style={styles.modalDesc}>Anda akan keluar dari semua perangkat kecuali perangkat ini. Semua sesi aktif akan dihentikan.</Text>
            <View style={{flexDirection: 'row', gap: 10, marginTop: 20}}>
              <TouchableOpacity onPress={() => setShowConfirm(false)} style={styles.btnBatal}><Text style={styles.btnBatalText}>Batal</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => setShowConfirm(false)} style={styles.btnBahaya}><Text style={styles.btnBahayaText}>Ya, Keluar Semua</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ══════════════════════════════════════════════════════════════
// HALAMAN UTAMA — PENGATURAN 
// ══════════════════════════════════════════════════════════════
export default function Pengaturan() {
  const [page, setPage] = useState("pengaturan");
  const [notifPinjaman, setNotifPinjaman] = useState(false);
  const [notifJatuhTempo, setNotifJatuhTempo] = useState(false);
  const [notifPromo, setNotifPromo] = useState(false);
  
  // ✅ STATE BARU UNTUK FITUR HAPUS AKUN
  const [showHapus, setShowHapus] = useState(false);
  const [passwordHapus, setPasswordHapus] = useState("");
  const [showPassHapus, setShowPassHapus] = useState(false);

  useFocusEffect(
    useCallback(() => {
      memuatPengaturan();
    }, [])
  );

  const memuatPengaturan = async () => {
    try {
      const pinjaman = await AsyncStorage.getItem('notifPinjaman');
      const jatuhTempo = await AsyncStorage.getItem('notifJatuhTempo');
      const promo = await AsyncStorage.getItem('notifPromo');
      if (pinjaman !== null) setNotifPinjaman(JSON.parse(pinjaman));
      if (jatuhTempo !== null) setNotifJatuhTempo(JSON.parse(jatuhTempo));
      if (promo !== null) setNotifPromo(JSON.parse(promo));
    } catch (e) {
      console.log("Gagal memuat memori:", e);
    }
  };

  const handleToggleNotif = async (kunci: string, nilaiBaru: boolean, setFungsi: any, judul: string, isi: string) => {
    setFungsi(nilaiBaru);
    try { await AsyncStorage.setItem(kunci, JSON.stringify(nilaiBaru)); } catch (e) {}
    if (nilaiBaru) {
      await Notifications.scheduleNotificationAsync({ content: { title: judul, body: isi, sound: true }, trigger: null });
    }
  };

  // ─── LOGIKA HAPUS AKUN ───
  const cekHapusAkun = () => {
    // 💡 GANTI JADI "true" KALAU MAU NGETES FITUR TAGIHAN BELUM LUNAS
    const adaTagihan = false; 

    if (adaTagihan) {
      Alert.alert(
        "Gagal Menghapus Akun",
        "Anda masih memiliki tagihan yang belum lunas. Silakan lunasi semua tagihan Anda terlebih dahulu sebelum menghapus akun.",
        [{ text: "Mengerti", style: "default" }]
      );
    } else {
      setPasswordHapus(""); // Kosongin input pass tiap modal dibuka
      setShowHapus(true);
    }
  };

  const prosesHapusAkun = () => {
    // Anggap aja password harus minimal 6 karakter
    if (passwordHapus.length < 6) {
      Alert.alert("Gagal", "Kata sandi terlalu pendek atau salah.");
      return;
    }

    setShowHapus(false);
    Alert.alert(
      "Akun Dihapus",
      "Akun Anda telah berhasil dihapus secara permanen.",
      [
        { 
          text: "Ke Halaman Login", 
          onPress: () => router.replace("/login") 
        }
      ]
    );
  };

  if (page === "ubah-password") return <UbahPasswordPage onBack={() => setPage("pengaturan")} />;
  if (page === "ubah-pin") return <UbahPINPage onBack={() => setPage("pengaturan")} />;
  if (page === "aktivitas-login") return <AktivitasLoginPage onBack={() => setPage("pengaturan")} />;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBackButton}>
          <Ionicons name="chevron-back" size={24} color={C.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitleText}>Pengaturan</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* KEAMANAN AKUN */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Keamanan Akun</Text>
          </View>
          <TouchableOpacity style={styles.menuItem} onPress={() => setPage("ubah-password")}>
            <Text style={styles.menuItemText}>Ubah Password</Text>
            <Ionicons name="chevron-forward" size={18} color={C.grayLight} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={() => setPage("ubah-pin")}>
            <Text style={styles.menuItemText}>Ubah PIN</Text>
            <Ionicons name="chevron-forward" size={18} color={C.grayLight} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.menuItem, {borderBottomWidth: 0}]} onPress={() => setPage("aktivitas-login")}>
            <Text style={styles.menuItemText}>Aktivitas Login</Text>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 8}}>
              <View style={styles.badgeDanger}><Text style={styles.badgeDangerText}>1 Mencurigakan</Text></View>
              <Ionicons name="chevron-forward" size={18} color={C.grayLight} />
            </View>
          </TouchableOpacity>
        </View>

        {/* NOTIFIKASI */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Notifikasi</Text>
          </View>
          <View style={styles.menuItem}>
            <Text style={styles.menuItemText}>Notifikasi Pinjaman</Text>
            <Switch value={notifPinjaman} onValueChange={(val) => handleToggleNotif('notifPinjaman', val, setNotifPinjaman, "🔔 Aktif", "Notifikasi pinjaman aktif.")} trackColor={{ false: C.grayLight, true: C.primary }} />
          </View>
          <View style={styles.menuItem}>
            <Text style={styles.menuItemText}>Notifikasi Jatuh Tempo</Text>
            <Switch value={notifJatuhTempo} onValueChange={(val) => handleToggleNotif('notifJatuhTempo', val, setNotifJatuhTempo, "⏰ Pengingat Aktif", "Notifikasi jatuh tempo aktif.")} trackColor={{ false: C.grayLight, true: C.primary }} />
          </View>
          <View style={[styles.menuItem, {borderBottomWidth: 0}]}>
            <Text style={styles.menuItemText}>Notifikasi Promo</Text>
            <Switch value={notifPromo} onValueChange={(val) => handleToggleNotif('notifPromo', val, setNotifPromo, "🎉 Promo Aktif", "Notifikasi promo aktif.")} trackColor={{ false: C.grayLight, true: C.primary }} />
          </View>
        </View>

        {/* PRIVASI */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Privasi</Text>
          </View>
          <TouchableOpacity style={[styles.menuItem, {borderBottomWidth: 0}]}>
            <Text style={styles.menuItemText}>Kebijakan Privasi</Text>
            <Ionicons name="chevron-forward" size={18} color={C.grayLight} />
          </TouchableOpacity>
        </View>

        {/* HAPUS AKUN */}
        <TouchableOpacity style={styles.deleteCardWrapper} onPress={cekHapusAkun}>
          <Text style={styles.deleteCardText}>Hapus Akun</Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>CARESIO v1.0.0 · © 2026 PT Caresio Digital</Text>
      </ScrollView>

      {/* ✅ MODAL HAPUS AKUN (DENGAN INPUT PASSWORD) */}
      <Modal visible={showHapus} transparent animationType="slide">
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalDragBar} />
              
              <Text style={styles.modalTitle}>Hapus Akun?</Text>
              <Text style={styles.modalDesc}>Semua data, riwayat transaksi, dan informasi pinjaman akan dihapus secara permanen. Tindakan ini tidak dapat dibatalkan.</Text>
              
              {/* Kolom Input Password Saat Hapus Akun */}
              <View style={{ marginTop: 20, width: "100%" }}>
                <Text style={[styles.inputLabel, { textAlign: 'left' }]}>Masukkan Kata Sandi</Text>
                <View style={[styles.inputWrap, { marginBottom: 10 }]}>
                  <TextInput 
                    style={styles.inputField} 
                    placeholder="Kata sandi akun Anda" 
                    secureTextEntry={!showPassHapus} 
                    value={passwordHapus} 
                    onChangeText={setPasswordHapus} 
                  />
                  <TouchableOpacity onPress={() => setShowPassHapus(!showPassHapus)}>
                    <Text style={{fontSize: 18}}>{showPassHapus ? "🙈" : "👁️"}</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={{flexDirection: 'row', gap: 10, marginTop: 20}}>
                <TouchableOpacity onPress={() => setShowHapus(false)} style={styles.btnBatal}>
                  <Text style={styles.btnBatalText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={prosesHapusAkun} 
                  style={[styles.btnBahaya, passwordHapus.length < 6 && {backgroundColor: C.grayLight}]}
                  disabled={passwordHapus.length < 6}
                >
                  <Text style={styles.btnBahayaText}>Hapus Permanen</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

    </View>
  );
}

// ══════════════════════════════════════════════════════════════
// STYLING
// ══════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  scrollContent: { padding: 20, paddingBottom: 40 },
  
  headerContainer: { 
    backgroundColor: C.primary, 
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 15 : 50, 
    paddingBottom: 20, 
    paddingHorizontal: 20, 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "space-between",
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15
  },
  headerBackButton: { width: 36, height: 36, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  headerTitleText: { color: C.white, fontSize: 18, fontWeight: "bold" },
  
  sectionCard: { backgroundColor: C.white, borderRadius: 18, marginBottom: 16, overflow: "hidden", borderColor: C.border, borderWidth: 1 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14, borderBottomWidth: 1, borderBottomColor: C.border },
  sectionTitle: { fontSize: 16, fontWeight: "bold", color: C.dark },
  sectionTitleMini: { fontSize: 13, fontWeight: "bold", color: C.gray, marginBottom: 12 },
  
  menuItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: C.border },
  menuItemText: { fontSize: 14, color: C.dark },
  
  badgeDanger: { backgroundColor: C.redLight, borderRadius: 20, paddingVertical: 2, paddingHorizontal: 8 },
  badgeDangerText: { fontSize: 10, fontWeight: "bold", color: C.red },
  badgeSesi: { backgroundColor: C.primaryLight, borderRadius: 20, paddingVertical: 2, paddingHorizontal: 8 },
  badgeSesiText: { fontSize: 10, fontWeight: "bold", color: C.primary },
  
  infoBanner: { backgroundColor: C.primaryLight, borderRadius: 16, padding: 14, flexDirection: "row", gap: 10, marginBottom: 20, borderWidth: 1, borderColor: C.border },
  infoIcon: { fontSize: 18 },
  infoText: { flex: 1, fontSize: 12, color: C.primaryDark, lineHeight: 18 },
  
  divider: { height: 1, backgroundColor: C.border, marginVertical: 20 },
  inputLabel: { fontSize: 13, fontWeight: "bold", color: C.dark, marginBottom: 6, marginTop: 10 },
  inputWrap: { flexDirection: "row", alignItems: "center", borderWidth: 1.5, borderColor: C.border, borderRadius: 14, backgroundColor: C.white, marginBottom: 16, paddingHorizontal: 16, height: 50 },
  inputField: { flex: 1, fontSize: 14, color: C.dark },
  errorTextCenter: { fontSize: 13, color: C.red, textAlign: 'center', marginBottom: 10, fontWeight: 'bold' },
  
  pinLabel: { fontSize: 18, fontWeight: "bold", textAlign: "center", color: C.dark, marginTop: 20, marginBottom: 5 },
  pinSub: { fontSize: 13, color: C.gray, textAlign: "center", marginBottom: 20 },
  
  primaryButton: { backgroundColor: C.primary, padding: 16, borderRadius: 16, alignItems: "center", marginTop: 10 },
  primaryButtonText: { color: C.white, fontSize: 15, fontWeight: "bold" },
  
  deleteCardWrapper: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16, backgroundColor: C.white, borderRadius: 18, borderWidth: 1, borderColor: C.border },
  deleteCardIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: C.redLight, alignItems: "center", justifyContent: "center" },
  deleteCardText: { fontSize: 15, fontWeight: "bold", color: C.red },
  logoutAllBtn: { marginTop: 20, padding: 16, borderRadius: 16, borderWidth: 2, borderColor: C.red, alignItems: "center" },
  logoutAllText: { color: C.red, fontSize: 15, fontWeight: "bold" },
  
  logCard: { backgroundColor: C.white, borderRadius: 16, padding: 16, borderWidth: 1.5, borderColor: C.border, marginBottom: 12 },
  logHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logLeftInfo: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 }, 
  logIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  logDevice: { fontSize: 14, fontWeight: "bold", color: C.dark },
  logOs: { fontSize: 12, color: C.gray },
  logDetail: { fontSize: 11, color: C.gray, marginTop: 8, paddingLeft: 54 },
  
  btnLogOutDevice: { backgroundColor: C.redLight, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, marginLeft: 10 },
  btnLogOutDeviceText: { color: C.red, fontSize: 12, fontWeight: "bold" },

  successContainer: { flex: 1, justifyContent: "center", alignItems: "center", minHeight: 400 },
  successIconWrap: { width: 80, height: 80, borderRadius: 40, backgroundColor: C.greenLight, alignItems: "center", justifyContent: "center", marginBottom: 20 },
  successIcon: { fontSize: 40 },
  successTitle: { fontSize: 22, fontWeight: "bold", color: C.dark, marginBottom: 10 },
  successDesc: { fontSize: 13, color: C.gray, textAlign: "center", lineHeight: 20, marginBottom: 30 },
  
  modalOverlay: { flex: 1, backgroundColor: "rgba(15,30,53,0.6)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: C.white, borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 24, paddingBottom: 40 },
  modalDragBar: { width: 40, height: 5, borderRadius: 3, backgroundColor: C.border, alignSelf: "center", marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: "bold", textAlign: "center", color: C.dark, marginBottom: 10 },
  modalDesc: { fontSize: 13, textAlign: "center", color: C.gray, lineHeight: 20 },
  btnBatal: { flex: 1, padding: 14, borderRadius: 14, borderWidth: 1.5, borderColor: C.border, alignItems: "center" },
  btnBatalText: { fontSize: 14, fontWeight: "bold", color: C.gray },
  btnBahaya: { flex: 2, padding: 14, borderRadius: 14, backgroundColor: C.red, alignItems: "center" },
  btnBahayaText: { fontSize: 14, fontWeight: "bold", color: C.white },
  
  footerText: { textAlign: "center", marginTop: 20, fontSize: 11, color: C.grayLight }
});