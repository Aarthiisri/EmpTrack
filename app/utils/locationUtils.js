import * as Location from 'expo-location';
import { getDistance } from 'geolib';

export async function getCurrentLocation() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Location permission not granted');
  }
  const location = await Location.getCurrentPositionAsync({});
  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude
  };
}

export function isLocationChanged(loc1, loc2) {
  const distance = getDistance(loc1, loc2); // in meters
  return distance > 100;
}
