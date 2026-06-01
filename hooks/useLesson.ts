import { useState, useCallback } from 'react';
import { LESSONS, LessonCategory, LessonStep } from '../lib/lessons';
import * as Haptics from 'expo-haptics';
import { isHapticsEnabled } from '../lib/preferences';

export const useLesson = () => {
  const [currentCategory, setCurrentCategory] = useState<LessonCategory | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Record<string, number>>({});

  const startLesson = (category: LessonCategory) => {
    setCurrentCategory(category);
    setStepIndex(0);
  };

  const nextStep = useCallback(() => {
    if (!currentCategory) return;
    if (stepIndex < currentCategory.steps.length - 1) {
      setStepIndex(s => s + 1);
    }
  }, [currentCategory, stepIndex]);

  const prevStep = useCallback(() => {
    if (stepIndex > 0) {
      setStepIndex(s => s - 1);
    }
  }, [stepIndex]);

  const handleCorrectMove = useCallback(async () => {
    if (await isHapticsEnabled()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    if (currentCategory) {
       setCompletedSteps(prev => ({
         ...prev,
         [currentCategory.id]: Math.max(prev[currentCategory.id] || 0, stepIndex + 1)
       }));
    }
  }, [currentCategory, stepIndex]);

  const handleWrongMove = useCallback(async () => {
    if (await isHapticsEnabled()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }, []);

  return {
    currentCategory,
    currentStep: currentCategory?.steps[stepIndex] || null,
    stepIndex,
    startLesson,
    nextStep,
    prevStep,
    handleCorrectMove,
    handleWrongMove,
    completedSteps
  };
};
