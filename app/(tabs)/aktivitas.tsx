import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useState } from "react";
import { ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";

export default function Aktivitas() {
  const [groupedData, setGroupedData] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      const loadTransactions = async () => {
        try {
          const tgl1Lunas = await AsyncStorage.getItem("tagihan_1_lunas");
          const tgl15Lunas = await AsyncStorage.getItem("tagihan_2_lunas");
          const tglBayar1 = await AsyncStorage.getItem("tgl_bayar_1");
          const tglBayar2 = await AsyncStorage.getItem("tgl_bayar_2");

          let newTrx = [];
          if (tgl15Lunas === "true" && tglBayar2) {
            newTrx.push({ title: "Pembayaran Cicilan", date: `${tglBayar2} • 10:05`, amount: "-Rp233.333", type: "out" });
          }
          if (tgl1Lunas === "true" && tglBayar1) {
            newTrx.push({ title: "Pembayaran Cicilan", date: `${tglBayar1} • 09:30`, amount: "-Rp533.333", type: "out" });
          }

          // ✅ DATA AKUNTANSI 2 JUTA
          const staticData = [
            { title: "Pembayaran Cicilan", date: "14 Apr 2026 • 09:15", amount: "-Rp233.333", type: "out" },
            { title: "Isi Saldo", date: "05 Apr 2026 • 08:30", amount: "+Rp500.000", type: "in" },
            { title: "Pembayaran Cicilan", date: "29 Mar 2026 • 10:20", amount: "-Rp533.333", type: "out" },
            { title: "Pembayaran Cicilan", date: "13 Mar 2026 • 14:05", amount: "-Rp233.333", type: "out" },
            { title: "Isi Saldo", date: "05 Mar 2026 • 13:00", amount: "+Rp1.000.000", type: "in" },
            { title: "Pembayaran Cicilan", date: "27 Feb 2026 • 08:50", amount: "-Rp533.333", type: "out" },
            { title: "Pembayaran Cicilan", date: "14 Feb 2026 • 11:30", amount: "-Rp233.333", type: "out" },
            { title: "Isi Saldo", date: "05 Feb 2026 • 09:15", amount: "+Rp1.000.000", type: "in" },
            { title: "Pembayaran Cicilan", date: "30 Jan 2026 • 13:10", amount: "-Rp533.333", type: "out" },
            { title: "Pembayaran Cicilan", date: "12 Jan 2026 • 09:45", amount: "-Rp233.333", type: "out" },
            { title: "Isi Saldo", date: "10 Jan 2026 • 10:20", amount: "+Rp1.000.000", type: "in" },
            { title: "Pembayaran Cicilan", date: "28 Des 2025 • 15:20", amount: "-Rp533.333", type: "out" },
            { title: "Pembayaran Cicilan", date: "13 Des 2025 • 08:15", amount: "-Rp233.333", type: "out" },
            { title: "Isi Saldo", date: "05 Des 2025 • 11:00", amount: "+Rp1.000.000", type: "in" },
            { title: "Pembayaran Cicilan", date: "14 Nov 2025 • 10:00", amount: "-Rp233.333", type: "out" },
            { title: "Isi Saldo", date: "01 Nov 2025 • 09:00", amount: "+Rp500.000", type: "in" },
            { title: "Pembayaran Cicilan", date: "12 Okt 2025 • 11:15", amount: "-Rp233.333", type: "out" },
            { title: "Pembayaran Cicilan", date: "14 Sep 2025 • 14:30", amount: "-Rp233.333", type: "out" },
            { title: "Isi Saldo Awal", date: "01 Sep 2025 • 08:00", amount: "+Rp1.000.000", type: "in" }
          ];

          const allData = [...newTrx, ...staticData];

          // ✅ MESIN OTOMATIS PENGELOMPOK BULAN
          const getMonthName = (dateStr: string) => {
            const months: any = {
              "Jan": "Januari", "Feb": "Februari", "Mar": "Maret", "Apr": "April",
              "Mei": "Mei", "Jun": "Juni", "Jul": "Juli", "Agu": "Agustus",
              "Sep": "September", "Okt": "Oktober", "Nov": "November", "Des": "Desember"
            };
            const parts = dateStr.split(" ");
            if (parts.length >= 3) {
              return `${months[parts[1]] || parts[1]} ${parts[2]}`;
            }
            return "Bulan Ini";
          };

          const grouped: any[] = [];
          allData.forEach(item => {
            const groupName = getMonthName(item.date);
            let group = grouped.find(g => g.title === groupName);
            if (!group) {
              group = { title: groupName, data: [] };
              grouped.push(group);
            }
            group.data.push(item);
          });

          // Ubah nama grup paling atas jadi "Bulan Ini" persis kayak di foto referensi
          if (grouped.length > 0) {
            grouped[0].title = "Bulan Ini";
          }

          setGroupedData(grouped);
        } catch (error) {
          console.log(error);
        }
      };
      loadTransactions();
    }, [])
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2E64B3" />
      
      {/* HEADER ASLI KAMU */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Aktivitas</Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        
        {/* LOOPING PER BULAN */}
        {groupedData.map((group, groupIndex) => (
          <View key={groupIndex} style={{ marginBottom: 15 }}>
            
            {/* JUDUL BULAN (Bulan Ini, Maret 2026, dll) */}
            <Text style={styles.sectionTitle}>{group.title}</Text>
            
            {/* KOTAK PUTIH YANG BUNGKUS TRANSAKSI 1 BULAN */}
            <View style={styles.listContainer}>
              {group.data.map((item: any, index: number) => (
                
                <View key={index} style={[styles.itemRow, index === group.data.length - 1 && { borderBottomWidth: 0 }]}>
                  
                  {/* IKON BULAT */}
                  <View style={[styles.iconCircle, { backgroundColor: item.type === "in" ? "#F0F9F0" : "#FFF5F5" }]}>
                    <Ionicons
                      name={item.type === "in" ? "arrow-down" : "arrow-up"}
                      size={18}
                      color={item.type === "in" ? "#4CAF50" : "#E53935"}
                    />
                  </View>

                  <View style={styles.textColumn}>
                    <Text style={styles.titleText}>{item.title}</Text>
                    <Text style={styles.dateText}>{item.date}</Text>
                  </View>

                  {/* NOMINAL (Warna hitam kayak di foto kamu) */}
                  <Text style={styles.amountText}>
                    {item.amount}
                  </Text>

                </View>
              ))}
            </View>
          </View>
        ))}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#F4F4F4" 
  },
  header: {
    backgroundColor: "#2E64B3",
    height: 100, 
    justifyContent: "flex-end", 
    paddingBottom: 20, 
    alignItems: "center",
    borderBottomLeftRadius: 15, 
    borderBottomRightRadius: 15,
  },
  headerText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 16,
    color: "#333",
    marginTop: 20,
    marginBottom: 10,
    marginLeft: 20,
  },
  listContainer: {
    backgroundColor: "#FFF",
    marginHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    overflow: "hidden", // Biar isi gak keluar kotak
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20, // Bulat sempurna
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  textColumn: {
    flex: 1,
  },
  titleText: {
    fontSize: 15,
    color: "#111827",
  },
  dateText: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  amountText: {
    fontSize: 15,
    color: "#111827",
  },
});