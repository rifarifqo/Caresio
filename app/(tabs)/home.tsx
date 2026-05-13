import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import * as Location from "expo-location";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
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

// ✅ 1. IMPORT FIREBASE 
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function Home() {
  const [location, setLocation] = useState<Location.LocationObjectCoords | null>(null);
  const [hospitals, setHospitals] = useState<{ display_name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [greetingText, setGreetingText] = useState("");
  
  const [saldoAplikasi, setSaldoAplikasi] = useState(2233337); 
  const [userReview, setUserReview] = useState("");
  const [showAllReviews, setShowAllReviews] = useState(false);

  // ✅ 2. STATE BARU BUAT NYIMPEN NAMA USER DARI FIREBASE
  const [userName, setUserName] = useState("Pengguna");
  
  // ✅ STATE BARU BUAT NGITUNG NOTIF YANG BELUM DIBACA
  const [unreadCount, setUnreadCount] = useState(0);

  const dummyReviews = [
    { name: "Seungmin", text: "Proses pengajuan sangat cepat dan mudah. Saya bisa mendapatkan dana untuk operasi dalam 2 jam. Terimakasih CARESIO!" },
    { name: "Bang Chan", text: "Very helpful app! Proses persetujuannya gak ribet sama sekali, sangat membantu di saat darurat." },
    { name: "Hongjoong", text: "Aplikasi yang inovatif! Sangat membantu di saat butuh talangan medis dengan proses yang super transparan." },
    { name: "Hyunjin", text: "Desainnya elegan dan fungsional. Sangat merekomendasikan Caresio buat yang butuh dana cepat ke RS." },
    { name: "San", text: "Sumpah ini ngebantu banget pas lagi urgent, pencairannya cepet parah gak pake lama!" },
    { name: "Felix", text: "So easy to use! Notifikasinya sangat ngebantu biar gak telat bayar tagihan bulan depan." },
    { name: "Seonghwa", text: "Tampilan aplikasinya sangat rapi dan mudah dimengerti. Gak pusing nyari menu cicilan." },
    { name: "Lee Know", text: "Nyaman dipakai, fiturnya juga lengkap banget buat mantau tagihan dan riwayat aktivitas." },
    { name: "Mingi", text: "Mantap! Gak ada biaya tersembunyi, bunganya juga masuk akal buat ukuran pinjaman medis." },
    { name: "Changbin", text: "Kalkulator simulasinya juara! Keren banget dah ini aplikasi, perhitungannya akurat." },
    { name: "Yunho", text: "Sangat transparan, dari awal udah dikasih tau rincian biayanya jadi kita bisa persiapan." },
    { name: "Han", text: "Udah coba beberapa aplikasi sejenis, tapi ini yang paling gampang, UI-nya asik dan terpercaya." },
    { name: "Yeosang", text: "Sangat bermanfaat untuk yang butuh dana berobat cepat tapi bingung cari pinjaman yang aman." },
    { name: "I.N", text: "Beneran ngebantu bayar tagihan RS yang tiba-tiba membengkak. Cicilannya juga ringan." },
    { name: "Wooyoung", text: "Simulasi pinjamannya ngebantu banget buat ngatur pengeluaran bulan depan biar gak kaget." },
    { name: "Jongho", text: "Customer service sangat responsif membantu kendala saya. Verifikasi datanya cepet banget!" },
    { name: "Jaemin", text: "Bunga yang ditawarkan cukup transparan dan tidak mencekik. Sangat membantu saat darurat medis di tengah malam." },
    { name: "Wonwoo", text: "Fitur simulasi pinjamannya akurat, jadi saya tahu persis berapa nominal yang harus dibayar bulan depan tanpa ada biaya terselubung." }
  ];

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        try {
          const savedSaldo = await AsyncStorage.getItem("saldo_aplikasi");
          if (savedSaldo === null || savedSaldo === "2500000" || savedSaldo === "2000000") {
            await AsyncStorage.setItem("saldo_aplikasi", "2233337");
            setSaldoAplikasi(2233337);
          } else {
            setSaldoAplikasi(parseInt(savedSaldo));
          }
          const savedReview = await AsyncStorage.getItem("ulasan_baru");
          if (savedReview) setUserReview(savedReview);
          
          // ✅ FUNGSI SAKTI BUAT CEK NOTIFIKASI BARU DARI FIREBASE (YANG BELUM DIBACA)
          if (auth.currentUser) {
            const q = query(collection(db, "notifications"), where("userId", "==", auth.currentUser.uid), where("isRead", "==", false));
            const snapshot = await getDocs(q);
            setUnreadCount(snapshot.size); // Hitung jumlah dokumen yang belum dibaca
          }
        } catch (error) {
          console.log(error);
        }
      };
      loadData();
    }, [])
  );

  useEffect(() => {
    const getLocation = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);
      fetchHospitals(loc.coords.latitude, loc.coords.longitude);
    };
    getLocation();
  }, []);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 4 && hour < 12) setGreetingText("Selamat Pagi,");
    else if (hour >= 12 && hour < 15) setGreetingText("Selamat Siang,");
    else if (hour >= 15 && hour < 18) setGreetingText("Selamat Sore,");
    else setGreetingText("Selamat Malam,");
  }, []);

  // ✅ 3. FUNGSI SAKTI BUAT NARIK NAMA DARI FIREBASE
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
        console.log("Error mengambil data nama:", error);
      }
    };
    fetchUserData();
  }, []);

  const fetchHospitals = async (lat: number, lon: number) => {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=hospital&limit=5&bounded=1&viewbox=${lon-0.05},${lat+0.05},${lon+0.05},${lat-0.05}`;
      const response = await fetch(url, { headers: { "User-Agent": "caresio-app" } });
      const data = await response.json();
      setHospitals(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const toggleReviews = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowAllReviews(!showAllReviews);
  };

  const visibleReviews = showAllReviews ? dummyReviews : dummyReviews.slice(0, 2);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>

        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.appName}>Caresio</Text>
            <Text style={styles.greeting}>{greetingText}</Text>
            {/* ✅ 4. STYLE DIPERBAIKI (TIDAK DOUBLE) */}
            <Text style={[styles.username, { textTransform: 'capitalize' }]}>{userName}</Text>
          </View>
          <TouchableOpacity onPress={() => router.push("/notifikasi" as any)} style={styles.notification}>
            <Ionicons name="notifications" size={24} color="#fff"/>
            {/* ✅ BADGE TITIK MERAH NOTIFIKASI */}
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* SALDO */}
        <View style={styles.cardSaldo}>
          <Text style={styles.saldoTitle}>Saldo E-Wallet</Text>
          <Text style={styles.saldo}>RP {saldoAplikasi.toLocaleString('id-ID')}</Text>
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.actionBox} onPress={() => router.push("/Cpinjam/tagihan-saya" as any)}>
              <Ionicons name="card" size={28} color="#2E64B3"/>
              <Text style={styles.actionText}>Cpinjam</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBox} onPress={() => router.push("/topup" as any)}>
              <Ionicons name="cash" size={28} color="#F5A623" />
              <Text style={styles.actionText}>Isi Saldo</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* SIMULASI PINJAMAN */}
        <View style={styles.promoCard}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
            <Ionicons name="calculator" size={20} color="#2E64B3" />
            <Text style={styles.promoTag}>SIMULASI PINJAMAN</Text>
          </View>
          <Text style={styles.promoTitle}>Hitung Estimasi Cicilanmu</Text>
          <Text style={styles.promoDesc}>Rencanakan biaya rumah sakit dengan bunga yang transparan.</Text>
          <TouchableOpacity style={styles.button} onPress={() => router.push("/simulasi" as any)}>
            <Text style={styles.buttonText}>Coba Kalkulator</Text>
          </TouchableOpacity>
        </View>

        {/* RUMAH SAKIT TERDEKAT */}
        <View style={styles.hospitalCard}>
          <Text style={styles.sectionTitle}>🏥  Rumah Sakit Terdekat</Text>
          {loading ? (
            <Text style={{marginTop: 10, color: '#666'}}>Mencari rumah sakit...</Text>
          ) : (
            hospitals.map((hospital, index) => (
              <View key={index} style={styles.hospitalItem}>
                <Ionicons name="medkit" size={18} color="#2E64B3"/>
                <Text style={styles.hospitalName} numberOfLines={2}>{hospital.display_name}</Text>
              </View>
            ))
          )}
        </View>

        {/* TESTIMONI */}
        <View style={styles.testimoniHeader}>
          <Ionicons name="chatbubble-ellipses-outline" size={20} color="#777"/>
          <Text style={styles.sectionTitle}>Testimoni pengguna</Text>
        </View>

        {userReview ? (
          <View style={styles.testimoniCard}>
            {/* ✅ 5. HURUF AWAL NAMA USER JUGA OTOMATIS */}
            <View style={styles.avatar}><Text style={styles.avatarText}>{userName.charAt(0).toUpperCase()}</Text></View>
            <View style={{flex:1}}>
              {/* ✅ 6. STYLE DIPERBAIKI (TIDAK DOUBLE) */}
              <Text style={[styles.testimoniName, { textTransform: 'capitalize' }]}>{userName} (Anda)</Text>
              <Text style={styles.star}>⭐⭐⭐⭐⭐</Text>
              <Text style={styles.testimoniText}>{userReview}</Text>
            </View>
          </View>
        ) : null}

        {visibleReviews.map((review, index) => (
          <View key={index} style={styles.testimoniCard}>
            <View style={styles.avatar}><Text style={styles.avatarText}>{review.name.charAt(0)}</Text></View>
            <View style={{flex:1}}>
              <Text style={styles.testimoniName}>{review.name}</Text>
              <Text style={styles.star}>⭐⭐⭐⭐⭐</Text>
              <Text style={styles.testimoniText}>{review.text}</Text>
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.seeAllBtn} onPress={toggleReviews}>
          <Text style={styles.seeAllText}>
            {showAllReviews ? "Sembunyikan Ulasan" : `Lihat Semua (${dummyReviews.length}) Ulasan`}
          </Text>
          <Ionicons name={showAllReviews ? "chevron-up" : "chevron-down"} size={16} color="#2E64B3" />
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea:{ flex:1, backgroundColor:"#2E64B3" },
  container:{ flex:1, backgroundColor:"#F3F4F6" },
  header:{ backgroundColor:"#2E64B3", paddingHorizontal:25, paddingTop:40, paddingBottom:80, flexDirection:"row", justifyContent:"space-between", borderBottomLeftRadius:15, borderBottomRightRadius:15 },
  appName:{ color:"#fff", fontSize:28, fontWeight:"bold" },
  greeting:{ color:"#E5E5E5", marginTop:10 },
  username:{ color:"#fff", fontSize:18, fontWeight:"bold" },
  notification:{ backgroundColor:"#5A84C9", width:45, height:45, borderRadius:25, justifyContent:"center", alignItems:"center", position: 'relative' }, // Tambah relative buat naro badge
  badge: { position: 'absolute', top: -2, right: -2, backgroundColor: '#EF4444', width: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#2E64B3' }, // Style bulat merah
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  cardSaldo:{ backgroundColor:"#fff", marginHorizontal:20, marginTop:-50, padding:20, borderRadius:20, elevation: 3, shadowColor: "#000", shadowOpacity: 0.1, shadowOffset: {width: 0, height: 2} },
  saldoTitle:{color:"#555"},
  saldo:{ fontSize:28, fontWeight:"bold", marginVertical:10, color: "#111827" },
  actionRow:{ flexDirection:"row", justifyContent:"space-between" },
  actionBox:{ backgroundColor:"#EEF2F7", width:"45%", padding:15, borderRadius:12, alignItems:"center" },
  actionText:{marginTop:5, fontWeight: '500', color: '#111212'},
  promoCard:{ backgroundColor:"#fff", margin:20, padding:20, borderRadius:20, elevation: 2 },
  promoTag:{ fontWeight:"bold", color: "#2E64B3", marginLeft: 6 },
  promoTitle:{ fontSize:18, fontWeight:"bold", color:"#111212" },
  promoDesc:{ marginVertical:8, color:"#666", fontSize: 13 },
  button:{ backgroundColor:"#2E64B3", paddingVertical:10, paddingHorizontal: 16, borderRadius:8, alignSelf:"flex-start" },
  buttonText:{ color:"#fff", fontWeight: '600' },
  hospitalCard:{ backgroundColor:"#fff", marginHorizontal:20, marginTop: 20, marginBottom:20, padding:20, borderRadius:20, elevation: 2 },
  hospitalItem:{ flexDirection:"row", alignItems:"center", marginTop:12 },
  hospitalName:{ marginLeft:10, flex:1, color: '#333', fontSize: 13 },
  sectionTitle:{ fontSize:16, fontWeight:"bold", color: '#111827' },
  testimoniHeader:{ flexDirection:"row", alignItems:"center", marginHorizontal:20, marginTop:5, marginBottom:10, gap: 6 },
  testimoniCard:{ flexDirection:"row", backgroundColor:"#fff", marginHorizontal:20, marginBottom:15, padding:15, borderRadius:15, elevation: 1 },
  avatar:{ backgroundColor:"#2E64B3", width:40, height:40, borderRadius:20, justifyContent:"center", alignItems:"center", marginRight:12 },
  avatarText:{ color:"#fff", fontWeight:"bold", fontSize: 16 },
  testimoniName:{ fontWeight:"bold", fontSize:14, color: '#111827' },
  star:{ color:"#FFD700", marginVertical: 2, fontSize: 10 },
  testimoniText:{ color:"#555", marginTop:2, fontSize: 12, lineHeight: 18 },
  seeAllBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 10, marginBottom: 25 },
  seeAllText: { color: '#2E64B3', fontWeight: '700', fontSize: 14, marginRight: 6 }
});