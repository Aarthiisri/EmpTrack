// firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";

// 🔹 Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDuWgizEAxajMtjlkUme8Ko7k_pQuAqjew",
  authDomain: "attendanceapp-d82db.firebaseapp.com",
  projectId: "attendanceapp-d82db",
  storageBucket: "attendanceapp-d82db.appspot.com",
  messagingSenderId: "455863340151",
  appId: "1:455863340151:web:76287a40faf46eeefdca72",
  databaseURL: "https://attendanceapp-d82db-default-rtdb.firebaseio.com/", // ✅ very important
};

// 🔹 Initialize Firebase
const app = initializeApp(firebaseConfig);

// 🔹 Firestore
const db = getFirestore(app);

// 🔹 Realtime Database
const rtdb = getDatabase(app);

// ✅ Export both
export { db, rtdb };
