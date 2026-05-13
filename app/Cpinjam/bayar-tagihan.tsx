import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { collection, getDocs, query, where } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

const C = {
  primary: "#2862B8", bgSoftBlue: "rgba(40, 98, 184, 0.05)", white: "#FFFFFF", dark: "#1A1A1A",
  grayDark: "#4B5563", gray: "#6B7280", grayLight: "#9CA3AF", border: "#E5E7EB",
  redText: "#BE123C", greenText: "#15803D", orange: "#F59E0B",
};

const PAYMENT_METHODS = [
  { id: "caresio_pay", name: "Saldo Aplikasi", isImage: false, icon: "wallet", color: C.primary, type: "ewallet" },
  { id: "gopay", name: "GoPay", isImage: true, logoUrl: "https://play-lh.googleusercontent.com/AdojfiKumvRSrBipGmdwyu3I0vbBHzTGba4fvhufJx-t2YBhBKfcLlZyT1X1gvbO2A", type: "ewallet" },
  { id: "dana", name: "DANA", isImage: true, logoUrl: "https://sc.filehippo.net/images/t_app-icon-l/p/76316949-604a-4906-aa14-590f66eedb97/1734935629/dana-indonesias-digital-wallet-icon.png", type: "ewallet" },
  { id: "ovo", name: "OVO", isImage: true, logoUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQJMps_pJx8BgRLFyc3G6Xf3pyS_DDNYC0T1A&s", type: "ewallet" },
  { id: "shopeepay", name: "ShopeePay", isImage: true, logoUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS1qLbdIUzsUkRFvURGJ51-_TG3nGb8NMD-qg&s", type: "ewallet" },
  { id: "bca", name: "BCA", isImage: true, logoUrl: "https://www.bca.co.id/-/media/Feature/Card/List-Card/Tentang-BCA/Brand-Assets/Logo-BCA/Logo-BCA_Biru.png", type: "bank" },
  { id: "mandiri", name: "Mandiri", isImage: true, logoUrl: "https://i.pinimg.com/1200x/2c/d5/b2/2cd5b2a6bf677e5c9ebb0db09f90f3f5.jpg", type: "bank" },
  { id: "bni", name: "BNI", isImage: true, logoUrl: "https://www.liblogo.com/img-logo/bn7550ff86-bni-logo-file-banknegaraindonesia46-logo-svg-liblogo.png", type: "bank" },
  { id: "bri", name: "BRI", isImage: true, logoUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQr4OZDiwcAduZfDyiqG57FVldpIgwjYtWGVg&s", type: "bank" },
  { id: "bsi", name: "BSI", isImage: true, logoUrl: "https://www.tamanmandirisyariah.com/wp-content/uploads/2022/01/Download-Logo-BANK-SYARIAH-INDONESIA-CDR-dan-PNG.png", type: "bank" },
  { id: "cimb", name: "CIMB Niaga", isImage: true, logoUrl: "https://img.antaranews.com/cache/1200x800/2021/10/28/Screenshot_20211028-230539_Chrome.jpg.webp", type: "bank" },
  { id: "permata", name: "Permata Bank", isImage: true, logoUrl: "https://tuwaga.id/wp-content/uploads/2025/01/FI006-_-Permata-Bank-24-300x215.png", type: "bank" },
  { id: "danamon", name: "Danamon", isImage: true, logoUrl: "https://static.vecteezy.com/system/resources/previews/067/565/514/non_2x/bank-danamon-logo-transparent-without-background-free-png.png", type: "bank" },
  { id: "btn", name: "BTN", isImage: true, logoUrl: "https://www.btn.co.id/-/media/Images/About/Logo/logo-btn-1.png?h=4500&w=4500&hash=2087883B32B8E7C63C2AF40022CA1313", type: "bank" },
  { id: "bjb", name: "Bank BJB", isImage: true, logoUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRGt47Q6chKAt734eg6awq3sViEdIm4nEsOTw&s", type: "bank" },
  { id: "mega", name: "Bank Mega", isImage: true, logoUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGrJpAG_X1Ikov7LYHk-AxHQ5TcusRcUhe4Q&s", type: "bank" },
];

export default function BayarTagihan() {
  const [selectedMethod, setSelectedMethod] = useState("caresio_pay"); 
  const [currentSaldo, setCurrentSaldo] = useState(2233337); 
  const [tagihanAmount, setTagihanAmount] = useState(0);
  const [rincianNama, setRincianNama] = useState("Menghitung tagihan...");
  const [tagihanBulan, setTagihanBulan] = useState("-");

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const savedSaldo = await AsyncStorage.getItem("saldo_aplikasi");
        if (savedSaldo !== null) setCurrentSaldo(parseInt(savedSaldo));

        const tgl1Lunas = await AsyncStorage.getItem("tagihan_1_lunas");
        const tgl15Lunas = await AsyncStorage.getItem("tagihan_2_lunas");

        let currentDummyLoans: any[] = [];
        if (tgl1Lunas === "true" && tgl15Lunas === "true") {
          currentDummyLoans = []; 
        } else if (tgl1Lunas === "true") {
          currentDummyLoans = [
            { title: "RSUD Kota Tasikmalaya", cicilan: 191167, isLunas: false, jatuhTempo: "15 Mei 2026" } 
          ];
        } else {
          currentDummyLoans = [
            { title: "RS Jasa Kartini", cicilan: 516667, isLunas: false, jatuhTempo: "01 Mei 2026" }, 
            { title: "RSUD Kota Tasikmalaya", cicilan: 191167, isLunas: false, jatuhTempo: "15 Mei 2026" } 
          ];
        }

        let firebaseLoans: any[] = [];
        const user = auth.currentUser;
        if (user) {
          const q = query(collection(db, "loans"), where("userId", "==", user.uid), where("status", "==", "approved"));
          const snap = await getDocs(q);
          snap.forEach((doc) => {
            const data = doc.data();
            const rawPinjaman = data.formData?.jumlahPinjaman ? String(data.formData.jumlahPinjaman) : "0";
            const totalAmount = parseInt(rawPinjaman.replace(/[^0-9]/g, '') || "0");
            const cicilanPerBulan = Math.floor((totalAmount / 12) + (totalAmount * 0.02)); 
            firebaseLoans.push({
              title: data.formData?.tindakan || "Pinjaman Medis",
              cicilan: cicilanPerBulan,
              isLunas: false,
              jatuhTempo: "15 Jun 2026" 
            });
          });
        }

        // ✅ URUTAN DIBALIK: Dummy (Mei) duluan, baru Firebase (Juni)
        const allActiveLoans = [...currentDummyLoans, ...firebaseLoans].filter(l => !l.isLunas);
        const tagihanBerikutnya = allActiveLoans.length > 0 ? allActiveLoans[0] : null;

        if (tagihanBerikutnya) {
          setTagihanAmount(tagihanBerikutnya.cicilan);
          setRincianNama(tagihanBerikutnya.title);
          const bulan = tagihanBerikutnya.jatuhTempo ? tagihanBerikutnya.jatuhTempo.split(" ")[1] : "Ini";
          setTagihanBulan(bulan || "Ini");
        } else {
          setTagihanAmount(0);
          setRincianNama("Tidak Ada Tagihan");
          setTagihanBulan("-");
        }
      };
      
      loadData();
    }, [])
  );

  const handleBayar = () => {
    if (tagihanAmount === 0) {
      Alert.alert("Info", "Anda tidak memiliki tagihan aktif saat ini.");
      return;
    }

    const metodeTerpilih = PAYMENT_METHODS.find(m => m.id === selectedMethod)?.name;

    Alert.alert(
      "Konfirmasi Pembayaran",
      `Bayar tagihan Rp${tagihanAmount.toLocaleString('id-ID')} untuk ${rincianNama} menggunakan ${metodeTerpilih}?`,
      [
        { text: "Batal", style: "cancel" },
        { 
          text: "Ya, Bayar", 
          onPress: async () => {
            if (selectedMethod === "caresio_pay") {
              if (currentSaldo < tagihanAmount) {
                Alert.alert("Gagal", "Saldo aplikasi Anda tidak mencukupi.");
                return;
              }
              const sisaSaldo = currentSaldo - tagihanAmount;
              await AsyncStorage.setItem("saldo_aplikasi", sisaSaldo.toString());
            }

            const today = new Date();
            const tglStr = `${today.getDate().toString().padStart(2, '0')} ${tagihanBulan} ${today.getFullYear()}`;

            if (tagihanAmount === 516667) {
              await AsyncStorage.setItem("tagihan_1_lunas", "true"); 
              await AsyncStorage.setItem("tgl_bayar_1", tglStr); 
            } else if (tagihanAmount === 191167) {
              await AsyncStorage.setItem("tagihan_2_lunas", "true"); 
              await AsyncStorage.setItem("tgl_bayar_2", tglStr); 
            } else {
               // Anggap ini tagihan dari Firebase, di simulasi kita set lunas ke dummy tgl 3
               await AsyncStorage.setItem("tagihan_3_lunas", "true"); 
            }

            Alert.alert("Berhasil!", "Pembayaran tagihan Anda sedang diproses.");
            setTimeout(() => router.back(), 1500);
          } 
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent} bounces={false}>
        <View style={styles.header}>
          <View style={styles.wave1} />
          <View style={styles.wave2} />
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Pembayaran</Text>
            <View style={{ width: 28 }} />
          </View>
        </View>

        <View style={styles.mainContent}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total Tagihan (Bulan {tagihanBulan})</Text>
            <Text style={styles.summaryValue}>Rp{tagihanAmount.toLocaleString('id-ID')}</Text>
            <View style={styles.divider} />
            <Text style={styles.detailTitle}>Rincian Tagihan:</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailText}>{rincianNama}</Text>
              <Text style={styles.detailTextB}>Rp{tagihanAmount.toLocaleString('id-ID')}</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>E-WALLET & SALDO</Text>
          <View style={styles.methodCard}>
            {PAYMENT_METHODS.filter(m => m.type === "ewallet").map((method, index, array) => {
              const isSelected = selectedMethod === method.id;
              return (
                <TouchableOpacity key={method.id} style={[styles.methodItem, index === array.length - 1 && { borderBottomWidth: 0 }]} onPress={() => setSelectedMethod(method.id)}>
                  <View style={styles.methodLeft}>
                    <View style={[styles.iconWrap, method.isImage && { backgroundColor: 'transparent' }]}>
                      {method.isImage ? <Image source={{ uri: method.logoUrl }} style={styles.logoImage} resizeMode="contain" /> : <Ionicons name={method.icon as any} size={20} color={method.color} />}
                    </View>
                    <View>
                      <Text style={styles.methodName}>{method.name}</Text>
                      {method.id === "caresio_pay" && (
                        <Text style={styles.methodBalance}>Total Saldo: Rp{currentSaldo.toLocaleString('id-ID')}</Text>
                      )}
                    </View>
                  </View>
                  <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>{isSelected && <View style={styles.radioInner} />}</View>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.sectionTitle, {marginTop: 20}]}>TRANSFER BANK</Text>
          <View style={styles.methodCard}>
            {PAYMENT_METHODS.filter(m => m.type === "bank").map((method, index, array) => {
              const isSelected = selectedMethod === method.id;
              return (
                <TouchableOpacity key={method.id} style={[styles.methodItem, index === array.length - 1 && { borderBottomWidth: 0 }]} onPress={() => setSelectedMethod(method.id)}>
                  <View style={styles.methodLeft}>
                    <View style={[styles.iconWrap, method.isImage && { backgroundColor: 'transparent' }]}>
                      {method.isImage ? <Image source={{ uri: method.logoUrl }} style={styles.logoImage} resizeMode="contain" /> : <Ionicons name={method.icon as any} size={20} color={method.color} />}
                    </View>
                    <Text style={styles.methodName}>{method.name}</Text>
                  </View>
                  <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>{isSelected && <View style={styles.radioInner} />}</View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View>
          <Text style={styles.footerLabel}>Total Pembayaran</Text>
          <Text style={styles.footerAmount}>Rp{tagihanAmount.toLocaleString('id-ID')}</Text>
        </View>
        <TouchableOpacity style={styles.payButton} onPress={handleBayar}>
          <Text style={styles.payButtonText}>Bayar Sekarang</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.primary },
  scrollContent: { backgroundColor: C.white, flexGrow: 1, paddingBottom: 110 },
  header: { backgroundColor: C.primary, paddingTop: 40, paddingBottom: 60, paddingHorizontal: 20, borderBottomLeftRadius: 15, borderBottomRightRadius: 15, position: 'relative', overflow: 'hidden' },
  wave1: { position: 'absolute', width: 300, height: 150, backgroundColor: '#3E76C8', borderRadius: 150, bottom: -80, left: -100, opacity: 0.5 },
  wave2: { position: 'absolute', width: 400, height: 200, backgroundColor: '#3E76C8', borderRadius: 200, bottom: -100, right: -100, opacity: 0.3 },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  mainContent: { paddingHorizontal: 16, marginTop: -30 },
  summaryCard: { backgroundColor: "#fff", borderRadius: 16, padding: 20, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 5, borderWidth: 1, borderColor: '#F3F4F6' },
  summaryLabel: { fontSize: 13, color: C.gray, fontWeight: '500', textAlign: 'center' },
  summaryValue: { fontSize: 32, fontWeight: "700", color: C.primary, textAlign: 'center', marginTop: 4 },
  divider: { height: 1, backgroundColor: C.border, marginVertical: 16 },
  detailTitle: { fontSize: 13, fontWeight: "600", color: C.dark, marginBottom: 10 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  detailText: { fontSize: 13, color: C.grayDark },
  detailTextB: { fontSize: 13, fontWeight: '600', color: C.dark },
  sectionTitle: { marginTop: 24, marginBottom: 12, fontSize: 13, fontWeight: "700", color: C.gray },
  methodCard: { backgroundColor: "#fff", borderRadius: 16, borderWidth: 1, borderColor: '#F3F4F6', overflow: 'hidden' },
  methodItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: C.border },
  methodLeft: { flexDirection: 'row', alignItems: 'center' },
  iconWrap: { width: 42, height: 36, borderRadius: 8, backgroundColor: C.bgSoftBlue, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  methodName: { fontSize: 14, fontWeight: '500', color: C.dark },
  methodBalance: { fontSize: 11, color: C.gray, marginTop: 2 },
  logoImage: { width: 34, height: 24 }, 
  radioOuter: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.grayLight, alignItems: 'center', justifyContent: 'center' },
  radioOuterSelected: { borderColor: C.primary },
  radioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: C.primary },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderTopWidth: 1, borderTopColor: '#E5E7EB', elevation: 10 },
  footerLabel: { fontSize: 12, color: C.gray },
  footerAmount: { fontSize: 18, fontWeight: '700', color: C.primary, marginTop: 2 },
  payButton: { backgroundColor: C.primary, paddingVertical: 14, paddingHorizontal: 24, borderRadius: 12 },
  payButtonText: { color: '#fff', fontSize: 14, fontWeight: '700' }
});