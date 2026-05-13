import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import React, { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function InfoUmum() {
  const [open, setOpen] = useState<number | null>(null);

  const sections = [
    {
      id: 1,
      title: "Tentang CARESIO",
      content:
        "CARESIO adalah platform fintech pembiayaan kesehatan berbasis jaminan aset non-likuid yang membantu pasien mendapatkan akses dana medis secara cepat, aman, dan transparan.",
    },
    {
      id: 2,
      title: "Cara Kerja CARESIO",
      content:
        "Daftar akun → Ajukan pinjaman → Upload dokumen medis & aset → Verifikasi → Dana langsung ke rumah sakit → Bayar cicilan via aplikasi.",
    },
    {
      id: 3,
      title: "Jaminan Aset Non-Likuid",
      content:
        "Aset yang diterima: tanah, bangunan, kendaraan, dan aset bernilai lainnya. Aset tidak dijual, hanya sebagai jaminan selama pembiayaan.",
    },
    {
      id: 4,
      title: "Biaya & Bunga",
      content:
        "Bunga kompetitif, transparan tanpa biaya tersembunyi. Simulasi tersedia sebelum pengajuan.",
    },
    {
      id: 5,
      title: "Keamanan & Privasi Data",
      content:
        "Menggunakan enkripsi AES-256, SSL, dan 2FA. Data sesuai standar UU Perlindungan Data Pribadi.",
    },
    {
      id: 6,
      title: "Legalitas & Regulasi",
      content:
        "CARESIO diawasi OJK dan mengikuti regulasi fintech LPBBTI.",
    },
    {
      id: 7,
      title: "Rumah Sakit Mitra",
      content:
        "Dana langsung dikirim ke rumah sakit mitra untuk memastikan penggunaan tepat.",
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          {/* ✅ UBAH JADI GARIS SEGITIGA (CHEVRON) */}
          <Ionicons name="chevron-back" size={28} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Info Umum</Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 60 }}>
        {/* HERO CARD */}
        <View style={styles.hero}>
          <Text style={styles.logo}>LOGO</Text>

          <Text style={styles.title}>
            CARESIO - Care and Solution
          </Text>

          <Text style={styles.subtitle}>
            Platform Pembiayaan Kesehatan Berbasis
            Jaminan Aset Non-Likuid
          </Text>

          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              ✓ Terdaftar & Diawasi OJK
            </Text>
          </View>
        </View>

        {/* SECTION TITLE */}
        <Text style={styles.sectionTitle}>
          INFORMASI APLIKASI
        </Text>

        {/* ACCORDION */}
        {sections.map((item) => (
          <View key={item.id} style={styles.item}>
            <TouchableOpacity
              style={styles.itemHeader}
              onPress={() =>
                setOpen(open === item.id ? null : item.id)
              }
            >
              <Text style={styles.itemTitle}>
                {item.title}
              </Text>

              <Ionicons
                name={
                  open === item.id
                    ? "chevron-up"
                    : "chevron-down"
                }
                size={20}
                color="#333"
              />
            </TouchableOpacity>

            {open === item.id && (
              <Text style={styles.itemContent}>
                {item.content}
              </Text>
            )}
          </View>
        ))}

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Versi Aplikasi
          </Text>
          <Text style={styles.footerTitle}>
            CARESIO v1.0.0
          </Text>
          <Text style={styles.footerCopy}>
            © 2026 CARESIO. Seluruh hak dilindungi
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },

  header: {
    backgroundColor: "#2E64B3",
    height: 110,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },

  back: {
    position: "absolute",
    left: 20,
    top: 50,
  },

  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 20,
  },

  hero: {
    backgroundColor: "#2E64B3",
    margin: 20,
    borderRadius: 20,
    padding: 20,
  },

  logo: {
    color: "#fff",
    marginBottom: 10,
  },

  title: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

  subtitle: {
    color: "#E5E7EB",
    marginTop: 5,
    lineHeight: 20,
  },

  badge: {
    backgroundColor: "rgba(255,255,255,0.2)",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 15,
  },

  badgeText: {
    color: "#fff",
    fontSize: 12,
  },

  sectionTitle: {
    marginHorizontal: 20,
    marginBottom: 10,
    fontSize: 14,
    fontWeight: "bold",
  },

  item: {
    backgroundColor: "#E5E7EB",
    marginHorizontal: 20,
    borderRadius: 15,
    marginBottom: 10,
    padding: 15,
  },

  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  itemTitle: {
    fontSize: 16,
  },

  itemContent: {
    marginTop: 10,
    fontSize: 13,
    color: "#374151",
  },

  footer: {
    backgroundColor: "#E5E7EB",
    margin: 20,
    padding: 20,
    borderRadius: 15,
    alignItems: "center",
  },

  footerText: {
    color: "#6B7280",
  },

  footerTitle: {
    fontWeight: "bold",
    fontSize: 16,
    marginTop: 5,
  },

  footerCopy: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 5,
  },
});