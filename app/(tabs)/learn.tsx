import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import Chessboard from 'react-native-chessboard';
import { COLORS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { CoachBubble } from '../../components/CoachBubble';
import { LessonCard } from '../../components/LessonCard';
import { LESSONS } from '../../lib/lessons';
import { useLesson } from '../../hooks/useLesson';
import { getWolfTip } from '../../lib/ai';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function LearnScreen() {
  const { 
    currentCategory, 
    currentStep, 
    startLesson, 
    nextStep, 
    prevStep, 
    handleCorrectMove, 
    handleWrongMove,
    completedSteps 
  } = useLesson();
  
  const [tip, setTip] = useState("Welcome to WolfChessCoach! Select a lesson below to start your journey.");
  const [loadingTip, setLoadingTip] = useState(false);

  const onMove = ({ move }: any) => {
    if (currentStep && move?.san === currentStep.correctMove) {
      handleCorrectMove();
      fetchTip(currentStep.fen, move.san);
    } else {
      handleWrongMove();
    }
  };

  const fetchTip = async (fen: string, lastMove: string) => {
    setLoadingTip(true);
    const newTip = await getWolfTip(fen, lastMove);
    if (newTip) setTip(newTip);
    setLoadingTip(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.boardContainer}>
        <Chessboard 
          fen={currentStep?.fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'}
          onMove={onMove}
          boardSize={Dimensions.get('window').width}
        />
      </View>

      <View style={styles.coachSection}>
        <CoachBubble text={tip} loading={loadingTip} />
      </View>

      <View style={styles.contentSection}>
        <Text style={styles.sectionTitle}>Lesson Categories</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.lessonList}>
          {LESSONS.map((cat) => (
            <LessonCard
              key={cat.id}
              title={cat.title}
              count={cat.steps.length}
              completed={completedSteps[cat.id] || 0}
              icon={cat.icon}
              onPress={() => startLesson(cat)}
            />
          ))}
        </ScrollView>
      </View>

      {currentCategory && (
        <View style={styles.stepControls}>
          <TouchableOpacity onPress={prevStep} style={styles.stepButton}>
             <MaterialCommunityIcons name="chevron-left" size={32} color={COLORS.gold} />
          </TouchableOpacity>
          <View style={styles.stepIndicator}>
            <Text style={styles.stepText}>{currentStep?.title}</Text>
            <Text style={styles.stepSubtext}>{currentStep?.hint}</Text>
          </View>
          <TouchableOpacity onPress={nextStep} style={styles.stepButton}>
             <MaterialCommunityIcons name="chevron-right" size={32} color={COLORS.gold} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  boardContainer: {
    height: SCREEN_HEIGHT * 0.45,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coachSection: {
    paddingHorizontal: SPACING.m,
  },
  contentSection: {
    flex: 1,
    padding: SPACING.m,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontFamily: TYPOGRAPHY.display,
    marginBottom: SPACING.m,
  },
  lessonList: {
    flexDirection: 'row',
  },
  stepControls: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.m,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  stepButton: {
    padding: SPACING.s,
  },
  stepIndicator: {
    flex: 1,
    alignItems: 'center',
  },
  stepText: {
    color: COLORS.gold,
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: TYPOGRAPHY.display,
  },
  stepSubtext: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontFamily: TYPOGRAPHY.body,
  }
});
