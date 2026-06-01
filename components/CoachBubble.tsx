import React from 'react';
import { View, Text, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING } from '../constants/theme';

interface CoachBubbleProps {
  text: string;
  loading?: boolean;
}

export const CoachBubble: React.FC<CoachBubbleProps> = ({ text, loading }) => {
  return (
    <View style={styles.container}>
      <View style={styles.avatarContainer}>
        {/* Placeholder for Wolf Avatar */}
        <View style={styles.avatarPlaceholder}>
           <Text style={styles.avatarText}>🐺</Text>
        </View>
      </View>
      
      <View style={styles.bubble}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={COLORS.gold} />
          </View>
        ) : (
          <Text style={styles.text}>{text}</Text>
        )}
        <View style={styles.bubbleTail} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: SPACING.m,
    alignItems: 'flex-start',
    marginVertical: SPACING.s,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.surface2,
    borderWidth: 2,
    borderColor: COLORS.gold,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.m,
  },
  avatarPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 32,
  },
  bubble: {
    flex: 1,
    backgroundColor: COLORS.surface2,
    borderRadius: 16,
    padding: SPACING.m,
    position: 'relative',
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 60,
    justifyContent: 'center',
  },
  text: {
    color: COLORS.text,
    fontSize: 15,
    fontFamily: TYPOGRAPHY.body,
    lineHeight: 22,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleTail: {
    position: 'absolute',
    left: -10,
    top: 20,
    width: 0,
    height: 0,
    borderTopWidth: 10,
    borderTopColor: 'transparent',
    borderRightWidth: 10,
    borderRightColor: COLORS.surface2,
    borderBottomWidth: 10,
    borderBottomColor: 'transparent',
  },
});
