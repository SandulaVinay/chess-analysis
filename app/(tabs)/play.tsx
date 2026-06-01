import React, { useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import Chessboard from 'react-native-chessboard';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Chess } from 'chess.js';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';

import { COLORS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { isHapticsEnabled } from '../../lib/preferences';

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export default function PlayScreen() {
  const { width } = useWindowDimensions();
  const boardSize = Math.min(width, 520);
  const game = useRef(new Chess());
  const [fen, setFen] = useState(START_FEN);
  const [boardVersion, setBoardVersion] = useState(0);
  const [moves, setMoves] = useState<string[]>([]);
  const [message, setMessage] = useState('White to move');

  const refresh = () => {
    const chess = game.current;
    setFen(chess.fen());
    setMoves(chess.history());
    setBoardVersion((version) => version + 1);

    if (chess.isCheckmate()) {
      setMessage(`Checkmate. ${chess.turn() === 'w' ? 'Black' : 'White'} wins.`);
    } else if (chess.isDraw()) {
      setMessage('Draw.');
    } else {
      setMessage(`${chess.turn() === 'w' ? 'White' : 'Black'} to move${chess.isCheck() ? ' - check' : ''}`);
    }
  };

  const handleMove = async ({ move }: any) => {
    if (!move?.san) return;
    try {
      game.current.move(move.san);
    } catch (e) {
      console.error(e);
      setMessage('Move could not be applied. Tap Reset to start a fresh game.');
      return;
    }
    if (await isHapticsEnabled()) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    refresh();
  };

  const reset = () => {
    game.current.reset();
    refresh();
  };

  const undo = () => {
    if (!game.current.undo()) return;
    refresh();
  };

  const sharePgn = async () => {
    const pgn = game.current.pgn();
    if (!pgn) {
      setMessage('Play at least one move before exporting a PGN.');
      return;
    }

    if (Platform.OS === 'web') {
      const blob = new Blob([pgn], { type: 'application/x-chess-pgn;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'wolfchesscoach-game.pgn';
      anchor.click();
      URL.revokeObjectURL(url);
      setMessage('PGN downloaded. Open Analyse to review your game.');
      return;
    }

    const path = `${FileSystem.cacheDirectory}wolfchesscoach-game.pgn`;
    await FileSystem.writeAsStringAsync(path, pgn);
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(path, { mimeType: 'application/x-chess-pgn', dialogTitle: 'Share PGN' });
    }
  };

  const copyPgn = async () => {
    const pgn = game.current.pgn();
    if (!pgn) {
      setMessage('Play at least one move before copying a PGN.');
      return;
    }
    await Clipboard.setStringAsync(pgn);
    setMessage('PGN copied. Open Analyse and tap Paste from Clipboard.');
  };

  return (
    <View style={styles.container}>
      <View style={styles.statusBar}>
        <View>
          <Text style={styles.heading}>Play Board</Text>
          <Text style={styles.status}>{message}</Text>
        </View>
        <MaterialCommunityIcons name="crown-outline" size={28} color={COLORS.gold} />
      </View>

      <View style={styles.boardContainer}>
        <Chessboard
          key={`${boardVersion}:${fen}`}
          fen={fen}
          onMove={handleMove}
          boardSize={boardSize}
          colors={{ white: COLORS.lightSquare, black: COLORS.darkSquare }}
        />
      </View>

      <View style={styles.actions}>
        <Action icon="undo" label="Undo" onPress={undo} />
        <Action icon="restart" label="Reset" onPress={reset} />
        <Action icon="content-copy" label="Copy PGN" onPress={copyPgn} />
        <Action icon="share-variant" label="Export PGN" onPress={sharePgn} />
      </View>

      <View style={styles.historyCard}>
        <Text style={styles.historyTitle}>Move History</Text>
        <ScrollView contentContainerStyle={styles.moves}>
          {moves.length === 0 ? (
            <Text style={styles.empty}>Tap or drag a piece to begin a local game.</Text>
          ) : (
            Array.from({ length: Math.ceil(moves.length / 2) }).map((_, index) => (
              <View key={index} style={styles.moveRow}>
                <Text style={styles.moveNumber}>{index + 1}.</Text>
                <Text style={styles.move}>{moves[index * 2]}</Text>
                <Text style={styles.move}>{moves[index * 2 + 1] || ''}</Text>
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </View>
  );
}

function Action({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.action} onPress={onPress}>
      <MaterialCommunityIcons name={icon as any} size={22} color={COLORS.gold} />
      <Text style={styles.actionText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  statusBar: {
    padding: SPACING.l,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  heading: { color: COLORS.gold, fontFamily: TYPOGRAPHY.display, fontSize: 19, fontWeight: '700' },
  status: { color: COLORS.text, fontFamily: TYPOGRAPHY.body, marginTop: 4 },
  boardContainer: { backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: SPACING.m,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  action: { alignItems: 'center', minWidth: 80, padding: SPACING.s },
  actionText: { color: COLORS.text, fontSize: 12, marginTop: 4, fontFamily: TYPOGRAPHY.body },
  historyCard: { flex: 1, padding: SPACING.l },
  historyTitle: { color: COLORS.goldLight, fontSize: 16, fontFamily: TYPOGRAPHY.display, marginBottom: SPACING.s },
  moves: { paddingBottom: SPACING.xl },
  moveRow: { flexDirection: 'row', paddingVertical: 4 },
  moveNumber: { color: COLORS.textMuted, width: 36, fontFamily: TYPOGRAPHY.mono },
  move: { color: COLORS.text, width: 90, fontFamily: TYPOGRAPHY.mono },
  empty: { color: COLORS.textMuted, fontFamily: TYPOGRAPHY.body, marginTop: SPACING.s },
});
