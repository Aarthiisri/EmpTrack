import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './screens/HomeScreen';
import EmployeeScreen from './screens/EmployeeScreen';
import MarkAttendanceScreen from './screens/MarkAttendanceScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Employee" component={EmployeeScreen} />
        <Stack.Screen name="MarkAttendance" component={MarkAttendanceScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}


