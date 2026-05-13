import Slider from "@react-native-community/slider";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Circle, G } from "react-native-svg";

const C = {
  primary: "#2263BE",
  primaryDark: "#1A4E99",
  primaryLight: "#EBF2FA",
  primarySoft: "#6F96D1",
  bluePill: "#E8F0FF",
  orange: "#D97706",
  orangeSoft: "#FFF1E8",
  yellowSoft: "#FFF7E2",
  yellowBorder: "#E8C980",
  redSoft: "#FFE8E7",
  beigeSoft: "#F8EFD9",
  skySoft: "#DCE9FB",
  text: "#151B26",
  textSoft: "#6B7FA0",
  border: "#D4E2F0",
  line: "#DCE5F1",
  bg: "#F0F5FB",
  white: "#FFFFFF",
  section: "#EEF2F7",
};

const TENOR_OPTIONS = [12, 24, 36, 48, 60];

const ASET_OPTIONS = [
  { key: "tanah", label: "Tanah" },
  { key: "bangunan", label: "Bangunan" },
  { key: "kendaraan", label: "Kendaraan" },
  { key: "lainnya", label: "Lainnya" },
];

const formatRupiah = (n: number) =>
  "Rp" + Math.round(n).toLocaleString("id-ID");

const formatShort = (n: number) => {
  if (n >= 1000000000) return "Rp" + (n / 1000000000).toFixed(1) + "M";
  if (n >= 1000000) return "Rp" + (n / 1000000).toFixed(1) + "Jt";
  if (n >= 1000) return "Rp" + (n / 1000).toFixed(0) + "Rb";
  return "Rp" + n;
};

function ProgressBar({ value, color }: { value: number; color: string }) {
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${value}%`, backgroundColor: color }]} />
    </View>
  );
}

function SummaryBox({
  label, value, bgColor, valueColor
}: {
  label: string; value: string; bgColor: string; valueColor: string;
}) {
  return (
    <View style={[styles.summaryBox, { backgroundColor: bgColor }]}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={[styles.summaryValue, { color: valueColor }]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

export default function Simulasi() {
  const router = useRouter();

  const [jumlah, setJumlah] = useState(2500000);
  const [tenor, setTenor] = useState(12);
  const [bunga, setBunga] = useState(1.5);
  const [jenisAset, setJenisAset] = useState("tanah");
  const [asetModalVisible, setAsetModalVisible] = useState(false);

  const selectedAsetLabel =
    ASET_OPTIONS.find((item) => item.key === jenisAset)?.label || "Pilih Aset";

  const {
    bungaBulanan, bungaTotal, totalBayar, cicilan,
    pokokPerBulan, pokokPersen, bungaPersen, bungaEfektifTahun,
  } = useMemo(() => {
    const pokokPerBulan = jumlah / tenor;
    const bungaBulanan = jumlah * (bunga / 100);
    const bungaTotal = bungaBulanan * tenor;
    const totalBayar = jumlah + bungaTotal;
    const cicilan = pokokPerBulan + bungaBulanan;

    const pokokPersen = Math.round((pokokPerBulan / cicilan) * 100);
    const bungaPersen = 100 - pokokPersen;
    const bungaEfektifTahun = bunga * 12;

    return {
      bungaBulanan, bungaTotal, totalBayar, cicilan,
      pokokPerBulan, pokokPersen, bungaPersen, bungaEfektifTahun,
    };
  }, [jumlah, tenor, bunga]);

  // Kalkulasi Lingkaran (Ring Chart)
  const radiusOuter = 52;
  const circOuter = 2 * Math.PI * radiusOuter;
  const dashOuter = (pokokPersen / 100) * circOuter;

  const radiusInner = 35;
  const circInner = 2 * Math.PI * radiusInner;
  const dashInner = (bungaPersen / 100) * circInner;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.primary} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 130, backgroundColor: "#fff" }}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Simulasi Pinjaman</Text>

          <View style={styles.heroCard}>
            <Text style={styles.heroLabel}>ESTIMASI CICILAN PER BULAN</Text>
            <Text style={styles.heroAmount}>{formatRupiah(cicilan)}</Text>

            <View style={styles.heroMetaRow}>
              <View style={styles.heroMetaItem}>
                <Text style={styles.heroMetaTitle}>Tenor</Text>
                <Text style={styles.heroMetaValue}>{tenor} bulan</Text>
              </View>
              <View style={styles.heroMetaItemCenter}>
                <Text style={styles.heroMetaTitle}>Bunga/Bulan</Text>
                <Text style={styles.heroMetaValue}>{bunga.toFixed(1)}%</Text>
              </View>
              <View style={styles.heroMetaItemRight}>
                <Text style={styles.heroMetaTitle}>Total Bayar</Text>
                <Text style={styles.heroMetaValue}>{formatShort(totalBayar)}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* PARAMETER */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>⚙️ Atur Parameter</Text>

          <View style={styles.fieldGroup}>
            <View style={styles.fieldHeaderRow}>
              <Text style={styles.fieldLabel}>Jumlah Pinjaman</Text>
              <View style={styles.bluePill}>
                <Text style={styles.bluePillText}>{formatShort(jumlah)}</Text>
              </View>
            </View>
            <Slider
              minimumValue={1000000}
              maximumValue={50000000}
              step={500000}
              value={jumlah}
              onValueChange={setJumlah}
              minimumTrackTintColor={C.primary}
              maximumTrackTintColor={C.line}
              thumbTintColor={C.primary}
            />
            <View style={styles.rangeRow}>
              <Text style={styles.rangeText}>Rp1Jt</Text>
              <Text style={styles.rangeText}>Rp50Jt</Text>
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <View style={styles.fieldHeaderRow}>
              <Text style={styles.fieldLabel}>Bunga per Bulan</Text>
              <View style={styles.orangePill}>
                <Text style={styles.orangePillText}>{bunga.toFixed(1)}% /Bulan</Text>
              </View>
            </View>
            <Slider
              minimumValue={0.5}
              maximumValue={4}
              step={0.1}
              value={bunga}
              onValueChange={setBunga}
              minimumTrackTintColor={C.orange}
              maximumTrackTintColor={C.line}
              thumbTintColor={C.orange}
            />
            <View style={styles.rangeRow}>
              <Text style={styles.rangeText}>0.5% /Bulan</Text>
              <Text style={styles.rangeText}>4.0% /Bulan</Text>
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Tenor Cicilan</Text>
            <View style={styles.tenorGrid}>
              {TENOR_OPTIONS.map((item) => {
                const active = item === tenor;
                return (
                  <TouchableOpacity
                    key={item}
                    activeOpacity={0.85}
                    onPress={() => setTenor(item)}
                    style={[styles.tenorBtn, active && styles.tenorBtnActive]}
                  >
                    <Text style={[styles.tenorText, active && styles.tenorTextActive]}>
                      {item} Bulan
                    </Text>
                  </TouchableOpacity>
                );
              })}
              
              {/* ✅ INI TOMBOL "LAINNYA" YANG BARU DITAMBAHKAN */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => Alert.alert("Fitur Lainnya", "Fitur input tenor custom akan segera hadir!")}
                style={styles.tenorBtn}
              >
                <Text style={styles.tenorText}>
                  Lainnya
                </Text>
              </TouchableOpacity>

            </View>
          </View>

          <View style={styles.fieldGroupLast}>
            <Text style={styles.fieldLabel}>Jenis Aset Jaminan</Text>
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.selectBox}
              onPress={() => setAsetModalVisible(true)}
            >
              <Text style={styles.selectText}>{selectedAsetLabel}</Text>
              <Text style={styles.selectArrow}>▾</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* HASIL */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>📊 Hasil Simulasi</Text>

          <View style={styles.resultTopRow}>
            <View style={styles.ringWrap}>
              <View style={styles.ringChart}>
                <Svg width={140} height={140}>
                  <G rotation="-90" origin="70, 70">
                    <Circle cx={70} cy={70} r={radiusOuter} stroke={C.border} strokeWidth={14} fill="none" />
                    <Circle cx={70} cy={70} r={radiusOuter} stroke={C.primary} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray={`${dashOuter} ${circOuter}`} />
                    <Circle cx={70} cy={70} r={radiusInner} stroke={C.border} strokeWidth={10} fill="none" />
                    <Circle cx={70} cy={70} r={radiusInner} stroke={C.orange} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={`${dashInner} ${circInner}`} />
                  </G>
                </Svg>

                <View style={styles.ringCenter}>
                  <Text style={styles.ringCaption}>cicilan</Text>
                  <Text style={styles.ringValueCenter}>{formatShort(cicilan)}</Text>
                  <Text style={styles.ringCaptionBottom}>per bulan</Text>
                </View>
              </View>
            </View>

            {/* Legend */}
            <View style={styles.legendWrap}>
              <View style={styles.legendBlock}>
                <View style={styles.legendHeader}>
                  <View style={styles.legendLeft}>
                    <View style={[styles.legendDot, { backgroundColor: C.primary }]} />
                    <Text style={styles.legendLabel}>Pokok</Text>
                  </View>
                  <Text style={styles.legendPercent}>{pokokPersen}%</Text>
                </View>
                <ProgressBar value={pokokPersen} color={C.primary} />
                <Text style={styles.legendValue}>{formatRupiah(pokokPerBulan)}/Bulan</Text>
              </View>

              <View style={styles.legendBlock}>
                <View style={styles.legendHeader}>
                  <View style={styles.legendLeft}>
                    <View style={[styles.legendDot, { backgroundColor: C.orange }]} />
                    <Text style={styles.legendLabel}>Bunga</Text>
                  </View>
                  <Text style={styles.legendPercent}>{bungaPersen}%</Text>
                </View>
                <ProgressBar value={bungaPersen} color={C.orange} />
                <Text style={styles.legendValue}>{formatRupiah(bungaBulanan)}/Bulan</Text>
              </View>

              <View style={styles.annualBox}>
                <Text style={styles.annualLabel}>Bunga Efektif / Tahun</Text>
                <Text style={styles.annualValue}>{bungaEfektifTahun.toFixed(1)}%</Text>
              </View>
            </View>
          </View>

          <View style={styles.summaryGrid}>
            <SummaryBox label="Jumlah Pinjaman" value={formatRupiah(jumlah)} bgColor={C.white} valueColor={C.text} />
            <SummaryBox label="Total Bunga" value={formatRupiah(bungaTotal)} bgColor={C.beigeSoft} valueColor={C.orange} />
            <SummaryBox label="Total Pembayaran" value={formatRupiah(totalBayar)} bgColor={C.redSoft} valueColor="#C63C36" />
            <SummaryBox label="Jangka Waktu" value={`${tenor} Bulan`} bgColor={C.skySoft} valueColor={C.primary} />
          </View>
        </View>

        {/* DISCLAIMER */}
        <View style={styles.noticeBox}>
          <Text style={styles.noticeText}>
            ⚠️ Hasil simulasi bersifat <Text style={styles.noticeBold}>estimasi</Text>. Nilai
            cicilan dan bunga aktual akan ditentukan saat proses pengajuan berdasarkan
            profil risiko dan nilai aset jaminan Anda.
          </Text>
        </View>

        {/* CTA BUTTON */}
        <TouchableOpacity 
          activeOpacity={0.9} 
          style={styles.ctaBtn}
          onPress={() => router.push('/ajukan pinjaman/ajukan 1' as any)}
        >
          <Text style={styles.ctaText}>+ Ajukan Pinjaman</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* MODAL PILIH ASET */}
      <Modal visible={asetModalVisible} transparent animationType="fade" onRequestClose={() => setAsetModalVisible(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setAsetModalVisible(false)}>
          <Pressable style={styles.modalCard}>
            <Text style={styles.modalTitle}>Pilih Jenis Aset</Text>
            {ASET_OPTIONS.map((item) => {
              const active = item.key === jenisAset;
              return (
                <TouchableOpacity
                  key={item.key}
                  activeOpacity={0.85}
                  style={[styles.modalOption, active && styles.modalOptionActive]}
                  onPress={() => {
                    setJenisAset(item.key);
                    setAsetModalVisible(false);
                  }}
                >
                  <Text style={[styles.modalOptionText, active && styles.modalOptionTextActive]}>{item.label}</Text>
                  {active ? <Text style={styles.modalCheck}>✓</Text> : null}
                </TouchableOpacity>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scrollContent: { paddingBottom: 28 },
  header: {
    backgroundColor: C.primary, paddingTop: 58, paddingHorizontal: 24, paddingBottom: 28,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
  },
  headerTitle: { color: C.white, fontSize: 24, fontWeight: "800", textAlign: "center", marginBottom: 22 },
  heroCard: {
    backgroundColor: C.primarySoft, borderRadius: 22, paddingHorizontal: 20, paddingVertical: 20,
    borderWidth: 1, borderColor: "rgba(255,255,255,0.4)",
  },
  heroLabel: { color: "#DBE8FF", fontSize: 13, fontWeight: "800", marginBottom: 8 },
  heroAmount: { color: C.white, fontSize: 30, fontWeight: "900", marginBottom: 18 },
  heroMetaRow: { flexDirection: "row", alignItems: "flex-start" },
  heroMetaItem: { flex: 1, alignItems: "flex-start" },
  heroMetaItemCenter: { flex: 1, alignItems: "center" },
  heroMetaItemRight: { flex: 1, alignItems: "flex-end" },
  heroMetaTitle: { color: "#DBE8FF", fontSize: 12, marginBottom: 4 },
  heroMetaValue: { color: C.white, fontSize: 15, fontWeight: "700" },
  sectionCard: { marginTop: 20, marginHorizontal: 24, borderRadius: 22, backgroundColor: C.section, padding: 20 },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: C.text, marginBottom: 18 },
  fieldGroup: { marginBottom: 22 },
  fieldGroupLast: { marginBottom: 0 },
  fieldHeaderRow: { minHeight: 32, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6, gap: 12 },
  fieldLabel: { fontSize: 17, color: C.textSoft, fontWeight: "500" },
  bluePill: { minWidth: 96, alignItems: "center", backgroundColor: C.bluePill, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999 },
  bluePillText: { color: C.primary, fontSize: 15, fontWeight: "800" },
  orangePill: { minWidth: 106, alignItems: "center", backgroundColor: C.orangeSoft, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999 },
  orangePillText: { color: C.orange, fontSize: 15, fontWeight: "800" },
  rangeRow: { flexDirection: "row", justifyContent: "space-between", marginTop: -2 },
  rangeText: { fontSize: 13, color: C.textSoft },
  
  // ✅ Lebar kotak diturunkan sedikit (25.5% -> 30%) agar 3 kotak sebaris terlihat lebih rapi karena ketambahan "Lainnya"
  tenorGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-start", columnGap: "5%", rowGap: 12, marginTop: 12 },
  tenorBtn: { width: "30%", height: 58, borderRadius: 12, borderWidth: 1, borderColor: "#C9D3E1", backgroundColor: C.white, alignItems: "center", justifyContent: "center" },
  tenorBtnActive: { backgroundColor: C.primary, borderColor: C.primary },
  tenorText: { fontSize: 15, fontWeight: "500", color: "#646C7A" },
  tenorTextActive: { color: C.white, fontWeight: "800" },
  
  selectBox: { marginTop: 12, height: 58, borderRadius: 12, borderWidth: 1, borderColor: "#C9D3E1", backgroundColor: C.white, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  selectText: { fontSize: 16, color: C.text, fontWeight: "500" },
  selectArrow: { fontSize: 18, color: C.textSoft },
  
  resultTopRow: { flexDirection: "row", alignItems: "center", gap: 16 },
  ringWrap: { width: 150, alignItems: "center", justifyContent: "center" },
  ringChart: { width: 140, height: 140, alignItems: "center", justifyContent: "center", position: "relative" },
  ringCenter: { position: "absolute", alignItems: "center", justifyContent: "center", width: 90 },
  ringCaption: { fontSize: 11, color: C.textSoft, fontWeight: "500" },
  ringValueCenter: { fontSize: 16, fontWeight: "900", color: C.text, letterSpacing: -0.5, marginVertical: 1 },
  ringCaptionBottom: { fontSize: 10, color: C.textSoft },

  legendWrap: { flex: 1 },
  legendBlock: { marginBottom: 16 },
  legendHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 },
  legendLeft: { flexDirection: "row", alignItems: "center" },
  legendDot: { width: 18, height: 10, borderRadius: 999, marginRight: 8 },
  legendLabel: { fontSize: 16, color: "#5B6270", fontWeight: "500" },
  legendPercent: { fontSize: 16, color: "#5B6270", fontWeight: "500" },
  progressTrack: { height: 7, borderRadius: 999, backgroundColor: "#DFE6F1", overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 999 },
  legendValue: { marginTop: 5, fontSize: 13, color: "#727B89" },
  annualBox: { backgroundColor: C.yellowSoft, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, marginTop: 2 },
  annualLabel: { fontSize: 13, color: "#C04C33", marginBottom: 4 },
  annualValue: { fontSize: 20, color: "#BE2F25", fontWeight: "900" },
  summaryGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12, marginTop: 20 },
  summaryBox: { width: "48%", borderRadius: 14, paddingHorizontal: 14, paddingVertical: 14 },
  summaryLabel: { fontSize: 13, color: "#7A7781", marginBottom: 6 },
  summaryValue: { fontSize: 17, fontWeight: "900" },
  noticeBox: { marginTop: 16, marginHorizontal: 24, backgroundColor: C.yellowSoft, borderRadius: 16, borderWidth: 1, borderColor: C.yellowBorder, padding: 16 },
  noticeText: { fontSize: 14, lineHeight: 22, color: "#2F2B29" },
  noticeBold: { fontWeight: "800" },
  ctaBtn: { marginTop: 16, marginHorizontal: 24, height: 58, borderRadius: 18, backgroundColor: C.primary, alignItems: "center", justifyContent: "center" },
  ctaText: { color: C.white, fontSize: 18, fontWeight: "900" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "center", paddingHorizontal: 24 },
  modalCard: { backgroundColor: C.white, borderRadius: 20, padding: 18 },
  modalTitle: { fontSize: 18, fontWeight: "800", color: C.text, marginBottom: 14, textAlign: "center" },
  modalOption: { minHeight: 50, borderRadius: 12, borderWidth: 1, borderColor: C.border, paddingHorizontal: 16, marginBottom: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: C.white },
  modalOptionActive: { borderColor: C.primary, backgroundColor: C.primaryLight },
  modalOptionText: { fontSize: 16, color: C.text, fontWeight: "500" },
  modalOptionTextActive: { color: C.primary, fontWeight: "800" },
  modalCheck: { fontSize: 18, color: C.primary, fontWeight: "900" },
});