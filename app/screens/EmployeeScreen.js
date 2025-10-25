import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';

export default function EmployeeScreen({ route }) {
  const { id, name } = route.params || {};  // safer extraction
  const [records, setRecords] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const ref = doc(db, "employees", id);
        const snap = await getDoc(ref);

        if (snap.exists()) {
          const data = snap.data();
          setRecords(data.records || {});
        } else {
          setRecords({});
        }
      } catch (error) {
        console.error("Error fetching employee data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Loading attendance data...</Text>
      </View>
    );
  }

  if (!id) {
    return (
      <View style={styles.center}>
        <Text>No employee selected</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{name}'s Attendance</Text>

      {Object.keys(records).length === 0 && (
        <Text>No attendance records found.</Text>
      )}

      {Object.entries(records).map(([date, data]) => (
        <View key={date} style={styles.recordCard}>
          <Text style={styles.date}>📅 {date}</Text>
          <Text>🕒 In: {data.timeIn || 'N/A'}</Text>
          <Text>📍 In Loc: {data.locationIn ? JSON.stringify(data.locationIn) : 'N/A'}</Text>
          <Text>🕔 Out: {data.timeOut || 'N/A'}</Text>
          <Text>📍 Out Loc: {data.locationOut ? JSON.stringify(data.locationOut) : 'N/A'}</Text>
          <Text>✅ Status: {data.status || 'N/A'}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordCard: {
    marginVertical: 10,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    elevation: 3,  // shadow for android
    shadowColor: '#000',  // shadow for iOS
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  title: {
    fontSize: 20,
    marginBottom: 10,
    fontWeight: 'bold',
  },
  date: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
});
