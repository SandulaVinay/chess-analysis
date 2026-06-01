import React from 'react';
import { ScrollView, Text, TouchableOpacity, StyleSheet, View } from 'react-native';
import { COLORS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { AnalyzedMove } from '../lib/pgn';

interface MoveListProps {
  moves: AnalyzedMove[];
  currentIndex: number;
  onMoveSelect: (index: number) => void;
}

export const MoveList: React.FC<MoveListProps> = ({ moves, currentIndex, onMoveSelect }) => {
  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {moves.map((move, index) => {
        const isWhite = index % 2 === 0;
        const moveNumber = Math.floor(index / 2) + 1;
        const isActive = currentIndex === index;
        
        let classificationColor = COLORS.text;
        if (move.classification) {
          const cls = move.classification.toUpperCase();
          if (cls === 'BRILLIANT') classificationColor = COLORS.brilliant;
          if (cls === 'GREAT') classificationColor = COLORS.great;
          if (cls === 'GOOD') classificationColor = COLORS.good;
          if (cls === 'INACCURACY') classificationColor = COLORS.inaccuracy;
          if (cls === 'MISTAKE') classificationColor = COLORS.mistake;
          if (cls === 'BLUNDER') classificationColor = COLORS.blunder;
          if (cls === 'MISSED_WIN') classificationColor = COLORS.missed_win;
        }

        return (
          <View key={index} style={styles.moveGroup}>
            {isWhite && <Text style={styles.moveNumber}>{moveNumber}.</Text>}
            <TouchableOpacity 
              style={[styles.moveItem, isActive && styles.activeMove]} 
              onPress={() => onMoveSelect(index)}
            >
              <Text style={[styles.moveText, { color: classificationColor }, isActive && styles.activeText]}>
                {move.san}
              </Text>
            </TouchableOpacity>
          </View>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    maxHeight: 50,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  content: {
    paddingHorizontal: SPACING.m,
    alignItems: 'center',
  },
  moveGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.s,
  },
  moveNumber: {
    color: COLORS.textMuted,
    marginRight: 4,
    fontFamily: TYPOGRAPHY.mono,
    fontSize: 12,
  },
  moveItem: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  activeMove: {
    backgroundColor: COLORS.gold,
  },
  moveText: {
    fontFamily: TYPOGRAPHY.mono,
    fontSize: 14,
    fontWeight: '600',
  },
  activeText: {
    color: COLORS.bg,
  },
});
