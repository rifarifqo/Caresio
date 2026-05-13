import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

// ✅ 1. IMPORT FIREBASE (Sesuaikan path-nya, kalau file ini di dalam folder (tabs) berarti pakai "../../")
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

// --- TEMA WARNA CAKREP ---
const C = {
  primary: "#2E64B3", 
  bgSoftBlue: "rgba(46, 100, 179, 0.05)", 
  waveSoft: "rgba(46, 100, 179, 0.08)",
  white: "#FFFFFF",
  dark: "#1A1A1A",
  gray: "#666666",
  border: "#E2E8F0", 
  green: "#4CAF50",
  greenLight: "#E8F5E9",
  red: "#E53935",
  redLight: "#FFEBEE",
};

type MenuProps = {
  icon: any;
  title: string;
  desc: string;
  onPress?: () => void;
};

export default function Saya() {
  const [totalMasuk, setTotalMasuk] = useState(0);
  const [totalKeluar, setTotalKeluar] = useState(0);

  // ✅ 2. STATE BUAT NYIMPEN NAMA DARI FIREBASE
  const [userName, setUserName] = useState("Pengguna");

  useFocusEffect(
    useCallback(() => {
      const loadAktivitas = async () => {
        try {
          const tgl1Lunas = await AsyncStorage.getItem("tagihan_1_lunas");
          const tgl15Lunas = await AsyncStorage.getItem("tagihan_2_lunas");

          let calculatedKeluar = 0;
          let calculatedMasuk = 0;

          if (tgl15Lunas === "true") calculatedKeluar += 233333;
          if (tgl1Lunas === "true") calculatedKeluar += 533333;

          const staticData = [
            { amount: "-Rp233.333", type: "out" },
            { amount: "+Rp500.000", type: "in" },
            { amount: "-Rp533.333", type: "out" },
            { amount: "-Rp233.333", type: "out" },
            { amount: "+Rp1.000.000", type: "in" },
            { amount: "-Rp533.333", type: "out" },
            { amount: "-Rp233.333", type: "out" },
            { amount: "+Rp1.000.000", type: "in" },
            { amount: "-Rp533.333", type: "out" },
            { amount: "-Rp233.333", type: "out" },
            { amount: "+Rp1.000.000", type: "in" },
            { amount: "-Rp533.333", type: "out" },
            { amount: "-Rp233.333", type: "out" },
            { amount: "+Rp1.000.000", type: "in" },
            { amount: "-Rp233.333", type: "out" },
            { amount: "+Rp500.000", type: "in" },
            { amount: "-Rp233.333", type: "out" },
            { amount: "-Rp233.333", type: "out" },
            { amount: "+Rp1.000.000", type: "in" }
          ];

          staticData.forEach(item => {
            const num = parseInt(item.amount.replace(/[^0-9]/g, ''));
            if (item.type === "in") {
              calculatedMasuk += num;
            } else if (item.type === "out") {
              calculatedKeluar += num;
            }
          });

          setTotalMasuk(calculatedMasuk);
          setTotalKeluar(calculatedKeluar);

        } catch (error) {
          console.log(error);
        }
      };
      loadAktivitas();
    }, [])
  );

  // ✅ 3. FUNGSI NARIK NAMA DARI FIRESTORE
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const currentUser = auth.currentUser;
        if (currentUser) {
          const userDoc = await getDoc(doc(db, "users", currentUser.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setUserName(data.nama ? data.nama : "Pengguna");
          }
        }
      } catch (error) {
        console.log("Error mengambil data profil:", error);
      }
    };
    fetchUserData();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      
      <View style={styles.headerBg}>
        <View style={styles.blob1} />
        <View style={styles.blob2} />
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContainer} 
        showsVerticalScrollIndicator={false}
      >
        
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            {/* ✅ 4. HURUF AVATAR OTOMATIS */}
            <Text style={styles.avatarText}>{userName.charAt(0).toUpperCase()}</Text>
          </View>
          {/* ✅ 5. NAMA OTOMATIS */}
          <Text style={[styles.name, { textTransform: 'capitalize' }]}>{userName}</Text>
        </View>

        <View style={styles.moneyCard}>
          <View style={styles.moneyItem}>
            <View style={[styles.moneyIconBg, { backgroundColor: C.greenLight }]}>
              <Ionicons name="arrow-down" size={18} color={C.green} />
            </View>
            <View style={{ marginLeft: 12 }}>
              <Text style={styles.moneyTitle}>Uang Masuk</Text>
              <Text style={styles.moneyValue}>Rp{totalMasuk.toLocaleString('id-ID')}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.moneyItem}>
            <View style={[styles.moneyIconBg, { backgroundColor: C.redLight }]}>
              <Ionicons name="arrow-up" size={18} color={C.red} />
            </View>
            <View style={{ marginLeft: 12 }}>
              <Text style={styles.moneyTitle}>Uang Keluar</Text>
              <Text style={styles.moneyValue}>Rp{totalKeluar.toLocaleString('id-ID')}</Text>
            </View>
          </View>
        </View>

        <View style={styles.menuContainer}>
          <MenuItem
            icon="person-outline"
            title="Profil Saya"
            desc="Lihat detail profil Anda"
            onPress={() => router.push("/profil")}
          />
          <MenuItem
            icon="settings-outline"
            title="Pengaturan"
            desc="Atur keamanan, privasi, dan preferensi akun"
            onPress={() => router.push("/pengaturan")}
          />
          <MenuItem
            icon="information-circle-outline"
            title="Info Umum"
            desc="Pelajari informasi dan ketentuan aplikasi"
            onPress={() => router.push("/info umum" as any)}
          />
          <MenuItem
            icon="person-outline"
            title="Pusat Bantuan"
            desc="Dapatkan jawaban atas pertanyaan Anda"
            onPress={() => router.push("/pusat bantuan" as any)}
          />
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={() => router.replace("/login")}>
          <Text style={styles.logoutText}>Keluar</Text>
        </TouchableOpacity>

      </ScrollView>

      <View style={styles.bottomNav}>
        <View style={styles.navItem}>
          <Ionicons name="home" size={26} color="#4A4A4A" />
          <Text style={styles.navText}>Beranda</Text>
        </View>
        <View style={styles.navItem}>
          <Ionicons name="time-outline" size={26} color="#4A4A4A" />
          <Text style={styles.navText}>Aktivitas</Text>
        </View>
        <View style={styles.navItem}>
          <Ionicons name="document-text-outline" size={26} color="#4A4A4A" />
          <Text style={styles.navText}>Simulasi</Text>
        </View>
        <View style={styles.navItem}>
          <Ionicons name="person" size={26} color={C.primary} />
          <Text style={[styles.navText, { color: C.primary }]}>Saya</Text>
        </View>
      </View>

    </SafeAreaView>
  );
}

// ══════════════════════════════════════════════════════════════
// KOMPONEN ITEM MENU
// ══════════════════════════════════════════════════════════════
function MenuItem({ icon, title, desc, onPress }: MenuProps) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.menuLeft}>
        <View style={styles.menuIconWrap}>
          <Ionicons name={icon} size={22} color={C.primary} />
        </View>
        <View style={{ marginLeft: 14, flex: 1 }}>
          <Text style={styles.menuTitle}>{title}</Text>
          <Text style={styles.menuDesc}>{desc}</Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#000" />
    </TouchableOpacity>
  );
}

// ══════════════════════════════════════════════════════════════
// STYLING CSS
// ══════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  safeArea: { 
    flex: 1, 
    backgroundColor: C.white,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0
  },
  
  scrollContainer: { 
    flexGrow: 1, 
    paddingBottom: 20 
  },

  headerBg: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 350,
    overflow: 'hidden',
    backgroundColor: C.white,
    zIndex: -1,
  },
  blob1: { position: 'absolute', width: 700, height: 400, borderRadius: 350, backgroundColor: C.waveSoft, top: -150, left: -150 },
  blob2: { position: 'absolute', width: 600, height: 350, borderRadius: 300, backgroundColor: C.bgSoftBlue, top: -100, right: -100 },

  profileSection: {
    alignItems: "center",
    paddingTop: 50,
    marginBottom: 25,
  },
  avatar: {
    width: 105,
    height: 105,
    borderRadius: 52.5,
    backgroundColor: C.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { color: C.white, fontSize: 50, fontWeight: "300" },
  name: { marginTop: 14, fontSize: 22, fontWeight: "400", color: C.dark },

  moneyCard: {
    flexDirection: "row",
    backgroundColor: C.bgSoftBlue, 
    marginHorizontal: 20,
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "space-between",
  },
  moneyItem: { flexDirection: "row", alignItems: "center", flex: 1, paddingLeft: 5 },
  moneyIconBg: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  moneyTitle: { fontSize: 13, color: C.primary, fontWeight: "500", marginBottom: 4 },
  moneyValue: { fontSize: 13.5, fontWeight: "700", color: C.dark },
  divider: { width: 1, backgroundColor: "#D1D9E6", height: 45 },

  menuContainer: { marginTop: 24, paddingHorizontal: 20 },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: C.bgSoftBlue, 
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  menuLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
  menuIconWrap: { 
    width: 44, height: 44, 
    borderRadius: 12, 
    backgroundColor: "rgba(46, 100, 179, 0.1)", 
    alignItems: "center", 
    justifyContent: "center" 
  },
  menuTitle: { fontSize: 15, color: C.primary, fontWeight: "500", marginBottom: 3 },
  menuDesc: { fontSize: 11, color: C.dark, fontWeight: "400" }, 

  logoutBtn: {
    marginTop: 20,
    marginBottom: 30,
    alignItems: "center",
  },
  logoutText: {
    color: "#B71C1C", 
    fontSize: 16,
    fontWeight: "400"
  },

  bottomNav: {
    flexDirection: "row",
    backgroundColor: C.white,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
    justifyContent: "space-around",
    paddingBottom: Platform.OS === 'ios' ? 25 : 12,
  },
  navItem: { alignItems: "center", justifyContent: "center" },
  navText: { fontSize: 10, marginTop: 4, color: "#4A4A4A", fontWeight: "500" }
});