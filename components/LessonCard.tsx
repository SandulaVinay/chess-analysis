import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { COLORS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface LessonCardProps {
  title: string;
  count: number;
  completed: number;
  onPress: () => void;
  icon: string;
}

export const LessonCard: React.FC<LessonCardProps> = ({ title, count, completed, onPress, icon }) => {
  const progress = completed / count;
  
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.iconContainer}>
         <MaterialCommunityIcons name={icon as any} size={28} color={COLORS.gold} />
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{completed}/{count} Steps</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface2,
    borderRadius: 12,
    padding: SPACING.m,
    marginRight: SPACING.m,
    width: 160,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconContainer: {
    marginBottom: SPACING.s,
  },
  content: {
    flex: 1,
  },
  title: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
    fontFamily: TYPOGRAPHY.display,
  },
  subtitle: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginBottom: 8,
    fontFamily: TYPOGRAPHY.body,
  },
  progressBar: {
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.gold,
  }
});
