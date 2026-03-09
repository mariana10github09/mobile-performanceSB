import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// IMPORTANTE: Cambia esta IP local a la de tu computadora cuando pruebes en tu celular (Expo Go)
// Ejemplo: Si tu celular y PC están en la misma red Wi-Fi
//ip casa
export const API_URL = 'http://192.168.18.13:3000/api';
//ip sena
//export const API_URL = 'http://192.168.20.175:3000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});
// Interceptor para inyectar el token en cada petición
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error obteniendo el token de AsyncStorage', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
