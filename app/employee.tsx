// app/employee.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Button,
  ScrollView,
  Alert,
  useColorScheme,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { db } from './firebaseConfig';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import * as Location from 'expo-location';

export default function EmployeeScreen() {
  const { id, name } = useLocalSearchParams();
  const [records, setRecords] = useState({});
  const today = new Date().toISOString().split('T')[0];
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const fetchData = async () => {
    const docRef = doc(db, 'employees', id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      setRecords(data.records || {});
    }
  };

  const updateRecord = async (field: string, value: string) => {
    const docRef = doc(db, 'employees', id);
    const docSnap = await getDoc(docRef);
    const existingData = docSnap.exists() ? docSnap.data() : {};
    const updatedRecords = existingData.records || {};
    const todayRecord = updatedRecords[today] || {};

    todayRecord[field] = value;
    updatedRecords[today] = todayRecord;

    await setDoc(docRef, { ...existingData, records: updatedRecords });

    await evaluateStatus(todayRecord, docRef, existingData);
    fetchData();
  };

  const evaluateStatus = async (todayRecord: any, docRef: any, existingData: any) => {
    const { timeIn, locationIn, locationOut } = todayRecord;

    if (!timeIn || !locationIn) return;

    let status = 'Present';

    if (locationOut && locationIn !== locationOut) {
      status = 'Absent';
    }

    todayRecord.status = status;

    const updatedRecords = {
      ...(existingData.records || {}),
      [today]: todayRecord,
    };

    await setDoc(docRef, {
      ...existingData,
      records: updatedRecords,
    });
  };

  const markTime = async (type: 'timeIn' | 'timeOut') => {
    const now = new Date();
    const formattedTime = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    await updateRecord(type, formattedTime);
  };

  const markLocation = async (type: 'locationIn' | 'locationOut') => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Location permission is required.');
      return;
    }

    const location = await Location.getCurrentPositionAsync({});
    const loc = `Lat: ${location.coords.latitude.toFixed(4)}, Lon: ${location.coords.longitude.toFixed(4)}`;
    await updateRecord(type, loc);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const dynamicStyles = getStyles(isDark);

  return (
    <ScrollView style={dynamicStyles.container}>
      <Text style={dynamicStyles.header}>👤 Employee Details</Text>
      <Text style={dynamicStyles.text}>ID: {id}</Text>
      <Text style={dynamicStyles.text}>Name: {name}</Text>

      <View style={dynamicStyles.section}>
        <Text style={dynamicStyles.subHeader}>📍 Mark Attendance</Text>
        <View style={dynamicStyles.buttonRow}>
          <Button title="🟢 Time In" onPress={() => markTime('timeIn')} />
          <Button title="🔴 Time Out" onPress={() => markTime('timeOut')} />
        </View>
        <View style={dynamicStyles.buttonRow}>
          <Button title="📍 Location In" onPress={() => markLocation('locationIn')} />
          <Button title="📍 Location Out" onPress={() => markLocation('locationOut')} />
        </View>
      </View>

      <Text style={dynamicStyles.subHeader}>👁️ View Attendance Records</Text>
      {Object.keys(records).length > 0 ? (
        Object.entries(records).map(([date, record]) => (
          <View key={date} style={dynamicStyles.recordBox}>
            <Text style={dynamicStyles.dateText}>📅 {date}</Text>
            <Text style={dynamicStyles.text}>⏰ Time In: {record.timeIn || 'N/A'}</Text>
            <Text style={dynamicStyles.text}>⏰ Time Out: {record.timeOut || 'N/A'}</Text>
            <Text style={dynamicStyles.text}>📍 Location In: {record.locationIn || 'N/A'}</Text>
            <Text style={dynamicStyles.text}>📍 Location Out: {record.locationOut || 'N/A'}</Text>
            <Text style={dynamicStyles.text}>
              {record.status === 'Present'
                ? '🟢'
                : record.status === 'Absent'
                ? '🔴'
                : '⚪'}{' '}
              Status: {record.status || 'N/A'}
            </Text>
          </View>
        ))
      ) : (
        <Text style={dynamicStyles.text}>No attendance records found.</Text>
      )}
    </ScrollView>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      padding: 20,
      backgroundColor: isDark ? '#000' : '#fff',
    },
    header: {
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: 10,
      color: isDark ? '#fff' : '#000',
    },
    subHeader: {
      fontSize: 18,
      fontWeight: 'bold',
      marginTop: 20,
      marginBottom: 10,
      color: isDark ? '#fff' : '#000',
    },
    section: {
      marginBottom: 20,
    },
    buttonRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginVertical: 5,
      gap: 10,
    },
    recordBox: {
      backgroundColor: isDark ? '#1a1a1a' : '#f0f0f0',
      padding: 12,
      marginBottom: 10,
      borderRadius: 6,
    },
    dateText: {
      fontWeight: 'bold',
      marginBottom: 4,
      color: isDark ? '#fff' : '#000',
    },
    text: {
      color: isDark ? '#eee' : '#000',
    },
  });
