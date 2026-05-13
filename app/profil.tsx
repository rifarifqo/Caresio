import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  LayoutAnimation,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View
} from "react-native";

// ✅ 1. IMPORT FIREBASE (Sesuaikan path-nya, kalau error ubah jadi "../../firebaseConfig")
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

// Aktifkan animasi untuk Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type FormProps = {
  label: string;
  value: string;
  isSensitive?: boolean; 
};

export default function Profil() {
  const [showDetails, setShowDetails] = useState(false);
  
  // ✅ 2. STATE BUAT NYIMPEN DATA USER & STATUS LOADING
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // ✅ 3. FUNGSI SAKTI BUAT NARIK DATA DARI FIRESTORE
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const currentUser = auth.currentUser;
        if (currentUser) {
          const userDoc = await getDoc(doc(db, "users", currentUser.uid));
          if (userDoc.exists()) {
            setUserData(userDoc.data()); // Simpan semua data ke state
          }
        }
      } catch (error) {
        console.log("Error mengambil data profil:", error);
      } finally {
        setLoading(false); // Matiin loading muter kalau udah beres
      }
    };
    fetchUserData();
  }, []);

  const toggleDetails = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowDetails(!showDetails);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* HEADER BIRU */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profil</Text>
      </View>

      {/* TAMPILKAN LOADING KALAU DATA LAGI DIAMBIL */}
      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#2E64B3" />
          <Text style={{ marginTop: 10, color: '#8A96A8' }}>Memuat data...</Text>
        </View>
      ) : (
        /* ✅ 4. DATA PROFIL OTOMATIS DARI DATABASE */
        <ScrollView style={styles.form} contentContainerStyle={{ paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
          
          {/* INFO UTAMA (Selalu Tampil) */}
          <FormItem label="Nama Lengkap" value={userData?.nama || "Belum diisi"} />
          <FormItem label="Email" value={userData?.email || "Belum diisi"} isSensitive={true} />
          <FormItem label="Nomor Telepon" value={userData?.telp || "Belum diisi"} isSensitive={true} />

          {/* TOMBOL LIHAT/SEMBUNYIKAN DETAIL */}
          <TouchableOpacity style={styles.toggleBtn} onPress={toggleDetails} activeOpacity={0.7}>
            <Text style={styles.toggleText}>
              {showDetails ? "Sembunyikan Detail" : "Lihat Detail"}
            </Text>
            <Ionicons name={showDetails ? "chevron-up" : "chevron-down"} size={18} color="#2E64B3" />
          </TouchableOpacity>

          {/* INFO TAMBAHAN (Sesuai field di tabel users kamu) */}
          {showDetails && (
            <View style={styles.detailContainer}>
              <FormItem label="NIK" value={userData?.nik || "Belum diisi"} isSensitive={true} />
              <FormItem label="Tanggal Lahir" value={userData?.tglLahir || "Belum diisi"} />
              <FormItem label="Jenis Kelamin" value={userData?.gender || "Belum diisi"} />
              <FormItem label="Provinsi" value={userData?.provinsi || "Belum diisi"} />
              <FormItem label="Kota" value={userData?.kota || "Belum diisi"} />
              <FormItem label="Alamat Lengkap" value={userData?.alamat || "Belum diisi"} />
              <FormItem label="Pekerjaan" value={userData?.pekerjaan || "Belum diisi"} />
            </View>
          )}

        </ScrollView>
      )}
    </SafeAreaView>
  );
}

// KOMPONEN FORM ITEM (Sensor tetap jalan)
function FormItem({ label, value, isSensitive }: FormProps) {
  const [isHidden, setIsHidden] = useState(isSensitive);

  const getMaskedValue = (val: string) => {
    if (!val || val === "Belum diisi") return val; // Jangan sensor kalau kosong
    if (!isSensitive) return val;
    
    if (label === "Email" && val.includes("@")) {
      const [name, domain] = val.split("@");
      return name.length > 3 ? `${name.substring(0, 3)}***@${domain}` : `***@${domain}`;
    }
    
    if (val.length > 5) {
      return `${val.substring(0, 3)}${"*".repeat(val.length - 5)}${val.substring(val.length - 2)}`;
    }
    return "***";
  };

  return (
    <View style={styles.item}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.input}>
        <Text style={[styles.value, { textTransform: label === 'Email' ? 'none' : 'capitalize' }]}>
          {isHidden ? getMaskedValue(value) : value}
        </Text>
        
        {isSensitive && value !== "Belum diisi" && (
          <TouchableOpacity onPress={() => setIsHidden(!isHidden)} style={styles.eyeBtn}>
            <Ionicons name={isHidden ? "eye-off-outline" : "eye-outline"} size={20} color="#8A96A8" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

// Styling
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F4F6" },
  header: { backgroundColor: "#2E64B3", height: 110, borderBottomLeftRadius: 15, borderBottomRightRadius: 15, justifyContent: "center", alignItems: "center", position: "relative" },
  back: { position: "absolute", left: 20, top: Platform.OS === 'ios' ? 55 : 50, zIndex: 10 },
  headerTitle: { color: "#fff", fontSize: 20, fontWeight: "bold", marginTop: Platform.OS === 'ios' ? 20 : 15 },
  form: { padding: 20 },
  item: { marginBottom: 15 },
  label: { fontSize: 14, color: "#4B5563", fontWeight: "600", marginBottom: 6, marginLeft: 2 },
  input: { backgroundColor: "#E5E5E5", borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  value: { fontSize: 15, color: "#111827", fontWeight: "500", flex: 1 },
  eyeBtn: { paddingLeft: 10 },
  toggleBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: '#EBF2FA', paddingVertical: 12, borderRadius: 12, marginTop: 5, marginBottom: 15, borderWidth: 1, borderColor: '#C8D0DC' },
  toggleText: { color: '#2E64B3', fontWeight: 'bold', fontSize: 15, marginRight: 6 },
  detailContainer: { marginTop: 5, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#E5E5E5' }
});