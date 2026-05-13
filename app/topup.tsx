import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from 'expo-clipboard';
import { router, Stack } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
  LayoutAnimation,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  UIManager,
  View,
} from "react-native";

// ✅ AKTIFKAN ANIMASI SMOOTH
if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// --- TEMA WARNA CAKREP ---
const C = {
  primary: "#2263BE", 
  bg: "#F5F8FC",
  white: "#FFFFFF",
  dark: "#1A202C",
  gray: "#64748B",
  border: "#E2E8F0",
  redBox: "#E0525A",
};

// ══════════════════════════════════════════════════════════════
// DATA LOGO 
// ══════════════════════════════════════════════════════════════
const BANK_LIST = [
  { id: "bri", label: "BRI", logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQr4OZDiwcAduZfDyiqG57FVldpIgwjYtWGVg&s", scale: 1.3 },
  { id: "cimb", label: "CIMB Niaga", logo: "https://img.antaranews.com/cache/1200x800/2021/10/28/Screenshot_20211028-230539_Chrome.jpg.webp", scale: 1.3 },
  { id: "bca", label: "BCA", logo: "https://www.bca.co.id/-/media/Feature/Card/List-Card/Tentang-BCA/Brand-Assets/Logo-BCA/Logo-BCA_Biru.png", scale: 1.3 },
  { id: "permata", label: "Permata Bank", logo: "https://tuwaga.id/wp-content/uploads/2025/01/FI006-_-Permata-Bank-24-300x215.png", scale: 1.3 },
  { id: "panin", label: "Panin Bank", logo: "https://armadatownsquare.com/wp-content/uploads/2015/06/Logo-Bank-Panin.jpg", scale: 1.3 },
  { id: "bni", label: "BNI", logo: "https://www.liblogo.com/img-logo/bn7550ff86-bni-logo-file-banknegaraindonesia46-logo-svg-liblogo.png", scale: 1.3 },
  { id: "smbc", label: "SMBC", logo: "https://cdn25.metrotvnews.com/img/ekonomi/2024/SMBC-PNG.png", scale: 1.3 }, 
  { id: "maybank", label: "Maybank", logo: "https://paylabs.co.id/wp-content/uploads/maybank-optimized.png", scale: 1.4 },
  { id: "danamon", label: "Danamon", logo: "https://static.vecteezy.com/system/resources/previews/067/565/514/non_2x/bank-danamon-logo-transparent-without-background-free-png.png", scale: 1.3 },
  { id: "sinarmas", label: "Sinarmas", logo: "https://i.pinimg.com/1200x/81/6f/08/816f084e8c872e62258ae0ce67d84a81.jpg", scale: 1.3 },
  { id: "btn", label: "BTN", logo: "https://www.btn.co.id/-/media/Images/About/Logo/logo-btn-1.png?h=4500&w=4500&hash=2087883B32B8E7C63C2AF40022CA1313", scale: 1.3 },
  { id: "digibank", label: "digibank", logo: "https://forefrontevents.co/wp-content/uploads/2023/11/DBS-Bank-Logo-2.png", scale: 1.1 },
  { id: "mandiri", label: "Mandiri", logo: "https://i.pinimg.com/1200x/2c/d5/b2/2cd5b2a6bf677e5c9ebb0db09f90f3f5.jpg", scale: 1.2 },
  { id: "neo", label: "Neo Bank", logo: "https://zaipad.com/wp-content/uploads/2024/01/logo-bank-neocommerce.png", scale: 1.2 },
  { id: "bsi", label: "BSI", logo: "https://www.tamanmandirisyariah.com/wp-content/uploads/2022/01/Download-Logo-BANK-SYARIAH-INDONESIA-CDR-dan-PNG.png", scale: 1.7 },
  { id: "muamalat", label: "Bank Muamalat", logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiCRYjq-ICyfXwdyJBXyYTKOVVTkFhhvb_CQnRDnrkTjxARh6wFeh9IMzVAVrsuW3l5pOwQZxjj3G2YZaRZ9PYs5P_QmHBLWwY43Ul1YLyqkZiT2uNPK2k485UYfzlm0J7n_FHqwIrgpZc/w400-h118/Muamalat5.png", scale: 1.2 },
  { id: "lainnya", label: "Bank Lainnya", isIcon: true, iconName: "business" },
];

const TUNAI_LIST = [
  { id: "indomaret", label: "Indomaret", logo: "https://i.pinimg.com/1200x/29/a0/73/29a073b7a1815ef0f6b9a38f480baf9c.jpg", scale: 1.3 },
  { id: "alfamart", label: "Alfamart", logo: "https://i.pinimg.com/736x/6f/14/e5/6f14e511bf3e09e6da6386dd3e6e863c.jpg", scale: 1.3 },
  { id: "alfamidi", label: "Alfamidi", logo: "https://i.pinimg.com/1200x/12/99/36/129936162d2b71dd22b61ed09b57d103.jpg", scale: 1.3 },
  { id: "dandan", label: "DAN DAN", logo: "https://www.diasweet.id/wp-content/uploads/2022/10/DanDan-Logo.png", scale: 1.2 },
  { id: "lawson", label: "LAWSON", logo: "https://www.freelogovectors.net/wp-content/uploads/2019/05/lawson-logo.jpg", scale: 1.1 },
  { id: "brilink", label: "Agen BRILink", logo: "https://vectorseek.com/wp-content/uploads/2023/07/Agen-Bri-Link-Logo-Vector.svg-.png", scale: 1.2 },
  { id: "bniagen", label: "BNI Agen46", logo: "https://agenbni46.bni.co.id/assets/landing/images/mainlogo.png", scale: 1.2 },
  { id: "mandiriagen", label: "Mandiri Agen", logo: "https://dashboard-upload-production.s3.ap-southeast-1.amazonaws.com/file_upload_header_logo-02012025140524.jpg", scale: 1.3 },
  { id: "pos", label: "Pos Indonesia", logo: "https://cdrfree.com/wp-content/uploads/2025/01/cdrfree.com-Logo-POS-IND-scaled.jpg", scale: 1.0 },
  { id: "akses", label: "Akses+", logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRhoHFTyZZpONPUAXuu-d4WICOhLiomYxjC1Q&s", scale: 1.3 },
  { id: "pegadaian", label: "Pegadaian", logo: "https://png.pngtree.com/png-vector/20221122/ourmid/pngtree-pawnshop-logo-png-image_6474997.png", scale: 1.1 },
];

const KARTU_LIST = [
  { id: "visa", label: "VISA", logo: "https://i.pinimg.com/1200x/03/3e/df/033edf77c44a4befc165cce011c42ccc.jpg", scale: 1.1 },
  { id: "gpn", label: "GPN", logo: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjy8ehmYgbRkJ4zpnbqWQ22C6meesJwkX-SjnVsyjwDLySIwiFvp9IFezy8HpprCuq1icp1noaizIlH3yHSb6b0wYcWe_o3DH6VJ3fOChjBv3xQAfwzLpbYeQIEuZNCgUDMJlIDDhWAqSmg/s16000/logo-gpn.png", scale: 1.0 },
  { id: "mc", label: "Mastercard", logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRdfjnFlXLQ2KlGELjqWtGxMohLkDHYVsn5yg&s", scale: 1.3 },
  { id: "jcb", label: "JCB", logo: "https://i0.wp.com/mid-east.info/wp-content/uploads/2022/12/jcb.png?fit=745%2C410&ssl=1&w=640", scale: 1.7 },
];

const INSTRUKSI_BCA = ["myBCA", "ATM BCA", "KLIK BCA", "m-BCA (BCA MOBILE)", "m-BCA (STK - SIM Tool Kit)"];
const INSTRUKSI_UMUM = ["Melalui ATM", "Mobile Banking", "Internet Banking"];

// ══════════════════════════════════════════════════════════════
// HALAMAN UTAMA
// ══════════════════════════════════════════════════════════════
export default function TopUpScreen() {
  const [selectedMethod, setSelectedMethod] = useState<any>(null);
  const [activeInstruksi, setActiveInstruksi] = useState<string | null>(null);
  
  const [showAllBank, setShowAllBank] = useState(false);
  const [showAllTunai, setShowAllTunai] = useState(false);

  const [isSearchMode, setIsSearchMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const toggleInstruksi = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setActiveInstruksi(activeInstruksi === id ? null : id);
  };

  const toggleBank = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowAllBank(!showAllBank);
  };

  const toggleTunai = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowAllTunai(!showAllTunai);
  };

  // ✅ Fungsi select method dengan animasi
  const handleSelectMethod = (item: any) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSelectedMethod(item);
  };

  const filteredBanks = isSearchMode && searchQuery
    ? BANK_LIST.filter(b => b.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : (showAllBank ? BANK_LIST : BANK_LIST.slice(0, 8));

  const filteredTunai = isSearchMode && searchQuery
    ? TUNAI_LIST.filter(t => t.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : (showAllTunai ? TUNAI_LIST : TUNAI_LIST.slice(0, 8));

  const filteredKartu = isSearchMode && searchQuery
    ? KARTU_LIST.filter(k => k.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : KARTU_LIST;

  const renderGridItem = (item: any) => (
    <TouchableOpacity 
      key={item.id} 
      style={styles.gridItem} 
      activeOpacity={0.7}
      onPress={() => handleSelectMethod(item)}
    >
      {item.logo ? (
        <Image 
          source={{ uri: item.logo }} 
          style={[styles.logoImage, item.scale && { transform: [{ scale: item.scale }] }]} 
        />
      ) : item.isIcon ? (
        <View style={{ alignItems: 'center' }}>
          <Ionicons name={item.iconName as any} size={28} color={C.dark} />
          <Text style={styles.iconText}>{item.label}</Text>
        </View>
      ) : (
        <Text style={styles.fallbackText}>{item.label}</Text>
      )}
    </TouchableOpacity>
  );

  // ─── RENDER LAYAR 1: DAFTAR METODE ───
  const renderLayarDaftar = () => (
    <View style={styles.contentWrap}>
      
      {isSearchMode && searchQuery && filteredBanks.length === 0 && filteredTunai.length === 0 && filteredKartu.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="search-outline" size={40} color={C.gray} />
          <Text style={styles.emptyText}>Metode pembayaran tidak ditemukan.</Text>
        </View>
      )}

      {/* KARTU 1: TRANSFER BANK */}
      {filteredBanks.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Transfer Bank</Text>
          <View style={styles.grid}>
            {filteredBanks.map(renderGridItem)}
          </View>
          {!isSearchMode && BANK_LIST.length > 8 && (
            <TouchableOpacity style={styles.toggleBtn} onPress={toggleBank}>
              <Text style={styles.toggleText}>{showAllBank ? "SEMBUNYIKAN" : "Lihat Semua"}</Text>
              <Ionicons name={showAllBank ? "chevron-up" : "chevron-down"} size={16} color={C.primary} />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* KARTU 2: UANG TUNAI */}
      {filteredTunai.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Dengan Uang Tunai</Text>
          <View style={styles.grid}>
            {filteredTunai.map(renderGridItem)}
          </View>
          {!isSearchMode && TUNAI_LIST.length > 8 && (
            <TouchableOpacity style={styles.toggleBtn} onPress={toggleTunai}>
              <Text style={styles.toggleText}>{showAllTunai ? "SEMBUNYIKAN" : "Lihat Semua"}</Text>
              <Ionicons name={showAllTunai ? "chevron-up" : "chevron-down"} size={16} color={C.primary} />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* KARTU 3: KARTU KREDIT / DEBIT */}
      {filteredKartu.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Pakai Kartu Kredit / Debit</Text>
          <View style={styles.grid}>
            {filteredKartu.map(renderGridItem)}
          </View>
        </View>
      )}

    </View>
  );

  // ─── RENDER LAYAR 2: DETAIL VIRTUAL ACCOUNT DINAMIS ───
  const renderLayarVA = () => {
    const listInstruksi = selectedMethod?.id === "bca" ? INSTRUKSI_BCA : INSTRUKSI_UMUM;
    const nomorVA = "8760 6543 5692 2890"; 

    const handleCopyVA = async () => {
      await Clipboard.setStringAsync(nomorVA);
      Alert.alert("Berhasil", "Kode Virtual Account berhasil disalin! ✅");
    };

    return (
      <View style={styles.contentWrap}>
        <View style={styles.vaCard}>
          <View style={styles.vaHeader}>
             {selectedMethod?.logo ? (
               <Image source={{ uri: selectedMethod.logo }} style={styles.vaLogo} />
             ) : (
               <Text style={styles.vaBankNameText}>{selectedMethod?.label}</Text>
             )}
          </View>
          <Text style={styles.vaSubtitle}>Nomor Akun Virtual {selectedMethod?.label}</Text>
          
          <View style={styles.vaRedBox}>
            <Text 
              style={styles.vaNumber} 
              numberOfLines={1} 
              adjustsFontSizeToFit 
              minimumFontScale={0.5}
            >
              {nomorVA}
            </Text>
            
            <TouchableOpacity style={styles.salinBtn} onPress={handleCopyVA} activeOpacity={0.6}>
              <Ionicons name="copy-outline" size={20} color={C.white} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.instruksiContainer}>
          {listInstruksi.map((item: string) => {
            const isActive = activeInstruksi === item;
            return (
              <View key={item} style={styles.instruksiWrap}>
                <TouchableOpacity 
                  style={styles.instruksiBtn}
                  activeOpacity={0.7}
                  onPress={() => toggleInstruksi(item)}
                >
                  <Text style={styles.instruksiTitle}>{item}</Text>
                  <Ionicons name="chevron-down" size={20} color={C.dark} style={{ transform: [{ rotate: isActive ? '180deg' : '0deg' }] }} />
                </TouchableOpacity>
                
                {isActive && (
                  <View style={styles.instruksiBody}>
                    <Text style={styles.instruksiText}>1. Login ke aplikasi / ATM {selectedMethod?.label}</Text>
                    <Text style={styles.instruksiText}>2. Pilih menu Pembayaran / Transfer Virtual Account</Text>
                    <Text style={styles.instruksiText}>3. Masukkan nomor Virtual Account di atas</Text>
                    <Text style={styles.instruksiText}>4. Masukkan nominal top up dan selesaikan pembayaran</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  // ✅ PERBAIKAN: Posisi LayoutAnimation harus SEBELUM set state, supaya gak bocor ke Home!
  const handleBack = () => {
    if (selectedMethod) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setSelectedMethod(null);
    } else if (isSearchMode) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setIsSearchMode(false);
      setSearchQuery("");
    } else {
      router.back(); // Murni router back tanpa LayoutAnimation yang nyangkut
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView 
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scrollContainer, 
          { paddingTop: 130 } 
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {selectedMethod ? renderLayarVA() : renderLayarDaftar()}
      </ScrollView>

      <View style={styles.headerWrapper}>
        <View style={styles.headerBg} />
        <View style={styles.headerTop}>
          
          <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
            <Ionicons name="chevron-back" size={26} color={C.white} />
          </TouchableOpacity>
          
          {isSearchMode && !selectedMethod ? (
            <View style={styles.searchBar}>
              <TextInput
                style={styles.searchInput}
                placeholder="Cari Pembayaran..."
                placeholderTextColor="rgba(255,255,255,0.7)"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery("")} style={{ padding: 4 }}>
                  <Ionicons name="close-circle" size={20} color={C.white} />
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <Text style={styles.headerTitle}>Isi Saldo</Text>
          )}

          {!isSearchMode && !selectedMethod ? (
            <TouchableOpacity 
              style={styles.backBtn} 
              onPress={() => {
                LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                setIsSearchMode(true);
              }}
            >
              <Ionicons name="search" size={24} color={C.white} />
            </TouchableOpacity>
          ) : (
            <View style={{ width: 40 }} />
          )}

        </View>
      </View>

    </View>
  );
}

// ══════════════════════════════════════════════════════════════
// STYLING CSS
// ══════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  
  headerWrapper: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    zIndex: 100, 
    elevation: 10,
  },
  headerBg: { 
    position: "absolute", 
    top: 0, left: 0, right: 0, 
    height: 110, 
    backgroundColor: C.primary, 
    borderBottomLeftRadius: 20, 
    borderBottomRightRadius: 20 
  },
  headerTop: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "space-between", 
    paddingTop: 50, 
    paddingHorizontal: 15 
  },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: C.white, textAlign: "center", flex: 1 },

  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 40,
    marginHorizontal: 10,
  },
  searchInput: { flex: 1, color: C.white, fontSize: 15 },
  emptyState: { alignItems: "center", justifyContent: "center", paddingVertical: 40 },
  emptyText: { color: C.gray, marginTop: 10, fontSize: 14 },

  scrollContainer: { paddingBottom: 120 },
  contentWrap: { paddingHorizontal: 15 },

  card: { backgroundColor: C.white, borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: C.border },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: C.dark, marginBottom: 16 },
  
  grid: { flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start" },
  gridItem: { 
    width: "22%", 
    height: 70, 
    marginRight: "3%", 
    marginBottom: 12, 
    borderWidth: 1, 
    borderColor: C.border, 
    borderRadius: 10, 
    alignItems: "center", 
    justifyContent: "center", 
    backgroundColor: C.white, 
    padding: 8 
  },
  
  logoImage: { width: "100%", height: "100%", resizeMode: "contain" },
  fallbackText: { fontSize: 11, fontWeight: "bold", color: C.primary, textAlign: "center" },
  iconText: { fontSize: 10, color: C.gray, marginTop: 4, textAlign: "center" },
  
  toggleBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: 8, paddingVertical: 10 },
  toggleText: { fontSize: 13, color: C.primary, fontWeight: "bold", marginRight: 4 },

  vaCard: { backgroundColor: C.white, borderRadius: 16, padding: 24, marginBottom: 20, alignItems: "center", borderWidth: 1, borderColor: C.border, elevation: 5, shadowColor: C.dark, shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 5 } },
  vaHeader: { marginBottom: 20 },
  vaLogo: { width: 120, height: 45, resizeMode: "contain" }, 
  vaBankNameText: { fontSize: 24, fontWeight: "bold", color: C.primary },
  vaSubtitle: { fontSize: 12, color: C.dark, marginBottom: 12, fontWeight: "500" },
  
  vaRedBox: { 
    backgroundColor: C.redBox, 
    width: "100%", 
    paddingVertical: 16, 
    paddingHorizontal: 20,
    borderRadius: 10, 
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  vaNumber: { fontSize: 18, fontWeight: "bold", color: C.white, letterSpacing: 1.5, flex: 1, marginRight: 10 },
  salinBtn: { 
    alignItems: "center", 
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.25)", 
    padding: 8, 
    borderRadius: 8 
  },

  instruksiContainer: { backgroundColor: C.white, borderRadius: 16, borderWidth: 1, borderColor: C.border, overflow: "hidden" },
  instruksiWrap: { borderBottomWidth: 1, borderBottomColor: C.border },
  instruksiBtn: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16 },
  instruksiTitle: { fontSize: 14, color: C.dark, fontWeight: "500" },
  instruksiBody: { paddingHorizontal: 16, paddingBottom: 16 },
  instruksiText: { fontSize: 13, color: C.gray, marginBottom: 8, lineHeight: 20 },
});