import AsyncStorage from '@react-native-async-storage/async-storage';

export const isHapticsEnabled = async () => {
  const value = await AsyncStorage.getItem('haptics_enabled');
  return value !== 'false';
};

