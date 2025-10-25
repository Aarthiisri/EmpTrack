import React, { useEffect, useState } from "react";
import { 
  View, Text, Alert, StyleSheet, ScrollView, 
  ImageBackground, TouchableOpacity 
} from "react-native";
import * as Location from "expo-location";
import { rtdb } from "../firebaseConfig";
import { ref, push, set, onValue } from "firebase/database";

export default function MarkAttendanceScreen() {
  const [attendanceData, setAttendanceData] = useState({});
  const [currentLocation, setCurrentLocation] = useState(null);

  const OFFICE_LOCATION = { latitude: 12.9716, longitude: 77.5946 }; // Example

  const getToday = () => new Date().toISOString().split("T")[0];

  const getLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission denied", "Location permission is required!");
      return null;
    }
    let loc = await Location.getCurrentPositionAsync({});
    const coords = {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    };
    setCurrentLocation(coords);
    return coords;
  };

  const getDistance = (loc1, loc2) => {
    return Math.sqrt(
      Math.pow(loc1.latitude - loc2.latitude, 2) +
      Math.pow(loc1.longitude - loc2.longitude, 2)
    );
  };

  const markAttendance = async (name, type) => {
    const loc = await getLocation();
    if (!loc) return;

    let status = type;
    if (getDistance(loc, OFFICE_LOCATION) > 0.01) status = "Absent";

    const today = getToday();
    const attendanceRef = ref(rtdb, `attendance/${today}`);
    const newEntry = push(attendanceRef);

    const record = {
      name,
      status,
      latitude: loc.latitude,
      longitude: loc.longitude,
      time: new Date().toLocaleTimeString(),
    };

    set(newEntry, record)
      .then(() => Alert.alert("✅ Saved!", `${name} marked ${status}`))
      .catch((err) => Alert.alert("❌ Error", err.message));
  };

  useEffect(() => {
    const today = getToday();
    const todayRef = ref(rtdb, `attendance/${today}`);
    onValue(todayRef, (snapshot) => {
      setAttendanceData(snapshot.val() || {});
    });
  }, []);

  return (
    <ImageBackground
      source={{ uri: "https://t4.ftcdn.net/jpg/15/27/60/75/240_F_1527607511_kmYrySjw5bEQdRe57CRtNYXusZ19SV2X.jpg" }}
      style={styles.background}
      blurRadius={3}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>📋 Mark Attendance</Text>

        {/* Simple styled buttons (no animation) */}
        <TouchableOpacity
          style={[styles.button, styles.inButton]}
          onPress={() => markAttendance("Arun Kumar", "IN")}
        >
          <Text style={styles.buttonText}>MARK IN (Arun)</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.outButton]}
          onPress={() => markAttendance("Arun Kumar", "OUT")}
        >
          <Text style={styles.buttonText}>MARK OUT (Arun)</Text>
        </TouchableOpacity>

        <Text style={styles.subtitle}>Today's Records:</Text>
        {Object.values(attendanceData).map((item, i) => (
          <View key={i} style={styles.recordCard}>
            <Text style={styles.recordText}>
              {item.name} - {item.status} ({item.time})
            </Text>
            <Text style={styles.recordText}>
              📍 {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
            </Text>
          </View>
        ))}
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, resizeMode: "cover" },
  container: {
    padding: 20,
    alignItems: "center",
    paddingBottom: 50,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 25,
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    marginTop: 35,
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
  },
  // ✅ New professional button style
  button: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  inButton: {
    backgroundColor: "#007bff",
    borderWidth: 1,
    borderColor: "#005fcc",
  },
  outButton: {
    backgroundColor: "#ffaa00",
    borderWidth: 1,
    borderColor: "#cc8800",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  recordCard: {
    backgroundColor: "rgba(255,255,255,0.95)",
    padding: 15,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#c4365a",
    marginTop: 12,
    width: "100%",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  recordText: {
    fontSize: 15,
    color: "#333",
  },
});
