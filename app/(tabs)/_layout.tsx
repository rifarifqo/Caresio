import { HapticTab } from "@/components/haptic-tab";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: "#2E64B3",
        tabBarInactiveTintColor: "#9CA3AF",

        tabBarButton: HapticTab,

        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          position: "absolute",

          height: 75,
          paddingTop: 8,
          paddingBottom: 8,

          borderTopLeftRadius: 15,
          borderTopRightRadius: 15,
          borderTopWidth: 0,

          elevation: 8,
          shadowColor: "#000",
          shadowOffset: { width: 1, height: 2 },
          shadowOpacity: 0.50,
          shadowRadius: 6,
        },

        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },

        tabBarIconStyle: {
          marginBottom: 4,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size ?? 26} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="aktivitas"
        options={{
          title: "Aktivitas",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="time" size={size ?? 26} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="simulasi"
        options={{
          title: "Simulasi",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calculator" size={size ?? 26} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="saya"
        options={{
          title: "Saya",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size ?? 26} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}