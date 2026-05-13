import React, { useState } from "react";
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const C = {
  primary: "#2263BE",
  primaryDark: "#1A4E99",
  primaryDeep: "#143D80",
  primaryLight: "#EBF2FA",
  primaryMid: "#3B7FD4",
  green: "#16A34A",
  orange: "#D97706",
  gray: "#6B7FA0",
  grayLight: "#CBD5E1",
  border: "#E2EAF4",
  bg: "#F5F8FC",
  white: "#FFFFFF",
  dark: "#0F1E35",
};

// ── DATA ─────────────────────────────────
const BANKS = [
  { id: "bri", name: "BRI", va: "8800-1234-5678-9012", fee: 0 },
  { id: "bni", name: "BNI", va: "8877-9012-3456-7890", fee: 0 },
  { id: "bca", name: "BCA", va: "8760-6543-5692-2890", fee: 0 },
  { id: "mandiri", name: "Mandiri", va: "8880-5544-3322-1100", fee: 0 },
];

const MINIMARKETS = [
  { id: "indomaret", name: "Indomaret", fee: 2500 },
  { id: "alfamart", name: "Alfamart", fee: 2500 },
];

const KARTU = [
  { id: "visa", name: "Visa", fee: 1500 },
  { id: "mastercard", name: "Mastercard", fee: 1500 },
];

const fmt = (n: number) => "Rp" + n.toLocaleString("id-ID");

// ── COMPONENT GRID ───────────────────────
function GridSection({ title, data, onPress }: any) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>

      <View style={styles.grid}>
        {data.map((item: any) => (
          <TouchableOpacity
            key={item.id}
            style={styles.gridItem}
            onPress={() => onPress(item)}
          >
            <Text style={styles.gridText}>{item.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// ── VA PAGE ─────────────────────────────
function VAPage({ bank, amount }: any) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{bank.name}</Text>

      <View style={styles.vaBox}>
        <Text style={styles.vaText}>{bank.va || "-"}</Text>
      </View>

      {amount > 0 && (
        <Text style={{ marginTop: 10, fontWeight: "700" }}>
          Bayar: {fmt(amount)}
        </Text>
      )}
    </View>
  );
}

// ── MAIN SCREEN ─────────────────────────
export default function IsiSaldo() {
  const [selected, setSelected] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [input, setInput] = useState("");
  const [amount, setAmount] = useState(0);

  const handleSelect = (item: any) => {
    setSelected(item);
    setShowModal(true);
  };

  const confirm = () => {
    if (Number(input) >= 10000) {
      setAmount(Number(input));
      setShowModal(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Isi Saldo</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 14 }}>
        {!selected ? (
          <>
            <GridSection
              title="Transfer Bank"
              data={BANKS}
              onPress={handleSelect}
            />

            <GridSection
              title="Minimarket"
              data={MINIMARKETS}
              onPress={handleSelect}
            />

            <GridSection
              title="Kartu"
              data={KARTU}
              onPress={handleSelect}
            />
          </>
        ) : (
          <VAPage bank={selected} amount={amount} />
        )}
      </ScrollView>

      {/* BOTTOM INPUT */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modal}>
          <View style={styles.sheet}>
            <Text style={styles.title}>Masukkan Nominal</Text>

            <TextInput
              keyboardType="number-pad"
              value={input}
              onChangeText={setInput}
              placeholder="0"
              style={styles.input}
            />

            <TouchableOpacity
              style={[
                styles.button,
                { opacity: Number(input) >= 10000 ? 1 : 0.5 },
              ]}
              onPress={confirm}
              disabled={Number(input) < 10000}
            >
              <Text style={{ color: "#fff", fontWeight: "700" }}>
                Lanjut
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowModal(false)}>
              <Text style={{ marginTop: 10, color: C.gray }}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ── STYLE ───────────────────────────────
const styles = StyleSheet.create({
  header: {
    padding: 16,
    backgroundColor: C.primary,
  },
  headerText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },

  title: {
    fontWeight: "800",
    marginBottom: 10,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  gridItem: {
    width: "23%",
    backgroundColor: "#F1F5F9",
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  gridText: {
    fontSize: 11,
    textAlign: "center",
  },

  vaBox: {
    backgroundColor: "#E03131",
    padding: 14,
    borderRadius: 10,
  },

  vaText: {
    color: "#fff",
    fontWeight: "900",
    textAlign: "center",
  },

  modal: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },

  sheet: {
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    marginTop: 10,
  },

  button: {
    marginTop: 14,
    backgroundColor: C.primary,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
});