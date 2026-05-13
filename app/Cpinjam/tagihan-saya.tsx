import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { router } from "expo-router";
import React, { useCallback, useLayoutEffect, useState } from "react";
import {
  Alert,
  Modal,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// ✅ TAMBAHKAN addDoc & serverTimestamp UNTUK NOTIFIKASI
import { addDoc, collection, getDocs, query, serverTimestamp, where } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

const C = {
  primary: "#2862B8",
  background: "#FFFFFF",
  white: "#FFFFFF",
  dark: "#1A1A1A",
  grayDark: "#4B5563",
  gray: "#6B7280",
  grayLight: "#9CA3AF",
  border: "#E5E7EB",
  redBg: "#FFF1F2",
  redText: "#BE123C",
  blueBg: "#F0F5FA",
  greenText: "#15803D",
  greenCheck: "#5EBA55",
};

const OLD_TRX = [
  { title: "Pembayaran Cicilan", place: "RSUD Kota Tasikmalaya", date: "14 Apr 2026", amount: "-Rp191.167" },
  { title: "Pembayaran Cicilan", place: "RS Jasa Kartini", date: "29 Mar 2026", amount: "-Rp516.667" },
  { title: "Pembayaran Cicilan", place: "RSUD Kota Tasikmalaya", date: "13 Mar 2026", amount: "-Rp191.167" },
  { title: "Pembayaran Cicilan", place: "RS Jasa Kartini", date: "27 Feb 2026", amount: "-Rp516.667" },
  { title: "Pembayaran Cicilan", place: "RSUD Kota Tasikmalaya", date: "14 Feb 2026", amount: "-Rp191.167" },
  { title: "Pembayaran Cicilan", place: "RS Jasa Kartini", date: "30 Jan 2026", amount: "-Rp516.667" },
  { title: "Pembayaran Cicilan", place: "RSUD Kota Tasikmalaya", date: "12 Jan 2026", amount: "-Rp191.167" },
  { title: "Pembayaran Cicilan", place: "RS Jasa Kartini", date: "28 Des 2025", amount: "-Rp516.667" },
  { title: "Dana Dicairkan", place: "RS Jasa Kartini", date: "01 Jan 2026", amount: "+Rp5.000.000" },
  { title: "Pembayaran Cicilan", place: "RSUD Kota Tasikmalaya", date: "13 Des 2025", amount: "-Rp191.167" },
  { title: "Pembayaran Cicilan", place: "RSUD Kota Tasikmalaya", date: "14 Nov 2025", amount: "-Rp191.167" },
  { title: "Pembayaran Cicilan", place: "RSUD Kota Tasikmalaya", date: "12 Okt 2025", amount: "-Rp191.167" },
  { title: "Pembayaran Cicilan", place: "RSUD Kota Tasikmalaya", date: "14 Sep 2025", amount: "-Rp191.167" },
  { title: "Dana Dicairkan", place: "RSUD Kota Tasikmalaya", date: "15 Agu 2025", amount: "+Rp1.850.000" }
];

const LoanCard = ({ title, subtitle, cicilan, jatuhTempo, progress, sisa }: any) => {
  return (
    <View style={styles.loanCard}>
      <Text style={styles.loanTitle}>{title}</Text>
      <Text style={styles.loanSubtitle}>{subtitle}</Text>
      <View style={styles.rowBox}>
        <View style={styles.boxBlue}>
          <Text style={styles.boxLabel}>Cicilan/Bulan</Text>
          <Text style={styles.boxValue}>RP{cicilan}</Text>
        </View>
        <View style={styles.boxRed}>
          <Text style={styles.boxLabel}>Jatuh Tempo</Text>
          <Text style={[styles.boxValue, styles.redText]}>{jatuhTempo}</Text>
        </View>
      </View>
      <Text style={styles.progressLabel}>Progres pelunasan</Text>
      <View style={styles.progressBarWrapper}>
        <View style={styles.progressBarBg} />
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>
      <Text style={styles.sisaText}>{sisa}</Text>
    </View>
  );
};

const TransactionCard = ({ title, place, date, amount, onPress }: any) => {
  return (
    <TouchableOpacity style={styles.trxCard} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.trxLeft}>
        <Text style={styles.trxTitle}>{title}</Text>
        <Text style={styles.trxSubtitle}>{place}</Text>
        <Text style={styles.trxDate}>{date}</Text>
      </View>
      <Text style={styles.trxAmount}>{amount}</Text>
    </TouchableOpacity>
  );
};

export default function CPinjam() {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState("tagihan");
  const [loansData, setLoansData] = useState<any[]>([]);
  const [summaryData, setSummaryData] = useState({ sisa: "0Jt", terbayar: "0Jt" });
  const [paidTrx, setPaidTrx] = useState<any[]>([]);
  
  const [sisaLimit, setSisaLimit] = useState(50000000);

  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedTrx, setSelectedTrx] = useState<any>(null);
  const [pengajuanStatus, setPengajuanStatus] = useState(0); 
  const [ratingVal, setRatingVal] = useState(0);
  const [teksUlasan, setTeksUlasan] = useState(""); 

  const resetKeAwal = async () => {
    await AsyncStorage.setItem("saldo_aplikasi", "2233337"); 
    await AsyncStorage.removeItem("tagihan_1_lunas"); 
    await AsyncStorage.removeItem("tagihan_2_lunas"); 
    await AsyncStorage.removeItem("tagihan_3_lunas"); 
    await AsyncStorage.removeItem("tgl_bayar_1"); 
    await AsyncStorage.removeItem("tgl_bayar_2");
    await AsyncStorage.removeItem("status_pengajuan_baru");
    await AsyncStorage.removeItem("ulasan_baru"); 
    setPengajuanStatus(0);
    setTeksUlasan("");
    setRefreshKey(prev => prev + 1); 
    Alert.alert("Reset Berhasil! 🔄", "Data kembali ke bulan Mei, Saldo utuh, & Status pengajuan kosong.");
  };

  useFocusEffect(
    useCallback(() => {
      const checkPaymentStatus = async () => {
        const statusPengajuanStr = await AsyncStorage.getItem("status_pengajuan_baru");
        const currStatusPengajuan = statusPengajuanStr ? parseInt(statusPengajuanStr) : 0;
        setPengajuanStatus(currStatusPengajuan);

        const tgl1Lunas = await AsyncStorage.getItem("tagihan_1_lunas");
        const tgl15Lunas = await AsyncStorage.getItem("tagihan_2_lunas");
        const tglBayar1 = await AsyncStorage.getItem("tgl_bayar_1");
        const tglBayar2 = await AsyncStorage.getItem("tgl_bayar_2");
        const tagihan3Lunas = await AsyncStorage.getItem("tagihan_3_lunas"); 

        let newTrxList: any[] = [];
        if (tagihan3Lunas === "true") newTrxList.push({ title: "Pembayaran Cicilan", place: "Pinjaman Baru", date: "Hari ini", amount: "Lunas" });
        if (tgl15Lunas === "true" && tglBayar2) newTrxList.push({ title: "Pembayaran Cicilan", place: "RSUD Kota Tasikmalaya", date: tglBayar2, amount: "-Rp191.167" });
        if (tgl1Lunas === "true" && tglBayar1) newTrxList.push({ title: "Pembayaran Cicilan", place: "RS Jasa Kartini", date: tglBayar1, amount: "-Rp516.667" });
        
        let currentDummyLoans: any[] = [];

        if (tgl1Lunas === "true" && tgl15Lunas === "true") {
          currentDummyLoans = [
            { id: 1, title: "RS Jasa Kartini", subtitle: "Operasi Apendistis", cicilan: 516667, formatCicilan: "516.667", jatuhTempo: "01 Jun 2026", isLunas: false, progress: 42, sisa: 7, tenor: 12, plafon: 5000000 }, 
            { id: 2, title: "RSUD Kota Tasikmalaya", subtitle: "Rawat Inap & Obat", cicilan: 191167, formatCicilan: "191.167", jatuhTempo: "15 Jun 2026", isLunas: false, progress: 83, sisa: 2, tenor: 12, plafon: 1850000 } 
          ];
        } else if (tgl1Lunas === "true") {
          currentDummyLoans = [
            { id: 1, title: "RS Jasa Kartini", subtitle: "Operasi Apendistis", cicilan: 516667, formatCicilan: "516.667", jatuhTempo: "01 Jun 2026", isLunas: true, progress: 100, sisa: 0, tenor: 12, plafon: 5000000 }, 
            { id: 2, title: "RSUD Kota Tasikmalaya", subtitle: "Rawat Inap & Obat", cicilan: 191167, formatCicilan: "191.167", jatuhTempo: "15 Mei 2026", isLunas: false, progress: 75, sisa: 3, tenor: 12, plafon: 1850000 } 
          ];
        } else {
          currentDummyLoans = [
            { id: 1, title: "RS Jasa Kartini", subtitle: "Operasi Apendistis", cicilan: 516667, formatCicilan: "516.667", jatuhTempo: "01 Mei 2026", isLunas: false, progress: 33, sisa: 8, tenor: 12, plafon: 5000000 }, 
            { id: 2, title: "RSUD Kota Tasikmalaya", subtitle: "Rawat Inap & Obat", cicilan: 191167, formatCicilan: "191.167", jatuhTempo: "15 Mei 2026", isLunas: false, progress: 75, sisa: 3, tenor: 12, plafon: 1850000 } 
          ];
        }

        try {
          let firebaseLoans: any[] = [];
          const user = auth.currentUser;
          if (user) {
            // ✅ CARI SEMUA PINJAMAN USER (TERMASUK YANG PENDING)
            const q = query(collection(db, "loans"), where("userId", "==", user.uid));
            const snap = await getDocs(q);
            
            snap.forEach((doc) => {
              const data = doc.data();
              const rawPinjaman = data.formData?.jumlahPinjaman ? String(data.formData.jumlahPinjaman) : "0";
              const totalAmount = parseInt(rawPinjaman.replace(/[^0-9]/g, '') || "0");
              const tenor = 12;
              const cicilanPerBulan = Math.floor((totalAmount / tenor) + (totalAmount * 0.02));

              // ✅ LOGIKA SAKTI: Masuk jadi pinjaman aktif kalau Disetujui ATAU Stepper udah sampe Dicairkan (Tahap 4)
              const isSimulatedActive = data.status === "pending" && currStatusPengajuan >= 4;
              const isApproved = data.status === "approved" || isSimulatedActive;

              if (isApproved) {
                firebaseLoans.push({
                  id: doc.id,
                  title: data.formData?.tindakan || "Pinjaman Medis",
                  subtitle: data.formData?.jenisAset || "Jaminan Aset",
                  cicilan: cicilanPerBulan,
                  formatCicilan: cicilanPerBulan.toLocaleString('id-ID'),
                  jatuhTempo: "15 Jun 2026", 
                  isLunas: tagihan3Lunas === "true", 
                  progress: 0, 
                  sisa: tenor, 
                  tenor: tenor,
                  plafon: totalAmount 
                });

                // ✅ MASUKIN TRANSAKSI DANA DICAIRKAN KE RIWAYAT (Bila belum lunas)
                if (tagihan3Lunas !== "true" && isSimulatedActive) {
                  newTrxList.unshift({
                    title: "Dana Dicairkan",
                    place: data.formData?.pasien ? `A.n ${data.formData.pasien}` : "Rumah Sakit Mitra",
                    date: "Hari ini",
                    amount: `+Rp${totalAmount.toLocaleString('id-ID')}`
                  });
                }
              }
            });
          }

          setPaidTrx(newTrxList);
          const allLoans = [...currentDummyLoans, ...firebaseLoans];
          
          let totalSisaRupiah = 0;
          let totalTerbayarRupiah = 0;
          let limitBerjalan = 50000000; 

          allLoans.forEach(loan => {
            if (loan.isLunas) {
              limitBerjalan += 2000000; 
            } else {
              limitBerjalan -= loan.plafon;
              totalSisaRupiah += (loan.sisa * loan.cicilan);
              const bulanSudahDibayar = loan.tenor - loan.sisa;
              totalTerbayarRupiah += (bulanSudahDibayar * loan.cicilan);
            }
          });

          setSisaLimit(limitBerjalan);

          const formatKeJt = (angka: number) => {
            if(angka === 0) return "0Jt";
            return (angka / 1000000).toFixed(1).replace('.', ',') + "Jt";
          };

          setSummaryData({ sisa: formatKeJt(totalSisaRupiah), terbayar: formatKeJt(totalTerbayarRupiah) });
          setLoansData(allLoans.filter(l => !l.isLunas)); 
        } catch (error) {
          console.log("Gagal hitung:", error);
          setLoansData(currentDummyLoans.filter(l => !l.isLunas));
        }
      };
      checkPaymentStatus();
    }, [refreshKey]) 
  );

  const tagihanBerikutnya = loansData.find(item => item.isLunas === false);
  const nominalTagihan = tagihanBerikutnya ? tagihanBerikutnya.cicilan : 0;
  const jatuhTempoTerdekat = tagihanBerikutnya ? tagihanBerikutnya.jatuhTempo : "Selesai";

  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const handleOpenDetail = (trx: any) => {
    const randomCode = "CPJ" + Math.floor(10000000 + Math.random() * 90000000);
    setSelectedTrx({ ...trx, method: "Saldo Aplikasi", kode: randomCode });
  };

  // ✅ FUNGSI ADVANCE SIMULASI: NGE-TRIGGER NOTIF & UPDATE DATA SAAT CAIR
  const advanceSimulasiStatus = async () => {
    if (pengajuanStatus >= 1 && pengajuanStatus < 5) {
      const nextStatus = pengajuanStatus + 1;
      await AsyncStorage.setItem("status_pengajuan_baru", nextStatus.toString());
      setPengajuanStatus(nextStatus);

      // Kalau masuk tahap 4 (Dicairkan), kita tembak notifikasi ke Firebase!
      if (nextStatus === 4) {
        try {
          if (auth.currentUser) {
            await addDoc(collection(db, "notifications"), {
              userId: auth.currentUser.uid,
              title: "Dana Telah Dicairkan! 🎉",
              message: "Pengajuan pinjaman Anda telah disetujui dan dana telah berhasil dicairkan ke Rumah Sakit Mitra.",
              type: "loan_disbursed",
              isRead: false,
              createdAt: serverTimestamp()
            });
          }
        } catch (e) {
          console.log("Gagal kirim notif pencairan", e);
        }
        
        // Refresh layar biar Pinjaman & Sisa Tagihan langsung nambah
        setRefreshKey(prev => prev + 1);
      }
    }
  };

  const renderPengajuanUI = () => {
    if (pengajuanStatus === 0) {
      return (
        <View style={styles.ajukanWrapper}>
          <TouchableOpacity style={styles.ajukanButton} onPress={() => (router as any).push("/ajukan pinjaman/ajukan 1")} >
            <Text style={styles.ajukanText}>+ Ajukan Pinjaman</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (pengajuanStatus >= 1 && pengajuanStatus <= 4) {
      const progressWidth = pengajuanStatus === 1 ? '0%' : pengajuanStatus === 2 ? '33%' : pengajuanStatus === 3 ? '66%' : '100%';
      return (
        <TouchableOpacity style={styles.statusWrapper} activeOpacity={0.9} onPress={advanceSimulasiStatus}>
          <Text style={styles.statusTitle}>Status Pengajuan</Text>
          <Text style={styles.statusSubtitle}>Pengajuan Hari Ini</Text>
          <View style={styles.stepperContainer}>
            <View style={styles.stepperLineBg} />
            <View style={[styles.stepperLineActive, { width: progressWidth }]} />
            <View style={styles.stepItem}>
              <View style={[styles.stepCircle, pengajuanStatus >= 1 && styles.stepCircleActive]}>{pengajuanStatus >= 1 && <Ionicons name="checkmark" size={20} color="#fff" />}</View>
              <Text style={styles.stepLabel}>Diajukan</Text>
            </View>
            <View style={styles.stepItem}>
              <View style={[styles.stepCircle, pengajuanStatus >= 2 && styles.stepCircleActive]}>{pengajuanStatus >= 2 && <Ionicons name="checkmark" size={20} color="#fff" />}</View>
              <Text style={styles.stepLabel}>Verifikasi</Text>
            </View>
            <View style={styles.stepItem}>
              <View style={[styles.stepCircle, pengajuanStatus >= 3 && styles.stepCircleActive]}>{pengajuanStatus >= 3 && <Ionicons name="checkmark" size={20} color="#fff" />}</View>
              <Text style={styles.stepLabel}>Disetujui</Text>
            </View>
            <View style={styles.stepItem}>
              <View style={[styles.stepCircle, pengajuanStatus >= 4 && styles.stepCircleActive]}>{pengajuanStatus >= 4 && <Ionicons name="checkmark" size={20} color="#fff" />}</View>
              <Text style={styles.stepLabel}>Dicairkan</Text>
            </View>
          </View>
          <Text style={styles.hintText}>*(Simulasi: Klik kotak ini seolah admin menyetujui)*</Text>
        </TouchableOpacity>
      );
    }

    if (pengajuanStatus === 5) {
      return (
        <View style={styles.statusWrapper}>
          <View style={styles.ratingStarsContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity key={star} onPress={() => setRatingVal(star)}>
               <Ionicons name={star <= ratingVal ? "star" : "star"} size={42} color={star <= ratingVal ? "#f9c710" : "#dbd9d1"} style={{marginHorizontal: 6}} />
              </TouchableOpacity>
            ))}
          </View>
          <TextInput 
            style={styles.ratingInput} 
            placeholder="Berikan ulasan Anda..."
            placeholderTextColor="#afa99c"
            returnKeyType="send"
            value={teksUlasan}
            onChangeText={setTeksUlasan} 
            onSubmitEditing={async () => {
              Alert.alert("Terima Kasih!", "Rating Anda berhasil disimpan.");
              if (teksUlasan.trim() !== "") await AsyncStorage.setItem("ulasan_baru", teksUlasan);
              await AsyncStorage.removeItem("status_pengajuan_baru"); 
              setPengajuanStatus(0); 
              setRatingVal(0);
              setRefreshKey(prev => prev + 1); 
            }}
          />
        </View>
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent} bounces={false}>
        <View style={styles.header}>
          <View style={styles.wave1} /><View style={styles.wave2} />
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="chevron-back" size={28} color="#fff" /></TouchableOpacity>
            <Text style={styles.headerTitle}>CPinjam</Text>
            <TouchableOpacity onPress={resetKeAwal}><Ionicons name="refresh" size={24} color="#fff" /></TouchableOpacity>
          </View>
          <Text style={styles.limitLabel}>Limit Pembiayaan</Text>
          <Text style={styles.limitValue}>Rp{sisaLimit.toLocaleString('id-ID')}</Text>
        </View>

        <View style={styles.mainContent}>
          <View style={styles.tagihanCard}>
            <View style={styles.rowBetween}>
              <View>
                <Text style={styles.tagihanLabel}>Tagihan Selanjutnya</Text>
                <Text style={styles.tagihanValue}>Rp{nominalTagihan.toLocaleString('id-ID')}</Text>
                <View style={styles.jatuhTempoRow}>
                  <Ionicons name="alert-circle-outline" size={14} color={C.gray} />
                  <Text style={styles.jatuhTempoText}>Jatuh Tempo {jatuhTempoTerdekat}</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.buttonBayar} onPress={() => (router as any).push("/Cpinjam/bayar-tagihan")}><Text style={styles.buttonBayarText}>Bayar Tagihan</Text></TouchableOpacity>
            </View>
            <View style={styles.tabContainer}>
              <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab("tagihan")}><Text style={activeTab === "tagihan" ? styles.tabActive : styles.tabInactive}>Tagihan Saya</Text>{activeTab === "tagihan" && <View style={styles.activeLine} />}</TouchableOpacity>
              <View style={styles.divider} />
              <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab("transaksi")}><Text style={activeTab === "transaksi" ? styles.tabActive : styles.tabInactive}>Transaksi</Text>{activeTab === "transaksi" && <View style={styles.activeLine} />}</TouchableOpacity>
            </View>
          </View>

          {activeTab === "tagihan" ? (
            <View>
              {renderPengajuanUI()}
              
              <View style={styles.summaryRow}>
                <View style={styles.summaryCard}><Text style={[styles.summaryValue, { color: C.primary }]}>{loansData.length}</Text><Text style={styles.summaryLabel}>Pinjaman Aktif</Text></View>
                <View style={styles.summaryCard}><Text style={[styles.summaryValue, { color: C.redText }]}>{summaryData.sisa}</Text><Text style={styles.summaryLabel}>Sisa Tagihan</Text></View>
                <View style={styles.summaryCard}><Text style={[styles.summaryValue, { color: C.greenText }]}>{summaryData.terbayar}</Text><Text style={styles.summaryLabel}>Terbayar</Text></View>
              </View>
              <Text style={styles.sectionTitle}>PINJAMAN AKTIF</Text>
              {loansData.map((loan) => (
                <LoanCard key={loan.id} title={loan.title} subtitle={loan.subtitle} cicilan={loan.formatCicilan} jatuhTempo={loan.jatuhTempo} progress={loan.progress} sisa={`Sisa ${loan.sisa} bln dari tenor ${loan.tenor} bln`} />
              ))}
            </View>
          ) : (
            <View>
              {renderPengajuanUI()}
              
              <Text style={styles.sectionTitle}>RIWAYAT TRANSAKSI</Text>
              {paidTrx.map((trx, index) => ( <TransactionCard key={`new-${index}`} {...trx} onPress={() => handleOpenDetail(trx)} /> ))}
              {OLD_TRX.map((trx, index) => ( <TransactionCard key={`old-${index}`} {...trx} onPress={() => handleOpenDetail(trx)} /> ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* MODAL TRANSAKSI */}
      <Modal visible={!!selectedTrx} transparent={true} animationType="fade" statusBarTranslucent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Detail Transaksi</Text>
              <TouchableOpacity onPress={() => setSelectedTrx(null)}>
                <Ionicons name="close" size={24} color={C.dark} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={styles.modalDetailTitle}>{selectedTrx?.title}</Text>
              <Text style={styles.modalDetailPlace}>{selectedTrx?.place}</Text>
              
              <View style={styles.detailRowModal}>
                <Text style={styles.detailLabelModal}>Status</Text>
                <Text style={[styles.detailValueModal, {color: C.greenText, fontWeight: '700'}]}>Berhasil</Text>
              </View>
              <View style={styles.detailRowModal}>
                <Text style={styles.detailLabelModal}>Tanggal</Text>
                <Text style={styles.detailValueModal}>{selectedTrx?.date}</Text>
              </View>
              <View style={styles.detailRowModal}>
                <Text style={styles.detailLabelModal}>Nominal</Text>
                <Text style={[styles.detailValueModal, {fontWeight: 'bold', fontSize: 16}]}>{selectedTrx?.amount}</Text>
              </View>
              <View style={styles.dividerModal} />
              <View style={styles.detailRowModal}>
                <Text style={styles.detailLabelModal}>Metode</Text>
                <Text style={styles.detailValueModal}>{selectedTrx?.method}</Text>
              </View>
              <View style={styles.detailRowModal}>
                <Text style={styles.detailLabelModal}>Kode</Text>
                <Text style={[styles.detailValueModal, {color: C.primary, fontWeight: '600'}]}>{selectedTrx?.kode}</Text>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.primary },
  scrollContent: { backgroundColor: C.background, flexGrow: 1, paddingBottom: 40 },
  header: { backgroundColor: C.primary, paddingTop: 40, paddingBottom: 90, paddingHorizontal: 20, borderBottomLeftRadius: 15, borderBottomRightRadius: 15, position: 'relative', overflow: 'hidden' },
  wave1: { position: 'absolute', width: 300, height: 150, backgroundColor: '#3E76C8', borderRadius: 150, bottom: -80, left: -100, opacity: 0.5 },
  wave2: { position: 'absolute', width: 400, height: 200, backgroundColor: '#3E76C8', borderRadius: 200, bottom: -100, right: -100, opacity: 0.3 },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  limitLabel: { marginTop: 25, fontSize: 13, color: "#D6E4FF" },
  limitValue: { fontSize: 25, fontWeight: "600", color: "#fff", marginTop: 4 },
  mainContent: { paddingHorizontal: 16, marginTop: -60 },
  tagihanCard: { backgroundColor: "#fff", borderRadius: 16, paddingTop: 20, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 5, borderWidth: 1, borderColor: '#F3F4F6' },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20 },
  tagihanLabel: { fontSize: 13, color: '#111827', fontWeight: '500' },
  tagihanValue: { fontSize: 20, fontWeight: "700", color: '#111827', marginTop: 4 },
  jatuhTempoRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  jatuhTempoText: { fontSize: 10, color: C.gray, marginLeft: 4 },
  buttonBayar: { backgroundColor: C.primary, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
  buttonBayarText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  tabContainer: { flexDirection: "row", marginTop: 20, borderTopWidth: 1, borderColor: C.border },
  tabItem: { flex: 1, alignItems: "center", paddingVertical: 16, position: 'relative' },
  tabActive: { fontSize: 14, fontWeight: "600", color: C.primary },
  tabInactive: { fontSize: 14, color: '#111827', fontWeight: "500" },
  activeLine: { position: 'absolute', bottom: -1, height: 3, width: "70%", borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: C.primary },
  divider: { width: 1, height: '60%', backgroundColor: C.border, alignSelf: 'center' },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 20 },
  summaryCard: { width: "31%", paddingVertical: 16, borderRadius: 12, alignItems: "center", backgroundColor: "#fff", borderWidth: 1, borderColor: '#F3F4F6', shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 2 },
  summaryValue: { fontSize: 18, fontWeight: "600" },
  summaryLabel: { fontSize: 11, color: C.grayLight, marginTop: 4 },
  sectionTitle: { marginTop: 24, marginBottom: 3, fontSize: 16, fontWeight: "600", color: '#111827', letterSpacing: 0.5 },
  loanCard: { marginTop: 10, padding: 16, borderRadius: 16, backgroundColor: "#fff", borderWidth: 1, borderColor: '#F3F4F6', shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  loanTitle: { fontSize: 14, fontWeight: "600", color: '#111827' },
  loanSubtitle: { fontSize: 12, color: C.gray, marginTop: 2, marginBottom: 16 },
  rowBox: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  boxBlue: { flex: 1, paddingVertical: 12, paddingHorizontal: 12, borderRadius: 8, backgroundColor: C.blueBg },
  boxRed: { flex: 1, paddingVertical: 12, paddingHorizontal: 12, borderRadius: 8, backgroundColor: C.redBg },
  boxLabel: { fontSize: 11, color: C.grayDark },
  boxValue: { fontSize: 16, fontWeight: "700", color: '#111827', marginTop: 4 },
  redText: { color: C.redText, fontWeight: '600' },
  progressLabel: { marginTop: 16, fontSize: 11, color: C.grayDark },
  progressBarWrapper: { height: 6, marginTop: 6, position: 'relative', justifyContent: 'center' },
  progressBarBg: { position: 'absolute', width: '100%', height: 6, borderRadius: 10, backgroundColor: '#8C8C8C' },
  progressFill: { height: 6, borderRadius: 10, backgroundColor: C.primary },
  sisaText: { marginTop: 6, fontSize: 11, color: C.gray },
  trxCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 16, borderRadius: 14, marginTop: 10, borderWidth: 1, borderColor: '#F3F4F6', shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 5, elevation: 2 },
  trxLeft: { flex: 1 },
  trxTitle: { fontSize: 14, fontWeight: '500', color: '#111827' },
  trxSubtitle: { fontSize: 12, color: C.gray, marginTop: 4 },
  trxDate: { fontSize: 11, color: C.grayLight, marginTop: 2 },
  trxAmount: { fontSize: 14, fontWeight: '500', color: '#111827' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', paddingHorizontal: 24 },
  modalContent: { backgroundColor: '#fff', borderRadius: 24, padding: 24, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 10, elevation: 10 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 16, fontWeight: '700', color: C.dark },
  modalBody: { backgroundColor: '#F9FAFB', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: C.border },
  modalDetailTitle: { fontSize: 16, fontWeight: '700', color: C.dark, textAlign: 'center' },
  modalDetailPlace: { fontSize: 13, color: C.gray, textAlign: 'center', marginTop: 4, marginBottom: 24 },
  detailRowModal: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  detailLabelModal: { fontSize: 13, color: C.grayDark },
  detailValueModal: { fontSize: 13, color: C.dark, fontWeight: '500' },
  dividerModal: { height: 1, backgroundColor: '#E5E7EB', marginVertical: 14, borderStyle: 'dashed', borderWidth: 1, borderColor: '#D1D5DB' },
  ajukanWrapper: { marginTop: 20, backgroundColor: '#F3F6FA', borderRadius: 15, padding: 15, paddingVertical: 30, paddingHorizontal: 40 },
  ajukanButton: { paddingVertical: 14, borderRadius: 12, alignItems: "center", backgroundColor: C.primary },
  ajukanText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  hintText: { textAlign: 'center', fontSize: 10, color: '#9CA3AF', marginTop: 8, fontStyle: 'italic' },
  statusWrapper: { marginTop: 20, backgroundColor: '#F3F6FA', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#E5E7EB' },
  statusTitle: { fontSize: 15, fontWeight: '700', color: C.dark },
  statusSubtitle: { fontSize: 11, color: C.gray, marginTop: 4, marginBottom: 24 },
  stepperContainer: { flexDirection: 'row', justifyContent: 'space-between', position: 'relative', marginBottom: 10 },
  stepperLineBg: { position: 'absolute', top: 15, left: 16, right: 16, height: 2, backgroundColor: '#E5E7EB', zIndex: 1 },
  stepperLineActive: { position: 'absolute', top: 15, left: 16, height: 2, backgroundColor: C.greenCheck, zIndex: 2 },
  stepItem: { alignItems: 'center', zIndex: 3, width: 64 },
  stepCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#E5E7EB' },
  stepCircleActive: { backgroundColor: C.greenCheck, borderColor: C.greenCheck },
  stepLabel: { fontSize: 10, color: C.dark, marginTop: 8, fontWeight: '500', textAlign: 'center' },
  ratingStarsContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: 10, marginBottom: 15 },
  ratingInput: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 14, fontSize: 14, color: C.dark }
});