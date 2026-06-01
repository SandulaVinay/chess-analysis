import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BackHandler,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import Chessboard, { ChessboardRef } from 'react-native-chessboard';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Clipboard from 'expo-clipboard';

import { AccuracyBar } from '../../components/AccuracyBar';
import { CoachBubble } from '../../components/CoachBubble';
import { MoveList } from '../../components/MoveList';
import { COLORS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useAnalysis } from '../../hooks/useAnalysis';

const SAMPLE_PGN = `[Event "Example"]\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. d3 Bc5 5. O-O O-O 6. c3 d6 7. h3 a6 8. Bb3 Ba7 9. Re1 h6 10. Nbd2 Re8 11. Nf1 Be6 12. Bc2 d5 13. exd5 Bxd5 14. Ng3 Qd7 15. Nh4 Be6 16. Qf3 Bd5 17. Qe2 Be6 18. Qf3 Bd5 19. Qe2 Be6 20. Qf3 1/2-1/2`;

export default function AnalyseScreen() {
  const { width } = useWindowDimensions();
  const boardSize = Math.min(width, 520);
  const [pgnInput, setPgnInput] = useState('');
  const [showBoard, setShowBoard] = useState(false);
  const [currentMoveIndex, setCurrentMoveIndex] = useState(0);
  const [pgnError, setPgnError] = useState<string | null>(null);
  const boardRef = useRef<ChessboardRef>(null);
  const { moves, loadPGN, runAnalysis, isAnalyzing, progress, summary, whiteAccuracy, blackAccuracy } =
    useAnalysis();

  const handleLoadPGN = () => {
    setPgnError(null);
    const pgn = pgnInput.trim();
    if (!pgn) {
      setPgnError('Paste a PGN first.');
      return;
    }
    loadPGN(pgn);
    setCurrentMoveIndex(0);
    setShowBoard(true);
  };

  const handlePickFile = async () => {
    setPgnError(null);
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/x-chess-pgn', 'text/plain', '*/*'],
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (result.canceled) return;

    const asset = (result as any).assets?.[0];
    const uri = asset?.uri || (result as any).uri;
    if (!uri) {
      setPgnError('Could not read the selected file.');
      return;
    }

    try {
      const text =
        Platform.OS === 'web'
          ? await fetch(uri).then((response) => response.text())
          : await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.UTF8 });
      setPgnInput(text);
    } catch (e) {
      console.error(e);
      setPgnError('Failed to read file. Please try a different .pgn file.');
    }
  };

  const pastePgn = async () => {
    const text = await Clipboard.getStringAsync();
    if (!text.trim()) {
      setPgnError('Your clipboard is empty.');
      return;
    }
    setPgnInput(text);
    setPgnError(null);
  };

  const activeMove = moves[currentMoveIndex];
  const boardFen =
    activeMove?.fenAfter || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const boardKey = useMemo(() => `${currentMoveIndex}:${boardFen}`, [currentMoveIndex, boardFen]);
  const mistakeIndexes = useMemo(
    () => moves.map((move, index) => ({ move, index })).filter(({ move }) => ['MISTAKE', 'BLUNDER'].includes(move.classification || '')),
    [moves]
  );

  const goToNextMistake = () => {
    const next = mistakeIndexes.find(({ index }) => index > currentMoveIndex) || mistakeIndexes[0];
    if (next) setCurrentMoveIndex(next.index);
  };

  useEffect(() => {
    if (!showBoard || !activeMove) return;
    const timeout = setTimeout(() => {
      boardRef.current?.resetAllHighlightedSquares();
      boardRef.current?.highlight({ square: activeMove.from, color: 'rgba(212,168,67,0.45)' });
      boardRef.current?.highlight({ square: activeMove.to, color: 'rgba(239,68,68,0.55)' });
    }, 100);
    return () => clearTimeout(timeout);
  }, [activeMove, boardKey, showBoard]);

  useEffect(() => {
    if (!showBoard) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setShowBoard(false);
      return true;
    });
    return () => subscription.remove();
  }, [showBoard]);

  if (!showBoard) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.inputContainer}>
        <Text style={styles.title}>PGN Analysis</Text>
        <TextInput
          multiline
          style={styles.pgnInput}
          placeholder="Paste PGN here..."
          placeholderTextColor={COLORS.textMuted}
          value={pgnInput}
          onChangeText={setPgnInput}
        />

        <TouchableOpacity style={styles.outlineButton} onPress={pastePgn}>
          <MaterialCommunityIcons name="clipboard-text" size={20} color={COLORS.text} />
          <Text style={styles.outlineButtonText}>Paste from Clipboard</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.primaryButton} onPress={handleLoadPGN}>
          <Text style={styles.buttonText}>Analyse</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryButton} onPress={() => setPgnInput(SAMPLE_PGN)}>
          <Text style={styles.secondaryButtonText}>Use Sample PGN</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.outlineButton} onPress={handlePickFile}>
          <MaterialCommunityIcons name="file-upload" size={20} color={COLORS.text} />
          <Text style={styles.outlineButtonText}>Upload .pgn file</Text>
        </TouchableOpacity>

        {pgnError && <Text style={styles.errorText}>{pgnError}</Text>}
      </ScrollView>
    );
  }

  if (moves.length === 0) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.inputContainer}>
        <Text style={styles.title}>PGN Analysis</Text>
        <Text style={styles.errorText}>
          That PGN couldn’t be parsed. Try another PGN (or tap “Use Sample PGN”).
        </Text>
        <TouchableOpacity style={styles.outlineButton} onPress={() => setShowBoard(false)}>
          <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.text} />
          <Text style={styles.outlineButtonText}>Back</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.topBarBtn} onPress={() => setShowBoard(false)}>
          <MaterialCommunityIcons name="arrow-left" size={22} color={COLORS.text} />
          <Text style={styles.topBarText}>PGN</Text>
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Analysis</Text>
        <View style={styles.topBarBtn} />
      </View>

      <View style={styles.boardContainer}>
        <Chessboard
          ref={boardRef}
          key={boardKey}
          fen={boardFen}
          gestureEnabled={false}
          boardSize={boardSize}
        />
      </View>

      <MoveList moves={moves} currentIndex={currentMoveIndex} onMoveSelect={setCurrentMoveIndex} />

      <ScrollView style={styles.analysisContent}>
        <CoachBubble
          text={
            isAnalyzing
              ? `Analysing move ${Math.round((progress * moves.length) / 100)} of ${moves.length}...`
              : activeMove?.explanation || 'Tap a move to see the analysis, then press Play.'
          }
          loading={isAnalyzing}
        />

        <View style={styles.teachingCard}>
          <View style={styles.teachingHeader}>
            <Text style={styles.teachingTitle}>{activeMove?.classification || 'REVIEW'}</Text>
            <Text style={styles.teachingMove}>{activeMove?.san}</Text>
          </View>
          <Text style={styles.teachingText}>
            {activeMove?.suggestedMove
              ? `Training idea: compare your move with ${activeMove.suggestedMove}. Replay the position and look for checks, captures, and threats.`
              : 'Replay the position and look for checks, captures, and threats.'}
          </Text>
          {mistakeIndexes.length > 0 && (
            <TouchableOpacity style={styles.mistakeButton} onPress={goToNextMistake}>
              <MaterialCommunityIcons name="alert-circle-outline" size={18} color={COLORS.bg} />
              <Text style={styles.mistakeButtonText}>Next mistake ({mistakeIndexes.length})</Text>
            </TouchableOpacity>
          )}
        </View>

        {summary && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Game Summary</Text>
            <AccuracyBar whiteAcc={whiteAccuracy} blackAcc={blackAccuracy} />
            <Text style={styles.summaryText}>{summary}</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlBtn} onPress={() => setCurrentMoveIndex(0)}>
          <MaterialCommunityIcons name="chevron-double-left" size={28} color={COLORS.text} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.controlBtn}
          onPress={() => setCurrentMoveIndex(Math.max(0, currentMoveIndex - 1))}
        >
          <MaterialCommunityIcons name="chevron-left" size={28} color={COLORS.text} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.playBtn} onPress={runAnalysis}>
          <MaterialCommunityIcons name={isAnalyzing ? 'pause' : 'play'} size={32} color={COLORS.bg} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.controlBtn}
          onPress={() => setCurrentMoveIndex(Math.min(moves.length - 1, currentMoveIndex + 1))}
        >
          <MaterialCommunityIcons name="chevron-right" size={28} color={COLORS.text} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlBtn} onPress={() => setCurrentMoveIndex(moves.length - 1)}>
          <MaterialCommunityIcons name="chevron-double-right" size={28} color={COLORS.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  inputContainer: {
    padding: SPACING.xl,
    alignItems: 'stretch',
  },
  title: {
    color: COLORS.gold,
    fontSize: 24,
    fontFamily: TYPOGRAPHY.display,
    marginBottom: SPACING.xl,
    textAlign: 'center',
  },
  pgnInput: {
    backgroundColor: COLORS.surface2,
    color: COLORS.text,
    height: 200,
    borderRadius: 8,
    padding: SPACING.m,
    borderWidth: 1,
    borderColor: COLORS.border,
    fontFamily: TYPOGRAPHY.mono,
    fontSize: 12,
    marginBottom: SPACING.xl,
    textAlignVertical: 'top',
  },
  primaryButton: {
    backgroundColor: COLORS.gold,
    padding: SPACING.l,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: SPACING.m,
  },
  buttonText: {
    color: COLORS.bg,
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: TYPOGRAPHY.display,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    padding: SPACING.m,
    alignItems: 'center',
    marginBottom: SPACING.m,
  },
  secondaryButtonText: {
    color: COLORS.gold,
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  outlineButton: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.m,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.m,
  },
  outlineButtonText: {
    color: COLORS.text,
    marginLeft: SPACING.s,
  },
  errorText: {
    color: COLORS.mistake,
    marginTop: SPACING.l,
    fontFamily: TYPOGRAPHY.body,
    textAlign: 'center',
    lineHeight: 20,
  },
  topBar: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.m,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  topBarBtn: {
    width: 70,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  topBarText: {
    color: COLORS.text,
    fontFamily: TYPOGRAPHY.body,
  },
  topBarTitle: {
    color: COLORS.gold,
    fontFamily: TYPOGRAPHY.display,
    fontSize: 16,
    fontWeight: '700',
  },
  boardContainer: {
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  analysisContent: {
    flex: 1,
  },
  teachingCard: {
    backgroundColor: COLORS.surface2,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    marginHorizontal: SPACING.m,
    marginBottom: SPACING.m,
    padding: SPACING.m,
  },
  teachingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.s,
  },
  teachingTitle: {
    color: COLORS.gold,
    fontFamily: TYPOGRAPHY.mono,
    fontWeight: '700',
  },
  teachingMove: {
    color: COLORS.text,
    fontFamily: TYPOGRAPHY.mono,
    fontWeight: '700',
  },
  teachingText: {
    color: COLORS.text,
    fontFamily: TYPOGRAPHY.body,
    lineHeight: 20,
  },
  mistakeButton: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.gold,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 8,
    marginTop: SPACING.m,
    paddingHorizontal: SPACING.m,
    paddingVertical: SPACING.s,
  },
  mistakeButtonText: {
    color: COLORS.bg,
    fontWeight: '700',
  },
  summaryCard: {
    backgroundColor: COLORS.surface,
    margin: SPACING.m,
    padding: SPACING.m,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summaryTitle: {
    color: COLORS.gold,
    fontSize: 18,
    fontFamily: TYPOGRAPHY.display,
    textAlign: 'center',
  },
  summaryText: {
    color: COLORS.text,
    marginTop: SPACING.m,
    fontFamily: TYPOGRAPHY.body,
    lineHeight: 20,
  },
  controls: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: SPACING.m,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  controlBtn: {
    padding: SPACING.s,
  },
  playBtn: {
    backgroundColor: COLORS.gold,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
