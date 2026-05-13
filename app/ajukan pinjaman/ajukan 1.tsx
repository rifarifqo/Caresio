import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image, // ✅ DITAMBAHKAN UNTUK MENAMPILKAN PREVIEW FOTO
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// ✅ IMPORT ALAT PENGAMBIL FILE & KAMERA
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

// ✅ IMPORT FIREBASE SAKTI
import { addDoc, collection, doc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig"; // Sesuaikan jumlah titiknya

// --- TEMA WARNA SESUAI DESAIN FOTO ---
const C = {
  primary: "#1E5FBE", 
  bg: "#FFFFFF",
  dark: "#1A202C",
  gray: "#64748B",
  border: "#CBD5E1",
  disabled: "#F1F5F9",
  green: "#10B981",
  greenLight: "#ECFDF5",
  red: "#EF4444", 
  redLight: "#FEE2E2",
};

// ══════════════════════════════════════════════════════════════
// KOMPONEN PEMBANTU
// ══════════════════════════════════════════════════════════════
const Label = ({ title }: { title: string }) => <Text style={styles.label}>{title}</Text>;

// ══════════════════════════════════════════════════════════════
// TAMBAHKAN DI ATAS export default function AjukanPinjaman()
// ══════════════════════════════════════════════════════════════

const namaRSMitra = [
  "RSUD dr. Soekardjo Tasikmalaya",
  "RS Jasa Kartini",
  "RS TMC (Tasik Medika Citratama)",
  "RS Prasetya Bunda",
  "RS Islam Hj. Siti Muniroh",
  "RSIA Bunda Aisyah",
  "RS Syifa Medina",
  "RS Permata Bunda Tasikmalaya",
  "RS Mata Tasikmalaya",
  "Klinik Utama Jantung Hasna Medika",
  "RSIA Sayang Ibu",
  "RSK Tuberkulosis Paru Tasik",
  "Klinik Cipto Husada",
  "Klinik Karunia Sehat",
  "Klinik Utama dr. Yulius",
  "Klinik As-Syifa Tasikmalaya",
  "Klinik Mutiara Hati Tasikmalaya",
  "Klinik Galunggung Medika",
  "Klinik Bhakti Husada",
  "RSIA Ummi Tasikmalaya",
  "Klinik Kosambi Sehat",
  "Klinik Cibeureum Medika",
  "Klinik Indihiang Husada",
  "Klinik Mangkubumi Sehat",
  "Klinik Kawalu Sejahtera",
  "RSUD Ciamis",
  "RS Dadi Keluarga Ciamis",
  "RS Permata Bunda Ciamis",
  "Klinik Al-Ikhlas Ciamis",
  "RS Bersalin Harapan Bunda",
  "Klinik Utama Sehat Ciamis",
  "RS Mitra Idaman Banjar",
  "RSUD Kota Banjar",
  "RSU Banjar Medika",
  "RS Asih Husada Langensari",
  "RSUD dr. Slamet Garut",
  "RS Intan Husada Garut",
  "RS Annisa Queen Garut",
  "RS Nurhayati Garut",
  "RS Medina Garut",
  "Klinik Tarogong Sehat",
  "Klinik Cisurupan Medika",
  "Klinik Cibatu Husada Garut",
  "Klinik Kadungora Sehat",
  "Klinik Utama Garut Medika"
];

const InputField = ({ placeholder, value, onChange, type = "default", prefix, multiline = false }: any) => (
  <View style={[styles.inputWrap, multiline && { height: 100, alignItems: "flex-start", paddingVertical: 12 }]}>
    {prefix && (
      <View style={styles.prefixWrap}>
        <Text style={styles.prefixText}>{prefix}</Text>
      </View>
    )}
    <TextInput
      style={[styles.input, multiline && { height: "100%", textAlignVertical: "top" }]}
      placeholder={placeholder}
      placeholderTextColor={"#94A3B8"}
      value={value}
      onChangeText={onChange}
      keyboardType={type}
      multiline={multiline}
    />
  </View>
);

const UploadBox = ({ label, hint, uploaded, onPress }: any) => (
  <TouchableOpacity
    activeOpacity={0.8}
    onPress={onPress}
    style={[styles.uploadBox, uploaded && { borderColor: C.green, backgroundColor: C.greenLight }]}
  >
    <Text style={[styles.uploadTitle, uploaded && { color: C.green }]} numberOfLines={1}>
      {uploaded ? "✅ Terupload" : label}
    </Text>
    <Text style={[styles.uploadHint, uploaded && { color: C.dark, fontWeight: 'bold' }]} numberOfLines={1}>
      {uploaded ? uploaded : hint}
    </Text>
  </TouchableOpacity>
);

// ══════════════════════════════════════════════════════════════
// KOMPONEN KALENDER KUSTOM 
// ══════════════════════════════════════════════════════════════
const CustomCalendarModal = ({ visible, onClose, onSelectDate }: any) => {
  const [viewDate, setViewDate] = useState(new Date());
  const [mode, setMode] = useState<'calendar' | 'picker'>('calendar');
  const [tempMonth, setTempMonth] = useState(viewDate.getMonth());
  const [tempYear, setTempYear] = useState(viewDate.getFullYear());

  const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  const shortDays = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const years = Array.from({ length: 121 }, (_, i) => 1930 + i);

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const handleDayClick = (day: number) => {
    onSelectDate(new Date(viewDate.getFullYear(), viewDate.getMonth(), day));
    onClose();
  };

  const handleApplyPicker = () => {
    setViewDate(new Date(tempYear, tempMonth, 1));
    setMode('calendar');
  };

  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(viewDate.getFullYear(), viewDate.getMonth());
    const firstDay = getFirstDayOfMonth(viewDate.getFullYear(), viewDate.getMonth());
    const daysArray = [];

    for (let i = 0; i < firstDay; i++) {
      daysArray.push(<View key={`empty-${i}`} style={styles.calDayBox} />);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      daysArray.push(
        <TouchableOpacity key={i} style={styles.calDayBox} onPress={() => handleDayClick(i)}>
          <View style={styles.calDayCircle}><Text style={styles.calDayText}>{i}</Text></View>
        </TouchableOpacity>
      );
    }
    return daysArray;
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { padding: 0, overflow: 'hidden' }]}>
          {mode === 'calendar' ? (
            <View>
              <View style={styles.calHeader}>
                <TouchableOpacity onPress={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))} style={styles.calArrowBtn}>
                  <Ionicons name="chevron-back" size={24} color={C.dark} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => { setTempMonth(viewDate.getMonth()); setTempYear(viewDate.getFullYear()); setMode('picker'); }} style={styles.calMonthYearBtn}>
                  <Text style={styles.calMonthYearText}>{months[viewDate.getMonth()]} {viewDate.getFullYear()}</Text>
                  <Ionicons name="caret-down" size={16} color={C.dark} style={{marginLeft: 4}} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))} style={styles.calArrowBtn}>
                  <Ionicons name="chevron-forward" size={24} color={C.dark} />
                </TouchableOpacity>
              </View>
              <View style={styles.calWeekRow}>{shortDays.map(d => <Text key={d} style={styles.calWeekText}>{d}</Text>)}</View>
              <View style={styles.calDaysGrid}>{renderCalendarDays()}</View>
              <TouchableOpacity onPress={onClose} style={styles.calCancelBtn}><Text style={styles.calCancelText}>Batal</Text></TouchableOpacity>
            </View>
          ) : (
            <View style={{ height: 400 }}>
              <View style={styles.pickerHeader}><Text style={styles.pickerTitle}>Pilih Bulan & Tahun</Text></View>
              <View style={styles.pickerRow}>
                <ScrollView style={styles.pickerCol} showsVerticalScrollIndicator={false}>
                  {months.map((m, i) => (
                    <TouchableOpacity key={m} style={[styles.pickerItem, tempMonth === i && styles.pickerItemActive]} onPress={() => setTempMonth(i)}>
                      <Text style={[styles.pickerItemText, tempMonth === i && styles.pickerItemTextActive]}>{m}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <ScrollView style={styles.pickerCol} showsVerticalScrollIndicator={false}>
                  {years.map(y => (
                    <TouchableOpacity key={y} style={[styles.pickerItem, tempYear === y && styles.pickerItemActive]} onPress={() => setTempYear(y)}>
                      <Text style={[styles.pickerItemText, tempYear === y && styles.pickerItemTextActive]}>{y}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              <View style={styles.pickerFooter}>
                <TouchableOpacity onPress={() => setMode('calendar')} style={styles.pickerBtnBatal}><Text style={styles.pickerBtnBatalText}>Kembali</Text></TouchableOpacity>
                <TouchableOpacity onPress={handleApplyPicker} style={styles.pickerBtnApply}><Text style={styles.pickerBtnApplyText}>Pilih</Text></TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

// ══════════════════════════════════════════════════════════════
// HALAMAN UTAMA
// ══════════════════════════════════════════════════════════════
export default function AjukanPinjaman() {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false); 

  const [showCustomCalendar, setShowCustomCalendar] = useState(false);

  const [pickerConfig, setPickerConfig] = useState<{ visible: boolean; title: string; options: any[]; key: string; index: number | null }>({
    visible: false, title: "", options: [], key: "", index: null
  });
  const [searchRS, setSearchRS] = useState("");

  const [uploadMenu, setUploadMenu] = useState<{ visible: boolean; key: string }>({ visible: false, key: "" });
  
  // ✅ STATE BARU: Untuk menyimpan URI file asli buat ditampilkan di preview
  const [uploadUris, setUploadUris] = useState<any>({});
  
  // ✅ STATE BARU: Untuk pop-up preview file
  const [previewFile, setPreviewFile] = useState<{ visible: boolean; key: string; uri: string; name: string; title: string }>({ visible: false, key: "", uri: "", name: "", title: "" });

  // ══════════════════════════════════════════════════════════════
// GANTI useState DATA MENJADI INI
// ══════════════════════════════════════════════════════════════

const [data, setData] = useState({
  nama: "",
  nik: "",
  tglLahir: "",
  gender: "",
  phone: "",
  statusNikah: "",
  pekerjaan: "",
  alamat: "",
  penghasilan: "",

  pihakKeluarga: [
    {
      nama: "",
      nik: "",
      phone: "",
      hubungan: "",
    },
  ],

  pasien: "",
  rumahSakit: "", // ✅ TAMBAHAN
  tindakan: "",
  estimasiRS: "",

  jenisAset: "",
  namaAset: "",
  lokasiAset: "",
  noDokumen: "",
  pemilikAset: "",

  jumlahPinjaman: "",
  tenor: 0,
});

  const [uploads, setUploads] = useState<any>({});
  
  const [userName, setUserName] = useState("Pengguna");

  useEffect(() => {
    const fetchUser = async () => {
      if(auth.currentUser) {
        const d = await getDoc(doc(db, "users", auth.currentUser.uid));
        if(d.exists()) setUserName(d.data().nama || "Pengguna");
      }
    };
    fetchUser();
  }, []);

  // --- FUNGSI FUNGSI UPLOAD DENGAN TAMBAHAN SIMPAN URI ---
  const pickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
      if (!result.canceled) {
        const uri = result.assets[0].uri;
        const filename = result.assets[0].fileName || uri.split('/').pop() || `Foto_${Date.now()}.jpg`;
        setUploads((prev: any) => ({ ...prev, [uploadMenu.key]: filename }));
        setUploadUris((prev: any) => ({ ...prev, [uploadMenu.key]: uri })); // Simpan URI untuk preview
      }
    } catch (e) { console.log(e); }
    setUploadMenu({ visible: false, key: "" });
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') return alert('Maaf, butuh izin kamera untuk mengambil foto.');
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
      if (!result.canceled) {
        const uri = result.assets[0].uri;
        const filename = result.assets[0].fileName || uri.split('/').pop() || `Kamera_${Date.now()}.jpg`;
        setUploads((prev: any) => ({ ...prev, [uploadMenu.key]: filename }));
        setUploadUris((prev: any) => ({ ...prev, [uploadMenu.key]: uri })); // Simpan URI untuk preview
      }
    } catch (e) { console.log(e); }
    setUploadMenu({ visible: false, key: "" });
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'], copyToCacheDirectory: true });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        setUploads((prev: any) => ({ ...prev, [uploadMenu.key]: result.assets[0].name }));
        setUploadUris((prev: any) => ({ ...prev, [uploadMenu.key]: uri })); // Simpan URI untuk preview
      }
    } catch (error) { console.log(error); }
    setUploadMenu({ visible: false, key: "" });
  };

  // ✅ FUNGSI BUKA PREVIEW
  const handlePreview = (key: string, title: string) => {
    setPreviewFile({ visible: true, key, uri: uploadUris[key], name: uploads[key], title });
  };

  const openPicker = (key: string, title: string, options: string[], index: number | null = null) => {
    setPickerConfig({ visible: true, title, key, options: options.map(o => ({ label: o, value: o })), index });
  };

  const handleSelect = (val: string) => {
    if (pickerConfig.index !== null) {
      const newDataPihak = [...data.pihakKeluarga];
      newDataPihak[pickerConfig.index] = { ...newDataPihak[pickerConfig.index], [pickerConfig.key]: val };
      setData({ ...data, pihakKeluarga: newDataPihak });
    } else {
      setData({ ...data, [pickerConfig.key]: val });
    }
    setPickerConfig({ ...pickerConfig, visible: false });
  };

  const handleDateSelected = (date: Date) => {
    const formattedDate = `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
    setData({ ...data, tglLahir: formattedDate });
  };

  const updatePihak = (index: number, field: string, val: string) => {
    const newDataPihak = [...data.pihakKeluarga];
    newDataPihak[index] = { ...newDataPihak[index], [field]: val };
    setData({ ...data, pihakKeluarga: newDataPihak });
  };

  const tambahPihak = () => {
    if (data.pihakKeluarga.length < 3) setData({ ...data, pihakKeluarga: [...data.pihakKeluarga, { nama: "", nik: "", phone: "", hubungan: "" }] });
  };

  const hapusPihak = (index: number) => {
    const newDataPihak = [...data.pihakKeluarga];
    newDataPihak.splice(index, 1);
    setData({ ...data, pihakKeluarga: newDataPihak });
  };

  // ══════════════════════════════════════════════════════════════
// GANTI canNext MENJADI INI
// ══════════════════════════════════════════════════════════════

const canNext = () => {
  if (step === 1)
    return (
      data.nama &&
      data.nik &&
      data.tglLahir &&
      data.phone &&
      data.alamat
    );

  if (step === 2)
    return data.pihakKeluarga.every(
      (p) => p.nama && p.nik && p.phone && p.hubungan
    );

  if (step === 3)
    return (
      data.pasien &&
      data.rumahSakit && // ✅ TAMBAHAN VALIDASI
      data.tindakan &&
      data.estimasiRS
    );

  if (step === 4)
    return (
      data.jenisAset &&
      data.namaAset &&
      data.noDokumen
    );

  if (step === 5)
    return data.jumlahPinjaman && data.tenor;

  return true;
};

  const submitKeFirebase = async () => {
    if (!auth.currentUser) return alert("Sesi habis, silakan login ulang.");
    
    setIsSubmitting(true);
    try {
      const userUid = auth.currentUser.uid;

      await addDoc(collection(db, "loans"), {
        userId: userUid,
        userName: userName, 
        status: "pending",  
        createdAt: serverTimestamp(),
        formData: data,     
        dokumen: uploads    
      });

      await addDoc(collection(db, "notifications"), {
        userId: userUid,
        title: "Pengajuan Terkirim 🚀",
        message: `Pengajuan dana sebesar Rp${parseInt(data.jumlahPinjaman || "0").toLocaleString('id-ID')} sedang diproses oleh tim kami.`,
        type: "loan_pending",
        isRead: false,
        createdAt: serverTimestamp(),
      });

      router.push("/ajukan pinjaman/syarat" as any);

    } catch (error) {
      console.error(error);
      alert("Gagal mengirim pengajuan. Coba periksa koneksi internetmu.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View>
            <Label title="Nama Lengkap" />
            <InputField placeholder="Sesuai KTP" value={data.nama} onChange={(t: any) => setData({ ...data, nama: t })} />
            <Label title="NIK" />
            <InputField placeholder="16 Digit NIK" type="number-pad" value={data.nik} onChange={(t: any) => setData({ ...data, nik: t })} />
            <View style={styles.row}>
              <View style={styles.flex1}>
                <Label title="Tanggal Lahir" />
                <TouchableOpacity style={styles.selectWrap} onPress={() => setShowCustomCalendar(true)}>
                  <Text style={data.tglLahir ? styles.selectText : styles.selectPlaceholder}>{data.tglLahir || "DD/MM/YYYY"}</Text>
                  <Ionicons name="calendar-outline" size={18} color={C.dark} />
                </TouchableOpacity>
              </View>
              <View style={styles.flex1}>
                <Label title="Jenis Kelamin" />
                <TouchableOpacity style={styles.selectWrap} onPress={() => openPicker("gender", "Pilih Jenis Kelamin", ["Laki-laki", "Perempuan"])}>
                  <Text style={data.gender ? styles.selectText : styles.selectPlaceholder}>{data.gender || "Pilih"}</Text>
                </TouchableOpacity>
              </View>
            </View>
            <Label title="No Handphone" />
            <InputField placeholder="08xx-xxxx-xxxx" type="phone-pad" prefix="+62" value={data.phone} onChange={(t: any) => setData({ ...data, phone: t })} />
            <View style={styles.row}>
              <View style={styles.flex1}>
                <Label title="Status Pernikahan" />
                <TouchableOpacity style={styles.selectWrap} onPress={() => openPicker("statusNikah", "Status Pernikahan", ["Belum Menikah", "Menikah", "Cerai"])}>
                  <Text style={data.statusNikah ? styles.selectText : styles.selectPlaceholder}>{data.statusNikah || "Pilih"}</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.flex1}>
                <Label title="Pekerjaan" />
                <TouchableOpacity style={styles.selectWrap} onPress={() => openPicker("pekerjaan", "Pilih Pekerjaan", ["Karyawan Swasta", "PNS", "Wirausaha", "Lainnya"])}>
                  <Text style={data.pekerjaan ? styles.selectText : styles.selectPlaceholder}>{data.pekerjaan || "Pilih"}</Text>
                </TouchableOpacity>
              </View>
            </View>
            <Label title="Alamat Lengkap" />
            <InputField placeholder="Jalan, RT/RW, Kelurahan, Kecamatan, Kota/Kab" multiline value={data.alamat} onChange={(t: any) => setData({ ...data, alamat: t })} />
            <Label title="Penghasilan per Bulan" />
            <InputField placeholder="Contoh:5000000" type="number-pad" prefix="Rp" value={data.penghasilan} onChange={(t: any) => setData({ ...data, penghasilan: t })} />
          </View>
        );

      case 2:
        return (
          <View>
            {data.pihakKeluarga.map((pihak, index) => (
              <View key={index} style={index > 0 ? styles.pihakDivider : {}}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Ionicons name="person" size={20} color={C.primary} />
                    <Text style={{ fontSize: 16, fontWeight: "bold", color: C.primary }}>
                      {index === 0 ? "Pihak Kedua" : index === 1 ? "Pihak Ketiga" : "Pihak Keempat"}
                    </Text>
                  </View>
                  {index > 0 && (
                    <TouchableOpacity onPress={() => hapusPihak(index)} style={styles.deleteBtn}>
                      <Ionicons name="trash-outline" size={18} color={C.red} />
                    </TouchableOpacity>
                  )}
                </View>
                <Label title="Nama Lengkap" />
                <InputField placeholder="Sesuai KTP" value={pihak.nama} onChange={(t: any) => updatePihak(index, "nama", t)} />
                <Label title="NIK" />
                <InputField placeholder="16 Digit NIK" type="number-pad" value={pihak.nik} onChange={(t: any) => updatePihak(index, "nik", t)} />
                <Label title="No Handphone" />
                <InputField placeholder="08xx-xxxx-xxxx" type="phone-pad" prefix="+62" value={pihak.phone} onChange={(t: any) => updatePihak(index, "phone", t)} />
                <Label title="Hubungan dengan peminjam" />
                <TouchableOpacity style={styles.selectWrap} onPress={() => openPicker("hubungan", "Pilih Hubungan", ["Suami / Istri", "Orang Tua", "Anak", "Saudara Kandung", "Lainnya"], index)}>
                  <Text style={pihak.hubungan ? styles.selectText : styles.selectPlaceholder}>{pihak.hubungan || "Pilih"}</Text>
                </TouchableOpacity>
              </View>
            ))}
            {data.pihakKeluarga.length < 3 && (
              <TouchableOpacity style={styles.addBtn} onPress={tambahPihak}>
                <Text style={styles.addBtnText}>+ Tambah {data.pihakKeluarga.length === 1 ? "Pihak Ketiga" : "Pihak Keempat"}</Text>
              </TouchableOpacity>
            )}
          </View>
        );

      // ══════════════════════════════════════════════════════════════
// GANTI FULL case 3:
// ══════════════════════════════════════════════════════════════

case 3:
  return (
    <View>
      <Label title="Nama Pasien" />
      <InputField
        placeholder="Sesuai KTP"
        value={data.pasien}
        onChange={(t: any) =>
          setData({ ...data, pasien: t })
        }
      />

      {/* ✅ TAMBAHAN RUMAH SAKIT */}
      <Label title="Rumah Sakit Mitra" />
      <TouchableOpacity
        style={styles.selectWrap}
        onPress={() =>
          openPicker(
            "rumahSakit",
            "Pilih Rumah Sakit Mitra",
            namaRSMitra
          )
        }
      >
        <Text
          style={
            data.rumahSakit
              ? styles.selectText
              : styles.selectPlaceholder
          }
          numberOfLines={1}
        >
          {data.rumahSakit || "Pilih Rumah Sakit"}
        </Text>

        <Ionicons
          name="chevron-down"
          size={18}
          color={C.dark}
        />
      </TouchableOpacity>

      <Label title="Jenis Tindakan Medis" />
      <TouchableOpacity
        style={styles.selectWrap}
        onPress={() =>
          openPicker(
            "tindakan",
            "Pilih Tindakan Medis",
            [
              "Operasi / Pembedahan",
              "Rawat Inap",
              "Rawat Jalan",
              "Persalinan",
            ]
          )
        }
      >
        <Text
          style={
            data.tindakan
              ? styles.selectText
              : styles.selectPlaceholder
          }
        >
          {data.tindakan || "Pilih tindakan"}
        </Text>
      </TouchableOpacity>

      <Label title="Estimasi Biaya Medis" />
      <InputField
        placeholder="Dari surat keterangan RS"
        type="number-pad"
        prefix="Rp"
        value={data.estimasiRS}
        onChange={(t: any) =>
          setData({ ...data, estimasiRS: t })
        }
      />

      <Label title="Dokumen Medis" />

      <View style={styles.grid2}>
        <UploadBox
          label="Surat Dokter"
          hint="PDF/JPG maks 5MB"
          uploaded={uploads["surat"]}
          onPress={() =>
            uploads["surat"]
              ? handlePreview("surat", "Surat Dokter")
              : setUploadMenu({
                  visible: true,
                  key: "surat",
                })
          }
        />

        <UploadBox
          label="Estimasi Biaya RS"
          hint="PDF/JPG maks 5MB"
          uploaded={uploads["estimasi"]}
          onPress={() =>
            uploads["estimasi"]
              ? handlePreview(
                  "estimasi",
                  "Estimasi Biaya RS"
                )
              : setUploadMenu({
                  visible: true,
                  key: "estimasi",
                })
          }
        />

        <UploadBox
          label="Hasil Pemeriksaan"
          hint="PDF/JPG maks 5MB"
          uploaded={uploads["hasil"]}
          onPress={() =>
            uploads["hasil"]
              ? handlePreview(
                  "hasil",
                  "Hasil Pemeriksaan"
                )
              : setUploadMenu({
                  visible: true,
                  key: "hasil",
                })
          }
        />

        <UploadBox
          label="Kartu Berobat"
          hint="PDF/JPG maks 5MB"
          uploaded={uploads["kartu"]}
          onPress={() =>
            uploads["kartu"]
              ? handlePreview(
                  "kartu",
                  "Kartu Berobat"
                )
              : setUploadMenu({
                  visible: true,
                  key: "kartu",
                })
          }
        />
      </View>
    </View>
  );

      case 4:
        return (
          <View>
            <Label title="Jenis Aset Jaminan" />
            <TouchableOpacity style={styles.selectWrap} onPress={() => openPicker("jenisAset", "Pilih Jenis Aset", ["Sertifikat Tanah / Bangunan", "BPKB Kendaraan"])}>
              <Text style={data.jenisAset ? styles.selectText : styles.selectPlaceholder}>{data.jenisAset || "Pilih Aset"}</Text>
            </TouchableOpacity>
            <Label title="Nama / Deskripsi Aset" />
            <InputField placeholder="Contoh : Rumah tinggal 2 lantai" value={data.namaAset} onChange={(t: any) => setData({ ...data, namaAset: t })} />
            <Label title="Lokasi / Alamat Aset" />
            <InputField placeholder="Alamat lengkap lokasi aset" value={data.lokasiAset} onChange={(t: any) => setData({ ...data, lokasiAset: t })} />
            <Label title="No. Dokumen Kepemilikan" />
            <InputField placeholder="No.SHM / HGB /BPKB" value={data.noDokumen} onChange={(t: any) => setData({ ...data, noDokumen: t })} />
            <Label title="Pemilik Aset" />
            <InputField placeholder="Contoh : saya sendiri/pihak kedua" value={data.pemilikAset} onChange={(t: any) => setData({ ...data, pemilikAset: t })} />
            <Label title="Dokumen Aset" />
            <View style={styles.grid2}>
              <UploadBox label="Sertifikat /BPKB" hint="PDF/JPG maks 5MB" uploaded={uploads["sertifikat"]} onPress={() => uploads["sertifikat"] ? handlePreview("sertifikat", "Sertifikat / BPKB") : setUploadMenu({ visible: true, key: "sertifikat" })} />
              <UploadBox label="Foto Aset" hint="PDF/JPG maks 5MB" uploaded={uploads["fotoAset"]} onPress={() => uploads["fotoAset"] ? handlePreview("fotoAset", "Foto Aset") : setUploadMenu({ visible: true, key: "fotoAset" })} />
              <UploadBox label="PBB Terbaru" hint="PDF/JPG maks 5MB" uploaded={uploads["pbb"]} onPress={() => uploads["pbb"] ? handlePreview("pbb", "PBB Terbaru") : setUploadMenu({ visible: true, key: "pbb" })} />
              <UploadBox label="IMB / Dok. Legal" hint="PDF/JPG maks 5MB" uploaded={uploads["imb"]} onPress={() => uploads["imb"] ? handlePreview("imb", "IMB / Dok. Legal") : setUploadMenu({ visible: true, key: "imb" })} />
            </View>
          </View>
        );

      case 5:
        return (
          <View>
            <Label title="Jumlah Pinjaman" />
            <InputField placeholder="Jumlah Yang di ajukan" type="number-pad" prefix="Rp" value={data.jumlahPinjaman} onChange={(t: any) => setData({ ...data, jumlahPinjaman: t })} />
            <Label title="Tenor Cicilan" />
            <View style={styles.tenorGrid}>
              {[12, 24, 36, 48, 60].map((t) => (
                <TouchableOpacity key={t} style={[styles.tenorBox, data.tenor === t && styles.tenorBoxActive]} onPress={() => setData({ ...data, tenor: t })}>
                  <Text style={[styles.tenorText, data.tenor === t && styles.tenorTextActive]}>{t} Bulan</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity style={styles.tenorBox}>
                <Text style={styles.tenorText}>Lainnya</Text>
              </TouchableOpacity>
            </View>
          </View>
        );
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => step > 1 ? setStep(step - 1) : router.back()}>
            <Ionicons name="chevron-back" size={28} color={C.bg} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Ajukan Pinjaman</Text>
          <View style={{ width: 28 }} />
        </View>

        <View style={styles.progressContainer}>
          <View style={styles.progressLineBg} />
          <View style={[styles.progressLineActive, { width: `${((step - 1) / 4) * 100}%` }]} />
          {[
            { num: 1, label: "Data Diri" }, { num: 2, label: "Keluarga" }, { num: 3, label: "Medis" },
            { num: 4, label: "Aset" }, { num: 5, label: "Biaya" },
          ].map((s) => (
            <View key={s.num} style={styles.stepWrap}>
              <View style={[styles.stepCircle, step >= s.num && styles.stepCircleActive]}>
                <Text style={[styles.stepNum, step >= s.num && styles.stepNumActive]}>{s.num}</Text>
              </View>
              <Text style={[styles.stepLabel, step >= s.num && styles.stepLabelActive]}>{s.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {renderStep()}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.lanjutBtn, (!canNext() || isSubmitting) && { opacity: 0.5 }]}
          disabled={!canNext() || isSubmitting}
          onPress={() => step < 5 ? setStep(step + 1) : submitKeFirebase()}
        >
          {isSubmitting ? (
            <ActivityIndicator color={C.bg} />
          ) : (
            <Text style={styles.lanjutText}>{step === 5 ? "Kirim Pengajuan" : "Lanjut"}</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* --- KALENDER --- */}
      <CustomCalendarModal 
        visible={showCustomCalendar} 
        onClose={() => setShowCustomCalendar(false)}
        onSelectDate={handleDateSelected}
      />

      {/* --- MODAL PILIHAN BIASA --- */}
      <Modal visible={pickerConfig.visible} transparent animationType="fade">
  <View style={styles.modalOverlay}>

    {/* area hitam */}
    <TouchableOpacity
      style={StyleSheet.absoluteFill}
      activeOpacity={1}
      onPress={() => {
        setPickerConfig({
          ...pickerConfig,
          visible: false,
        });
        setSearchRS("");
      }}
    />

    <View
      style={[
        styles.modalContent,
        {
          padding: 20,
          maxHeight: "70%",
          width: "90%",
          alignSelf: "center",
        },
      ]}
    >
      <Text style={styles.modalTitle}>
        {pickerConfig.title}
      </Text>

      {/* SEARCH RS */}
      {pickerConfig.key === "rumahSakit" && (
        <View style={styles.searchRSWrap}>
          <Ionicons
            name="search"
            size={18}
            color="#94A3B8"
          />

          <TextInput
            placeholder="Cari rumah sakit..."
            placeholderTextColor="#94A3B8"
            value={searchRS}
            onChangeText={setSearchRS}
            style={styles.searchRSInput}
          />
        </View>
      )}

      {/* LIST */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
      >
        {pickerConfig.options
          .filter((opt) =>
            pickerConfig.key === "rumahSakit"
              ? opt.label
                  .toLowerCase()
                  .includes(searchRS.toLowerCase())
              : true
          )
          .map((opt, i) => (
            <TouchableOpacity
              key={i}
              style={styles.modalOptBtn}
              onPress={() => {
                handleSelect(opt.value);
                setSearchRS("");
              }}
            >
              <Text style={styles.modalOptText}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
      </ScrollView>
    </View>
  </View>
</Modal>

      {/* --- BOTTOM SHEET MENU UPLOAD FILE --- */}
      <Modal visible={uploadMenu.visible} transparent animationType="fade">
        <TouchableOpacity style={styles.sheetOverlay} activeOpacity={1} onPress={() => setUploadMenu({ visible: false, key: "" })}>
          <View style={styles.sheetContent}>
            <View style={styles.sheetDragBar} />
            <Text style={styles.sheetTitle}>Sisipkan file</Text>
            
            <TouchableOpacity style={styles.sheetBtn} onPress={pickFromGallery}>
              <Ionicons name="image-outline" size={24} color={C.dark} />
              <Text style={styles.sheetBtnText}>Perpustakaan Foto</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.sheetBtn} onPress={takePhoto}>
              <Ionicons name="camera-outline" size={24} color={C.dark} />
              <Text style={styles.sheetBtnText}>Ambil Foto</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.sheetBtn} onPress={pickDocument}>
              <Ionicons name="folder-outline" size={24} color={C.dark} />
              <Text style={styles.sheetBtnText}>Pilih File</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* ✅ MODAL PREVIEW FOTO / FILE */}
      <Modal visible={previewFile.visible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { padding: 20, width: '90%' }]}>
            
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, width: '100%' }}>
              <Text style={styles.modalTitle}>{previewFile.title}</Text>
              <TouchableOpacity onPress={() => setPreviewFile({ ...previewFile, visible: false })}>
                <Ionicons name="close" size={24} color={C.dark} />
              </TouchableOpacity>
            </View>

            <View style={{ width: '100%', height: 300, backgroundColor: '#F1F5F9', borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 16, overflow: 'hidden' }}>
              {previewFile.uri ? (
                previewFile.uri.includes('.pdf') || previewFile.name.includes('.pdf') ? (
                  <View style={{ alignItems: 'center' }}>
                    <Ionicons name="document-text" size={60} color={C.primary} />
                    <Text style={{ marginTop: 10, color: C.dark, textAlign: 'center', paddingHorizontal: 10, fontWeight: 'bold' }}>{previewFile.name}</Text>
                    <Text style={{ marginTop: 5, color: C.gray, fontSize: 12 }}>(Pratinjau PDF tidak tersedia)</Text>
                  </View>
                ) : (
                  <Image source={{ uri: previewFile.uri }} style={{ width: '100%', height: '100%', resizeMode: 'cover' }} />
                )
              ) : (
                <Text style={{ color: C.gray }}>File tidak ditemukan</Text>
              )}
            </View>

            <TouchableOpacity 
              style={[styles.lanjutBtn, { width: '100%' }]} 
              onPress={() => {
                setPreviewFile({ ...previewFile, visible: false });
                setUploadMenu({ visible: true, key: previewFile.key });
              }}
            >
              <Text style={styles.lanjutText}>Ganti File</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

    </KeyboardAvoidingView>
  );
}

// ══════════════════════════════════════════════════════════════
// STYLING CSS 
// ══════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  searchRSWrap: {
  flexDirection: "row",
  alignItems: "center",
  borderWidth: 1,
  borderColor: C.border,
  borderRadius: 10,
  paddingHorizontal: 12,
  marginBottom: 14,
  height: 48,
},

searchRSInput: {
  flex: 1,
  marginLeft: 10,
  fontSize: 14,
  color: C.dark,
},
  container: { flex: 1, backgroundColor: C.bg },
  header: { backgroundColor: C.primary, paddingTop: 50, paddingBottom: 20, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, marginBottom: 20 },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: C.bg },
  progressContainer: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 30, position: "relative" },
  progressLineBg: { position: "absolute", top: 16, left: 45, right: 45, height: 1, backgroundColor: "rgba(255,255,255,0.3)", zIndex: -1 },
  progressLineActive: { position: "absolute", top: 16, left: 45, height: 1, backgroundColor: C.bg, zIndex: -1 },
  stepWrap: { alignItems: "center", gap: 6 },
  stepCircle: { width: 34, height: 34, borderRadius: 17, backgroundColor: "rgba(255,255,255,0.1)", borderWidth: 1, borderColor: "rgba(255,255,255,0.3)", alignItems: "center", justifyContent: "center" },
  stepCircleActive: { backgroundColor: C.bg, borderColor: C.bg },
  stepNum: { fontSize: 14, color: "rgba(255,255,255,0.5)", fontWeight: "bold" },
  stepNumActive: { color: C.primary },
  stepLabel: { fontSize: 10, color: "rgba(255,255,255,0.5)", fontWeight: "500" },
  stepLabelActive: { color: C.bg, fontWeight: "bold" },
  scrollContent: { padding: 20, paddingBottom: 40 },
  row: { flexDirection: "row", gap: 12 },
  flex1: { flex: 1 },
  grid2: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 12 },
  label: { fontSize: 14, color: C.dark, marginBottom: 8, marginTop: 16 },
  inputWrap: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: C.border, borderRadius: 8, backgroundColor: C.bg, height: 50 },
  prefixWrap: { paddingHorizontal: 16, borderRightWidth: 1, borderRightColor: C.border, height: "100%", justifyContent: "center", backgroundColor: "#F8FAFC", borderTopLeftRadius: 8, borderBottomLeftRadius: 8 },
  prefixText: { fontSize: 14, color: C.dark, fontWeight: "500" },
  input: { flex: 1, paddingHorizontal: 16, fontSize: 14, color: C.dark },
  selectWrap: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderColor: C.border, borderRadius: 8, backgroundColor: C.bg, height: 50, paddingHorizontal: 16 },
  selectPlaceholder: { fontSize: 14, color: "#94A3B8" },
  selectText: { fontSize: 14, color: C.dark },
  uploadBox: { width: "48%", padding: 16, borderWidth: 1.5, borderStyle: "dashed", borderColor: C.border, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  uploadTitle: { fontSize: 12, fontWeight: "bold", color: C.dark, marginBottom: 4, textAlign: "center" },
  uploadHint: { fontSize: 10, color: C.gray, textAlign: "center" },
  addBtn: { width: "100%", padding: 16, borderWidth: 1.5, borderStyle: "dashed", borderColor: C.primary, borderRadius: 8, alignItems: "center", justifyContent: "center", marginTop: 24 },
  addBtnText: { fontSize: 14, fontWeight: "bold", color: C.primary },
  pihakDivider: { marginTop: 28, paddingTop: 24, borderTopWidth: 1, borderTopColor: C.border },
  deleteBtn: { width: 34, height: 34, borderRadius: 8, backgroundColor: C.redLight, alignItems: "center", justifyContent: "center" },
  tenorGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tenorBox: { width: "22%", paddingVertical: 14, borderWidth: 1, borderColor: C.border, borderRadius: 8, alignItems: "center", backgroundColor: C.bg },
  tenorBoxActive: { borderColor: C.primary, backgroundColor: "#EFF6FF" },
  tenorText: { fontSize: 14, color: C.dark },
  tenorTextActive: { fontWeight: "bold", color: C.primary },
  footer: { padding: 20, backgroundColor: C.bg, borderTopWidth: 1, borderTopColor: "#F1F5F9" },
  lanjutBtn: { backgroundColor: C.primary, padding: 16, borderRadius: 8, alignItems: "center", justifyContent: 'center' },
  lanjutText: { fontSize: 16, fontWeight: "bold", color: C.bg },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", padding: 20 },
  modalContent: { backgroundColor: C.bg, borderRadius: 16 },
  modalTitle: { fontSize: 16, fontWeight: "bold", color: C.dark, marginBottom: 16, textAlign: "center" },
  modalOptBtn: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border },
  modalOptText: { fontSize: 14, color: C.dark, textAlign: "center" },
  
  sheetOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  sheetContent: { backgroundColor: C.bg, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, paddingBottom: 40 },
  sheetDragBar: { width: 40, height: 4, backgroundColor: C.border, borderRadius: 2, alignSelf: "center", marginBottom: 20 },
  sheetTitle: { fontSize: 18, fontWeight: "bold", color: C.dark, marginBottom: 20 },
  sheetBtn: { flexDirection: "row", alignItems: "center", paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: "#F1F5F9" },
  sheetBtnText: { fontSize: 16, color: C.dark, marginLeft: 16 },

  calHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderColor: C.border },
  calMonthYearBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  calMonthYearText: { fontSize: 16, fontWeight: 'bold', color: C.dark },
  calArrowBtn: { padding: 5 },
  calWeekRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 10, paddingHorizontal: 10, backgroundColor: '#F8FAFC' },
  calWeekText: { width: 40, textAlign: 'center', fontSize: 12, fontWeight: 'bold', color: C.gray },
  calDaysGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 10, justifyContent: 'flex-start' },
  calDayBox: { width: '14.28%', height: 44, alignItems: 'center', justifyContent: 'center', marginBottom: 5 },
  calDayCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: C.disabled },
  calDayText: { fontSize: 14, color: C.dark },
  calCancelBtn: { padding: 16, borderTopWidth: 1, borderColor: C.border, alignItems: 'center' },
  calCancelText: { fontSize: 14, fontWeight: 'bold', color: C.gray },
  pickerHeader: { padding: 20, borderBottomWidth: 1, borderColor: C.border, alignItems: 'center' },
  pickerTitle: { fontSize: 16, fontWeight: 'bold', color: C.dark },
  pickerRow: { flexDirection: 'row', flex: 1 },
  pickerCol: { flex: 1, borderRightWidth: 1, borderColor: C.border },
  pickerItem: { padding: 16, alignItems: 'center', borderBottomWidth: 1, borderColor: '#F1F5F9' },
  pickerItemActive: { backgroundColor: C.primary },
  pickerItemText: { fontSize: 15, color: C.dark },
  pickerItemTextActive: { color: C.bg, fontWeight: 'bold' },
  pickerFooter: { flexDirection: 'row', borderTopWidth: 1, borderColor: C.border },
  pickerBtnBatal: { flex: 1, padding: 16, alignItems: 'center', borderRightWidth: 1, borderColor: C.border },
  pickerBtnBatalText: { fontSize: 14, fontWeight: 'bold', color: C.gray },
  pickerBtnApply: { flex: 1, padding: 16, alignItems: 'center', backgroundColor: C.primary },
  pickerBtnApplyText: { fontSize: 14, fontWeight: 'bold', color: C.bg },
});