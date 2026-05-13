import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { Link, router } from "expo-router";
import React, { useLayoutEffect } from "react";
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

/* ================= COLORS ================= */
const C = {
  primary: "#2862B8",
  background: "#FFFFFF",
  white: "#FFFFFF",
  grayDark: "#4B5563",
  gray: "#6B7280",
  grayLight: "#9CA3AF",
  border: "#E5E7EB",
  redBg: "#FFF1F2",
  redText: "#BE123C",
  blueBg: "#F0F5FA",
  greenText: "#15803D",
};

/* ================= COMPONENT ================= */
interface TransactionCardProps {
  title: string;
  place: string;
  date: string;
  amount: string;
}

const TransactionCard = ({ title, place, date, amount }: TransactionCardProps) => {
  return (
    <View style={styles.trxCard}>
      <View style={styles.trxLeft}>
        <Text style={styles.trxTitle}>{title}</Text>
        <Text style={styles.trxSubtitle}>{place}</Text>
        <Text style={styles.trxDate}>{date}</Text>
      </View>
      <Text style={styles.trxAmount}>{amount}</Text>
    </View>
  );
};

/* ================= MAIN ================= */
export default function CPinjam() {
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        bounces={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.wave1} />
          <View style={styles.wave2} />

          <View style={styles.headerTop}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Ionicons name="chevron-back" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>CPinjam</Text>
            <View style={{ width: 28 }} />
          </View>

          <Text style={styles.limitLabel}>Limit Pembiayaan</Text>
          <Text style={styles.limitValue}>Rp50.000.000</Text>
        </View>

        {/* MAIN CONTENT AREA */}
        <View style={styles.mainContent}>
          
          {/* TAGIHAN CARD */}
          <View style={styles.tagihanCard}>
            <View style={styles.rowBetween}>
              <View>
                <Text style={styles.tagihanLabel}>Tagihan Selanjutnya</Text>
                {/* Nominal tagihan & tanggal disamakan dengan data Mei */}
                <Text style={styles.tagihanValue}>Rp766.666</Text>

                <View style={styles.jatuhTempoRow}>
                  <Ionicons name="alert-circle-outline" size={14} color={C.gray} />
                  <Text style={styles.jatuhTempoText}>
                    Jatuh Tempo 01 Mei 2026
                  </Text>
                </View>
              </View>

              <TouchableOpacity style={styles.buttonBayar} 
              onPress={() => { router.push("/Cpinjam/bayar-tagihan"); }}
              >
                <Text style={styles.buttonBayarText}>Bayar Tagihan</Text>
                </TouchableOpacity>
            </View>

            {/* TAB */}
            <View style={styles.tabContainer}>
              
              <Link href={"/Cpinjam/tagihan-saya" as any} asChild>
                <TouchableOpacity style={styles.tabItem}>
                  <Text style={styles.tabInactive}>Tagihan Saya</Text>
                </TouchableOpacity>
              </Link>

              <View style={styles.divider} />

              <TouchableOpacity style={styles.tabItem}>
                <Text style={styles.tabActive}>Transaksi</Text>
                <View style={styles.activeLine} />
              </TouchableOpacity>
            </View>
          </View>

          {/* AJUKAN PINJAMAN */}
          <View style={styles.ajukanWrapper}>
            <Link href={"/ajukan pinjaman/ajukan 1" as any} asChild>
              <TouchableOpacity style={styles.ajukanButton}>
                <Text style={styles.ajukanText}>+ Ajukan Pinjaman</Text>
              </TouchableOpacity>
            </Link>
          </View>

          {/* LIST RIWAYAT TRANSAKSI (SINKRON 100% DENGAN PROGRESS CICILAN) */}
          <Text style={styles.sectionTitle}>RIWAYAT TRANSAKSI</Text>

          {/* LOAN 2 - PEMBAYARAN KE-6 */}
          <TransactionCard
            title="Pembayaran Cicilan"
            place="RSUD Kota Tasikmalaya"
            date="15 Apr 2026"
            amount="-Rp233.333"
          />

          {/* LOAN 1 - PEMBAYARAN KE-4 */}
          <TransactionCard
            title="Pembayaran Cicilan"
            place="RS Mitra Husada"
            date="01 Apr 2026"
            amount="-Rp533.333"
          />

          {/* LOAN 2 - PEMBAYARAN KE-5 */}
          <TransactionCard
            title="Pembayaran Cicilan"
            place="RSUD Kota Tasikmalaya"
            date="15 Mar 2026"
            amount="-Rp233.333"
          />

          {/* LOAN 1 - PEMBAYARAN KE-3 */}
          <TransactionCard
            title="Pembayaran Cicilan"
            place="RS Mitra Husada"
            date="01 Mar 2026"
            amount="-Rp533.333"
          />

          {/* LOAN 2 - PEMBAYARAN KE-4 */}
          <TransactionCard
            title="Pembayaran Cicilan"
            place="RSUD Kota Tasikmalaya"
            date="15 Feb 2026"
            amount="-Rp233.333"
          />

          {/* LOAN 1 - PEMBAYARAN KE-2 */}
          <TransactionCard
            title="Pembayaran Cicilan"
            place="RS Mitra Husada"
            date="01 Feb 2026"
            amount="-Rp533.333"
          />

          {/* LOAN 2 - PEMBAYARAN KE-3 */}
          <TransactionCard
            title="Pembayaran Cicilan"
            place="RSUD Kota Tasikmalaya"
            date="15 Jan 2026"
            amount="-Rp233.333"
          />

          {/* LOAN 1 - PEMBAYARAN KE-1 */}
          <TransactionCard
            title="Pembayaran Cicilan"
            place="RS Mitra Husada"
            date="01 Jan 2026"
            amount="-Rp533.333"
          />

          {/* LOAN 1 - DICAIRKAN (Rp533.333 x 10 bulan) */}
          <TransactionCard
            title="Dana Dicairkan"
            place="RS Mitra Husada"
            date="01 Jan 2026"
            amount="+Rp5.000.000"
          />

          {/* LOAN 2 - PEMBAYARAN KE-2 */}
          <TransactionCard
            title="Pembayaran Cicilan"
            place="RSUD Kota Tasikmalaya"
            date="15 Des 2025"
            amount="-Rp233.333"
          />

          {/* LOAN 2 - PEMBAYARAN KE-1 */}
          <TransactionCard
            title="Pembayaran Cicilan"
            place="RSUD Kota Tasikmalaya"
            date="15 Nov 2025"
            amount="-Rp233.333"
          />

          {/* LOAN 2 - DICAIRKAN (Rp233.333 x 10 bulan) */}
          <TransactionCard
            title="Dana Dicairkan"
            place="RSUD Kota Tasikmalaya"
            date="15 Nov 2025"
            amount="+Rp2.333.330"
          />

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: C.primary,
  },
  scrollContent: {
    backgroundColor: C.background,
    flexGrow: 1,
    paddingBottom: 40,
  },

  /* HEADER */
  header: {
    backgroundColor: C.primary,
    paddingTop: 40,
    paddingBottom: 90,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
    position: 'relative',
    overflow: 'hidden',
  },
  wave1: {
    position: 'absolute',
    width: 300,
    height: 150,
    backgroundColor: '#3E76C8',
    borderRadius: 150,
    bottom: -80,
    left: -100,
    opacity: 0.5,
  },
  wave2: {
    position: 'absolute',
    width: 400,
    height: 200,
    backgroundColor: '#3E76C8',
    borderRadius: 200,
    bottom: -100,
    right: -100,
    opacity: 0.3,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  limitLabel: {
    marginTop: 25,
    fontSize: 13,
    color: "#D6E4FF",
  },
  limitValue: {
    fontSize: 25,
    fontWeight: "600",
    color: "#fff",
    marginTop: 4,
  },

  /* MAIN CONTENT AREA */
  mainContent: {
    paddingHorizontal: 16,
    marginTop: -60,
  },

  /* TAGIHAN CARD */
  tagihanCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingTop: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  tagihanLabel: {
    fontSize: 13,
    color: '#111827',
    fontWeight: '500',
  },
  tagihanValue: {
    fontSize: 20,
    fontWeight: "700",
    color: '#111827',
    marginTop: 4,
  },
  jatuhTempoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  jatuhTempoText: {
    fontSize: 10,
    color: C.gray,
    marginLeft: 4,
  },
  buttonBayar: {
    backgroundColor: C.primary,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  buttonBayarText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },

  /* TAB */
  tabContainer: {
    flexDirection: "row",
    marginTop: 20,
    borderTopWidth: 1,
    borderColor: C.border,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 16,
    position: 'relative',
  },
  tabActive: {
    fontSize: 14,
    fontWeight: "600",
    color: C.primary,
  },
  tabInactive: {
    fontSize: 14,
    color: '#111827',
    fontWeight: "500",
  },
  activeLine: {
    position: 'absolute',
    bottom: -1,
    height: 3,
    width: "70%",
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    backgroundColor: C.primary,
  },
  divider: {
    width: 1,
    height: '60%',
    backgroundColor: C.border,
    alignSelf: 'center',
  },

  /* AJUKAN PINJAMAN */
  ajukanWrapper: {
    marginTop: 20,
    backgroundColor: '#F3F6FA',
    borderRadius: 15,
    paddingVertical: 25,
    paddingHorizontal: 30,
  },
  ajukanButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: C.primary,
  },
  ajukanText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  /* SECTION TITLE */
  sectionTitle: {
    marginTop: 24,
    marginBottom: 8,
    fontSize: 15,
    fontWeight: "600",
    color: '#111827',
  },

  /* TRANSACTION CARD */
  trxCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 14,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 2,
  },
  trxLeft: {
    flex: 1,
  },
  trxTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  trxSubtitle: {
    fontSize: 12,
    color: C.gray,
    marginTop: 4,
  },
  trxDate: {
    fontSize: 11,
    color: C.grayLight,
    marginTop: 2,
  },
  trxAmount: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
});