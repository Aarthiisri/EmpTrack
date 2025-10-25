import React, { useState, useEffect } from 'react';
import { 
  View, Text, FlatList, TextInput, StyleSheet, ActivityIndicator, 
  TouchableOpacity
} from 'react-native';
import { db } from '../firebaseConfig';
import { collection, getDocs, doc, setDoc, deleteDoc } from 'firebase/firestore';

export default function HomeScreen({ navigation }) {
  const [employees, setEmployees] = useState([]);
  const [newName, setNewName] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const snapshot = await getDocs(collection(db, "employees"));
      const list = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        if (data) list.push({ id: doc.id, ...data });
      });
      setEmployees(list);
    } catch (error) {
      console.error("Error fetching employees: ", error);
    }
    setLoading(false);
  };

  const addEmployee = async () => {
    if (!newName.trim()) {
      alert("Please enter a valid employee name");
      return;
    }
    const id = newName.toLowerCase().replace(/\s+/g, '');
    try {
      await setDoc(doc(db, "employees", id), { name: newName, records: {} });
      setNewName('');
      fetchEmployees();
    } catch (error) {
      console.error("Error adding employee: ", error);
    }
  };

  const clearAllEmployees = async () => {
    if (employees.length === 0) return;
    const confirm = window.confirm("Are you sure you want to delete all employees?");
    if (!confirm) return;
    try {
      for (const emp of employees) {
        await deleteDoc(doc(db, "employees", emp.id));
      }
      fetchEmployees();
    } catch (error) {
      console.error("Error clearing employees:", error);
    }
  };

  useEffect(() => { fetchEmployees(); }, []);

  const renderEmployee = ({ item }) => (
    <View style={styles.employeeCard}>
      <Text style={styles.employeeText}>{item.name}</Text>
      <View style={styles.buttonGroup}>
        <TouchableOpacity
          style={[styles.smallButton, styles.viewBtn]}
          onPress={() => navigation.navigate("Employee", { id: item.id, name: item.name })}
        >
          <Text style={styles.btnText}>VIEW</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.smallButton, styles.editBtn]}
        >
          <Text style={styles.btnText}>EDIT</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.smallButton, styles.clearBtn]}
        >
          <Text style={styles.btnText}>CLEAR</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🗒️ Employee Attendance</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#007aff" />
      ) : (
        <FlatList
          data={employees}
          keyExtractor={item => item.id}
          renderItem={renderEmployee}
          ListEmptyComponent={<Text style={styles.emptyText}>No employees found.</Text>}
        />
      )}

      <TextInput
        placeholder="Add employee name"
        placeholderTextColor="#888"
        value={newName}
        onChangeText={setNewName}
        style={styles.input}
      />

      <TouchableOpacity onPress={addEmployee} style={[styles.bigButton, styles.addBtn]}>
        <Text style={styles.bigButtonText}>ADD EMPLOYEE</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={clearAllEmployees} style={[styles.bigButton, styles.clearAllBtn]}>
        <Text style={styles.bigButtonText}>CLEAR ALL EMPLOYEES</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 20, 
    backgroundColor: '#f5f7fa', 
  },
  title: { 
    fontSize: 26, 
    fontWeight: 'bold', 
    color: '#333', 
    marginBottom: 20, 
    textAlign: 'center',
  },
  employeeCard: {
    backgroundColor: '#fff',
    padding: 15, 
    borderRadius: 10, 
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  employeeText: { 
    fontSize: 18, 
    fontWeight: '500', 
    color: '#333' 
  },
  buttonGroup: { 
    flexDirection: 'row', 
    gap: 6 
  },
  smallButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  viewBtn: { backgroundColor: '#2196F3', shadowColor: '#2196F3', elevation: 4 },
  editBtn: { backgroundColor: '#007BFF', shadowColor: '#007BFF', elevation: 4 },
  clearBtn: { backgroundColor: '#FF3B30', shadowColor: '#FF3B30', elevation: 4 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  input: {
    borderWidth: 1, 
    borderColor: '#ccc', 
    padding: 12, 
    marginTop: 16,
    borderRadius: 8, 
    backgroundColor: '#fff', 
    color: '#000', 
    fontSize: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  bigButton: {
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 14,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 3,
  },
  addBtn: {
    backgroundColor: '#eb10ebff',
  },
  clearAllBtn: {
    backgroundColor: '#FF3B30',
  },
  bigButtonText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: 'bold', 
    letterSpacing: 0.5 
  },
  emptyText: { 
    color: '#777', 
    textAlign: 'center', 
    marginTop: 20, 
    fontStyle: 'italic' 
  },
});
