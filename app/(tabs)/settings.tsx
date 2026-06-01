import React, { useState, useEffect } from 'react';
import { Alert, View, Text, StyleSheet, TextInput, Switch, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { callGemini } from '../../lib/ai';

export default function SettingsScreen() {
  const [apiKey, setApiKey] = useState('');
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [testingApi, setTestingApi] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const key = await SecureStore.getItemAsync('gemini_api_key');
    if (key) setApiKey(key);
    
    const haptics = await AsyncStorage.getItem('haptics_enabled');
    if (haptics !== null) setHapticsEnabled(haptics === 'true');
  };

  const saveApiKey = async (val: string) => {
    setApiKey(val);
    await SecureStore.setItemAsync('gemini_api_key', val);
  };

  const toggleSwitch = async (key: string, val: boolean, setter: (v: boolean) => void) => {
    setter(val);
    await AsyncStorage.setItem(key, val.toString());
  };

  const testApiConnection = async () => {
    setTestingApi(true);
    try {
      await callGemini('Reply with exactly: API connection works.');
      Alert.alert('Connected', 'Gemini API connection works.');
    } catch (e) {
      Alert.alert('Connection failed', e instanceof Error ? e.message : 'Could not connect to Gemini.');
    } finally {
      setTestingApi(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarLarge}>
           <Text style={styles.avatarText}>🐺</Text>
        </View>
        <Text style={styles.appName}>Wolf Chess Coach</Text>
        <Text style={styles.version}>v1.0.0 (Expo SDK 51)</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Gemini AI Integration</Text>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Gemini API Key</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your Gemini API key..."
            placeholderTextColor={COLORS.textMuted}
            secureTextEntry
            value={apiKey}
            onChangeText={saveApiKey}
          />
          <Text style={styles.helpText}>Optional. Local review works offline; add a key for richer coaching notes.</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        
        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingLabel}>Haptic Feedback</Text>
            <Text style={styles.settingSub}>Vibrate on correct/wrong moves</Text>
          </View>
          <Switch 
            value={hapticsEnabled} 
            onValueChange={(val) => toggleSwitch('haptics_enabled', val, setHapticsEnabled)}
            trackColor={{ false: COLORS.surface2, true: COLORS.goldLight }}
            thumbColor={hapticsEnabled ? COLORS.gold : '#f4f3f4'}
          />
        </View>

      </View>

      <TouchableOpacity style={styles.testBtn} onPress={testApiConnection} disabled={testingApi}>
        <Text style={styles.testBtnText}>{testingApi ? 'Testing...' : 'Test API Connection'}</Text>
      </TouchableOpacity>

      <View style={styles.about}>
        <Text style={styles.aboutText}>Developed for Chess Enthusiasts</Text>
        <Text style={styles.aboutText}>Optional AI coaching powered by Gemini 2.5 Flash</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    alignItems: 'center',
    padding: SPACING.hug,
    backgroundColor: COLORS.surface,
  },
  avatarLarge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.surface2,
    borderWidth: 3,
    borderColor: COLORS.gold,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.m,
  },
  avatarText: {
    fontSize: 50,
  },
  appName: {
    color: COLORS.gold,
    fontSize: 22,
    fontWeight: 'bold',
    fontFamily: TYPOGRAPHY.display,
  },
  version: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontFamily: TYPOGRAPHY.mono,
  },
  section: {
    padding: SPACING.xl,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  sectionTitle: {
    color: COLORS.goldLight,
    fontSize: 14,
    textTransform: 'uppercase',
    marginBottom: SPACING.m,
    fontFamily: TYPOGRAPHY.mono,
  },
  inputGroup: {
    marginTop: SPACING.s,
  },
  label: {
    color: COLORS.text,
    fontSize: 14,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.surface2,
    color: COLORS.text,
    padding: SPACING.m,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  helpText: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 4,
    fontStyle: 'italic',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  settingLabel: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '500',
  },
  settingSub: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  testBtn: {
    margin: SPACING.xl,
    padding: SPACING.m,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.gold,
    alignItems: 'center',
  },
  testBtnText: {
    color: COLORS.gold,
    fontWeight: 'bold',
  },
  about: {
    padding: SPACING.xl,
    alignItems: 'center',
    opacity: 0.5,
  },
  aboutText: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginBottom: 4,
  }
});
