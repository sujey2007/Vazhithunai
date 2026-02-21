import * as Location from 'expo-location';
import { useEffect } from 'react';
import axios from 'axios';

// Replace with your Laptop's Local IP Address (e.g., 192.168.1.5)
const BACKEND_URL = 'http://YOUR_IP_HERE:3000/api/pulse';

export const useLocationPulse = (busId, userId) => {
  useEffect(() => {
    let interval;

    const startTracking = async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      // Pulse every 10 seconds to save battery but keep data fresh
      interval = setInterval(async () => {
        let location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        try {
          await axios.post(BACKEND_URL, {
            busId,
            userId,
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            timestamp: new Date().toISOString(),
          });
          console.log('Pulse sent for Bus:', busId);
        } catch (err) {
          console.error('Pulse failed', err.message);
        }
      }, 10000);
    };

    if (busId) startTracking();
    return () => clearInterval(interval);
  }, [busId]);
};