import React, { useEffect, useState } from 'react';
import "../firebaseConfig"
import { ref, onValue } from 'firebase/database';

function Attendance() {
  const [attendanceData, setAttendanceData] = useState(null);

  useEffect(() => {
    const attendanceRef = ref(rtdb, 'attendance');

    // Listen for real-time updates
    const unsubscribe = onValue(attendanceRef, (snapshot) => {
      setAttendanceData(snapshot.val());
    });

    // Cleanup listener on component unmount
    return () => unsubscribe();
  }, []);

  return (
    <div>
      <h1>Attendance Data</h1>
      <pre>{JSON.stringify(attendanceData, null, 2)}</pre>
    </div>
  );
}

export default Attendance;
