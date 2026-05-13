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

export default function PusatBantuan() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const faqs = [
    {
      id: 1,
      q: "Bagaimana cara mengajukan pinjaman di CARESIO?",
      a: "Ajukan melalui fitur Cpinjam, isi data, unggah dokumen, lalu tunggu verifikasi 1x24 jam.",
    },
    {
      id: 2,
      q: "Aset apa saja yang bisa dijadikan jaminan?",
      a: "Tanah, bangunan, kendaraan, dan aset bernilai lainnya.",
    },
    {
      id: 3,
      q: "Berapa lama proses persetujuan pinjaman?",
      a: "Sekitar 1x24 jam jika data lengkap.",
    },
    {
      id: 4,
      q: "Apakah dana pinjaman bisa ke rekening pribadi?",
      a: "Tidak, dana langsung ke rumah sakit.",
    },
    {
      id: 5,
      q: "Bagaimana cara membayar cicilan?",
      a: "Melalui e-wallet CARESIO dengan top up saldo.",
    },
  ];

  const contacts = [
    { icon: "mail", title: "Email", desc: "support@caresio.id", color: "#F59E0B" },
    { icon: "call", title: "Hotline 24/7", desc: "1500-2273", color: "#2563EB" },
    { icon: "location", title: "Kantor", desc: "Lihat lokasi", color: "#EF4444" },
    { icon: "logo-whatsapp", title: "WhatsApp", desc: "0811-CARE-SIO", color: "#22C55E" },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          {/* ✅ UBAH JADI GARIS SEGITIGA (CHEVRON) DAN SIZE 28 */}
          <Ionicons name="chevron-back" size={28} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Pusat Bantuan</Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 60 }}>
        {/* HUBUNGI KAMI */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hubungi Kami</Text>
          <Text style={styles.sectionSub}>
            Dapatkan jawaban atas pertanyaan anda
          </Text>

          {/* GRID CARD */}
          <View style={styles.grid}>
            {contacts.map((c, i) => (
              <View key={i} style={styles.card}>
                <Ionicons name={c.icon as any} size={24} color={c.color} />
                <Text style={styles.cardTitle}>{c.title}</Text>
                <Text style={[styles.cardDesc, { color: c.color }]}>
                  {c.desc}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* FAQ */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PERTANYAAN UMUM</Text>

          {faqs.map((faq) => (
            <View key={faq.id} style={styles.faqItem}>
              <TouchableOpacity
                style={styles.faqHeader}
                onPress={() =>
                  setOpenFaq(openFaq === faq.id ? null : faq.id)
                }
              >
                <Text style={styles.faqQuestion}>{faq.q}</Text>
                <Ionicons
                  name={
                    openFaq === faq.id
                      ? "chevron-up"
                      : "chevron-down"
                  }
                  size={18}
                  color="#333"
                />
              </TouchableOpacity>

              {openFaq === faq.id && (
                <Text style={styles.faqAnswer}>{faq.a}</Text>
              )}
            </View>
          ))}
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
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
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

  section: {
    padding: 20,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },

  sectionSub: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 15,
  },

  /* GRID SIMETRIS */
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  card: {
    width: "48%",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 15,
    marginBottom: 12,
    height: 100, // bikin semua card sama tinggi
    justifyContent: "space-between",
  },

  cardTitle: {
    fontWeight: "bold",
    marginTop: 5,
  },

  cardDesc: {
    fontSize: 12,
  },

  /* FAQ */
  faqItem: {
    backgroundColor: "#E5E7EB",
    borderRadius: 12,
    marginBottom: 10,
    padding: 12,
  },

  faqHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  faqQuestion: {
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
    marginRight: 10,
  },

  faqAnswer: {
    marginTop: 8,
    fontSize: 13,
    color: "#374151",
  },
});