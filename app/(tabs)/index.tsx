import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet, Alert } from 'react-native';
import { db } from '../firebaseConfig';
import { collection, getDocs, doc, setDoc, deleteDoc, getDoc } from 'firebase/firestore';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const [employees, setEmployees] = useState([]);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const router = useRouter();

  const fetchEmployees = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'employees'));
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setEmployees(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch employees: ' + error.message);
    }
  };

  const addEmployee = async () => {
    if (!name.trim()) return;
    const id = name.toLowerCase().replace(/\s+/g, '');
    try {
      await setDoc(doc(db, 'employees', id), { name, records: {} });
      setName('');
      fetchEmployees();
    } catch (error) {
      Alert.alert('Error', 'Failed to add employee: ' + error.message);
    }
  };

  const startEditing = (id: string, currentName: string) => {
    setEditingId(id);
    setEditingName(currentName);
  };

  const saveEdit = async () => {
    if (!editingName.trim() || !editingId) return;

    const newId = editingName.toLowerCase().replace(/\s+/g, '');

    try {
      if (newId === editingId) {
        // Just update name field if ID unchanged
        await setDoc(doc(db, 'employees', editingId), { name: editingName }, { merge: true });
      } else {
        // Rename document: copy data to new doc, delete old doc
        const oldDocRef = doc(db, 'employees', editingId);
        const oldDocSnap = await getDoc(oldDocRef);
        if (oldDocSnap.exists()) {
          const oldData = oldDocSnap.data();
          await setDoc(doc(db, 'employees', newId), { ...oldData, name: editingName });
          await deleteDoc(oldDocRef);
        }
      }
      setEditingId(null);
      setEditingName('');
      fetchEmployees();
    } catch (error) {
      Alert.alert('Error', 'Failed to save edit: ' + error.message);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  const deleteEmployee = (id: string) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this employee?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'employees', id));
              fetchEmployees();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete employee: ' + error.message);
            }
          },
        },
      ]
    );
  };

  const clearAllEmployees = () => {
    Alert.alert(
      'Clear All Employees',
      'Are you sure you want to delete all employees?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            try {
              const snapshot = await getDocs(collection(db, 'employees'));
              const deletePromises = snapshot.docs.map(docSnap =>
                deleteDoc(doc(db, 'employees', docSnap.id))
              );
              await Promise.all(deletePromises);
              fetchEmployees();
            } catch (error) {
              Alert.alert('Error', 'Failed to clear employees: ' + error.message);
            }
          },
        },
      ]
    );
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📋 Employee Attendance</Text>

      <FlatList
        data={employees}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.employeeItem}>
            {editingId === item.id ? (
              <>
                <TextInput
                  style={[styles.input, { flex: 1, marginRight: 8 }]}
                  value={editingName}
                  onChangeText={setEditingName}
                  autoFocus
                />
                <Button title="Save" onPress={saveEdit} />
                <View style={{ width: 8 }} />
                <Button title="Cancel" onPress={cancelEdit} color="#555" />
              </>
            ) : (
              <>
                <Text style={{ flex: 1 }}>{item.name}</Text>
                <Button
                  title="View"
                  onPress={() =>
                    router.push({
                      pathname: 'employee',
                      params: { id: item.id, name: item.name },
                    })
                  }
                />
                <View style={{ width: 8 }} />
                <Button title="Edit" onPress={() => startEditing(item.id, item.name)} />
                <View style={{ width: 8 }} />
                <Button title="Clear" color="red" onPress={() => deleteEmployee(item.id)} />
              </>
            )}
          </View>
        )}
      />

      <TextInput
        placeholder="Add employee name"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />
      <Button title="Add Employee" onPress={addEmployee} />

      {employees.length > 0 && (
        <View style={{ marginTop: 20 }}>
          <Button title="Clear All Employees" color="red" onPress={clearAllEmployees} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  employeeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: '#ccc',
  },
  input: {
    borderWidth: 1,
    padding: 10,
    marginVertical: 10,
    borderRadius: 4,
  },
}); 