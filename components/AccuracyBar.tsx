import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, TYPOGRAPHY } from '../constants/theme';

interface AccuracyBarProps {
  whiteAcc: number;
  blackAcc: number;
}

export const AccuracyBar: React.FC<AccuracyBarProps> = ({ whiteAcc, blackAcc }) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>Accuracy</Text>
      </View>
      <View style={styles.barContainer}>
        <View style={[styles.bar, { flex: whiteAcc, backgroundColor: COLORS.lightSquare }]}>
           <Text style={styles.barText}>{Math.round(whiteAcc)}%</Text>
        </View>
        <View style={[styles.bar, { flex: blackAcc, backgroundColor: COLORS.darkSquare }]}>
           <Text style={[styles.barText, { color: '#fff' }]}>{Math.round(blackAcc)}%</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: SPACING.m,
  },
  header: {
    marginBottom: SPACING.s,
  },
  label: {
    color: COLORS.textMuted,
    fontSize: 12,
    textTransform: 'uppercase',
    fontFamily: TYPOGRAPHY.mono,
  },
  barContainer: {
    height: 30,
    flexDirection: 'row',
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: COLORS.surface2,
  },
  bar: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  barText: {
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: TYPOGRAPHY.mono,
  }
});
