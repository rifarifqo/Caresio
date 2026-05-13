import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

export default function PengaturanSistem() {
  // State untuk Toggle Switch
  const [is2FAEnabled, setIs2FAEnabled] = useState(true);
  const [isNotifEnabled, setIsNotifEnabled] = useState(true);
  const [isMaintenanceMode, setIsMaintenanceMode] = useState(false);

  // State untuk Edit Parameter Bisnis
  const [showModal, setShowModal] = useState(false);
  const [editConfig, setEditConfig] = useState({ title: '', value: '', type: '' });

  // Data Parameter Bisnis (Dummy State)
  const [systemParams, setSystemParams] = useState({
    bunga: "1.5",
    biayaAdmin: "5",
    limit: "50000000"
  });

  const handleOpenEdit = (title: string, value: string, type: 'bunga' | 'biayaAdmin' | 'limit') => {
    setEditConfig({ title, value, type });
    setShowModal(true);
  };

  const handleSaveParam = () => {
    setSystemParams(prev => ({
      ...prev,
      [editConfig.type]: editConfig.value
    }));
    setShowModal(false);
    Alert.alert("Tersimpan! ✅", `${editConfig.title} berhasil diperbarui di sistem database.`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* HEADER BIRU CARESIO */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Pengaturan Sistem</Text>
          <View style={{ width: 28 }} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* PROFIL ADMIN CARD */}
        <View style={styles.profileCard}>
            <View style={styles.avatarBox}>
                <Text style={styles.avatarText}>SA</Text>
            </View>
            <View style={styles.profileInfo}>
                <Text style={styles.profileName}>Super Admin CARESIO</Text>
                <Text style={styles.profileRole}>ID: ADM-9912-X</Text>
            </View>
            <TouchableOpacity style={styles.btnEditProfile}>
                <Ionicons name="pencil" size={16} color="#2263BE" />
            </TouchableOpacity>
        </View>

        {/* SECTION 1: PARAMETER PEMBIAYAAN (Krusial buat Fintech) */}
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>PARAMETER BISNIS (FINTECH)</Text>
            
            <SettingItem 
                icon="pie-chart" 
                title="Bunga Pinjaman Default" 
                value={`${systemParams.bunga}% / bulan`} 
                onPress={() => handleOpenEdit('Bunga Pinjaman Default', systemParams.bunga, 'bunga')}
            />
            <SettingItem 
                icon="cash" 
                title="Limit Maksimal Pinjaman" 
                value={`Rp ${parseInt(systemParams.limit).toLocaleString('id-ID')}`} 
                onPress={() => handleOpenEdit('Limit Maksimal Pinjaman', systemParams.limit, 'limit')}
                hideBorder
            />
        </View>

        {/* SECTION 2: KEAMANAN & AKSES */}
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>KEAMANAN SISTEM</Text>
            
            <SettingItem 
                icon="shield-checkmark" 
                title="Autentikasi 2 Langkah (2FA)" 
                subtitle="Wajibkan OTP saat login admin"
                rightComponent={<Switch value={is2FAEnabled} onValueChange={setIs2FAEnabled} trackColor={{ true: '#2263BE', false: '#D1D5DB' }} />}
            />
            <SettingItem 
                icon="key" 
                title="Ubah Kata Sandi" 
                onPress={() => Alert.alert("Keamanan", "Beralih ke halaman ubah kata sandi.")}
            />
            <SettingItem 
                icon="list" 
                title="Log Aktivitas Admin" 
                subtitle="Pantau siapa saja yang mengubah data"
                onPress={() => Alert.alert("Log Sistem", "Membuka riwayat log aktivitas...")}
                hideBorder
            />
        </View>

        {/* SECTION 3: PENGATURAN APLIKASI */}
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>PENGATURAN APLIKASI</Text>
            
            <SettingItem 
                icon="notifications" 
                title="Notifikasi Push Sistem" 
                rightComponent={<Switch value={isNotifEnabled} onValueChange={setIsNotifEnabled} trackColor={{ true: '#2263BE', false: '#D1D5DB' }} />}
            />
            <SettingItem 
                icon="cloud-download" 
                title="Backup Database Otomatis" 
                subtitle="Dicadangkan setiap jam 02:00 AM"
                value="Aktif"
            />
            <SettingItem 
                icon="construct" 
                title="Mode Pemeliharaan (Maintenance)" 
                subtitle="Tutup akses user saat perbaikan server"
                rightComponent={<Switch value={isMaintenanceMode} onValueChange={setIsMaintenanceMode} trackColor={{ true: '#EF4444', false: '#D1D5DB' }} />}
                hideBorder
            />
        </View>

        <Text style={styles.versionText}>CARESIO Admin Portal v1.2.0 (Build 45)</Text>

      </ScrollView>

      {/* MODAL EDIT PARAMETER */}
      <Modal visible={showModal} animationType="fade" transparent statusBarTranslucent onRequestClose={() => setShowModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconBox}>
                <Ionicons name="settings" size={32} color="#2263BE" />
            </View>
            <Text style={styles.modalTitle}>Ubah {editConfig.title}</Text>
            <Text style={styles.modalDesc}>Perubahan ini akan langsung berdampak pada simulasi perhitungan pengajuan pinjaman baru.</Text>

            <View style={styles.inputContainer}>
                {editConfig.type === 'limit' && <Text style={styles.inputPrefix}>Rp</Text>}
                <TextInput 
                    style={styles.paramInput}
                    value={editConfig.value}
                    onChangeText={(text) => setEditConfig(prev => ({...prev, value: text}))}
                    keyboardType="numeric"
                    autoFocus
                />
                {editConfig.type !== 'limit' && <Text style={styles.inputSuffix}>%</Text>}
            </View>

            <View style={styles.modalActionRow}>
                <TouchableOpacity style={styles.btnCancel} onPress={() => setShowModal(false)}>
                    <Text style={styles.btnCancelText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.btnSave} onPress={handleSaveParam}>
                    <Text style={styles.btnSaveText}>Simpan Perubahan</Text>
                </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

// KOMPONEN REUSABLE BUAT LIST MENU
function SettingItem({ icon, title, subtitle, value, rightComponent, onPress, hideBorder }: any) {
    return (
        <TouchableOpacity 
            style={[styles.settingItem, !hideBorder && styles.borderBottom]} 
            activeOpacity={onPress ? 0.7 : 1} 
            onPress={onPress}
            disabled={!onPress}
        >
            <View style={styles.settingIconBox}>
                <Ionicons name={icon} size={20} color="#6B7280" />
            </View>
            <View style={styles.settingTextContent}>
                <Text style={styles.settingTitle}>{title}</Text>
                {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
            </View>
            {rightComponent ? (
                rightComponent
            ) : value ? (
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <Text style={styles.settingValue}>{value}</Text>
                    {onPress && <Ionicons name="chevron-forward" size={16} color="#9CA3AF" style={{marginLeft: 8}} />}
                </View>
            ) : (
                <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F4F6" },
  header: { backgroundColor: "#2263BE", paddingHorizontal: 20, paddingTop: 50, paddingBottom: 25, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  backBtn: { padding: 4 },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  
  scrollContent: { padding: 20, paddingBottom: 40 },
  
  profileCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", padding: 20, borderRadius: 16, marginBottom: 25, elevation: 2 },
  avatarBox: { width: 50, height: 50, borderRadius: 25, backgroundColor: "#EBF2FA", justifyContent: "center", alignItems: "center", marginRight: 15 },
  avatarText: { color: "#2263BE", fontSize: 18, fontWeight: "900" },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 16, fontWeight: "bold", color: "#111827" },
  profileRole: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  btnEditProfile: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#F3F4F6", justifyContent: "center", alignItems: "center" },

  section: { backgroundColor: "#fff", borderRadius: 16, paddingHorizontal: 20, paddingVertical: 10, marginBottom: 20, elevation: 1 },
  sectionTitle: { fontSize: 11, fontWeight: "bold", color: "#9CA3AF", letterSpacing: 1, marginTop: 15, marginBottom: 10 },
  
  settingItem: { flexDirection: "row", alignItems: "center", paddingVertical: 16 },
  borderBottom: { borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  settingIconBox: { width: 36, height: 36, borderRadius: 10, backgroundColor: "#F9FAFB", justifyContent: "center", alignItems: "center", marginRight: 15 },
  settingTextContent: { flex: 1, paddingRight: 10 },
  settingTitle: { fontSize: 14, fontWeight: "600", color: "#374151" },
  settingSubtitle: { fontSize: 11, color: "#9CA3AF", marginTop: 4, lineHeight: 16 },
  settingValue: { fontSize: 13, fontWeight: "bold", color: "#2263BE" },

  versionText: { textAlign: "center", fontSize: 11, color: "#9CA3AF", marginTop: 20 },

  // MODAL STYLES
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "center", alignItems: "center", padding: 20 },
  modalCard: { width: "100%", backgroundColor: "#fff", borderRadius: 24, padding: 25, alignItems: "center" },
  modalIconBox: { width: 60, height: 60, borderRadius: 30, backgroundColor: "#EBF2FA", justifyContent: "center", alignItems: "center", marginBottom: 15 },
  modalTitle: { fontSize: 18, fontWeight: "bold", color: "#111827", marginBottom: 8 },
  modalDesc: { fontSize: 12, color: "#6B7280", textAlign: "center", marginBottom: 25, lineHeight: 18 },
  
  inputContainer: { flexDirection: "row", alignItems: "center", borderWidth: 2, borderColor: "#2263BE", borderRadius: 12, paddingHorizontal: 15, width: "100%", height: 55, backgroundColor: "#F9FAFB", marginBottom: 25 },
  inputPrefix: { fontSize: 16, fontWeight: "bold", color: "#374151", marginRight: 10 },
  inputSuffix: { fontSize: 16, fontWeight: "bold", color: "#374151", marginLeft: 10 },
  paramInput: { flex: 1, fontSize: 18, fontWeight: "bold", color: "#111827", textAlign: "center" },

  modalActionRow: { flexDirection: "row", gap: 12, width: "100%" },
  btnCancel: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: "#F3F4F6", alignItems: "center" },
  btnCancelText: { color: "#4B5563", fontWeight: "bold", fontSize: 14 },
  btnSave: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: "#2263BE", alignItems: "center" },
  btnSaveText: { color: "#fff", fontWeight: "bold", fontSize: 14 }
});