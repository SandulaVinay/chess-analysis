import { Chess, Move, Square } from 'chess.js';

export interface AnalyzedMove {
  san: string;
  from: Square;
  to: Square;
  fenBefore: string;
  fenAfter: string;
  suggestedMove?: string;
  classification?: string;
  explanation?: string;
  score?: number;
}

const MATERIAL_VALUES: Record<string, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

const getMaterialBalance = (fen: string) => {
  const board = fen.split(' ')[0];
  return [...board].reduce((balance, piece) => {
    const value = MATERIAL_VALUES[piece.toLowerCase()] || 0;
    if (piece >= 'A' && piece <= 'Z') return balance + value;
    if (piece >= 'a' && piece <= 'z') return balance - value;
    return balance;
  }, 0);
};

const scoreCandidate = (move: Move) => {
  let score = 0;
  if (move.san.includes('#')) score += 100;
  else if (move.san.includes('+')) score += 30;
  if (move.captured) score += MATERIAL_VALUES[move.captured] * 10;
  if (move.san === 'O-O' || move.san === 'O-O-O') score += 12;
  if (['d4', 'e4', 'd5', 'e5'].includes(move.to)) score += 4;
  if (move.piece === 'n' || move.piece === 'b') score += 2;
  return score;
};

const getSuggestedMove = (fenBefore: string, playedSan: string) => {
  const chess = new Chess(fenBefore);
  const alternatives = chess.moves({ verbose: true }).filter((move) => move.san !== playedSan);
  alternatives.sort((left, right) => scoreCandidate(right) - scoreCandidate(left));
  return alternatives[0]?.san;
};

const getLocalReview = (fenBefore: string, fenAfter: string, san: string) => {
  const before = getMaterialBalance(fenBefore);
  const after = getMaterialBalance(fenAfter);
  const playedByWhite = fenBefore.split(' ')[1] === 'w';
  const materialSwing = (after - before) * (playedByWhite ? 1 : -1);
  const suggestedMove = getSuggestedMove(fenBefore, san);
  const suggestion = suggestedMove ? ` Consider ${suggestedMove}.` : '';

  if (san.includes('#')) {
    return { classification: 'GREAT', score: 95, explanation: 'Checkmate. The game ends immediately.', suggestedMove };
  }
  if (san.includes('+')) {
    return { classification: 'GREAT', score: 90, explanation: 'A forcing check. Review the reply before continuing.', suggestedMove };
  }
  if (materialSwing >= 5) {
    return { classification: 'GREAT', score: 90, explanation: 'This wins significant material.', suggestedMove };
  }
  if (materialSwing >= 1) {
    return { classification: 'GOOD', score: 82, explanation: 'This improves the material balance.', suggestedMove };
  }
  if (materialSwing <= -5) {
    return { classification: 'BLUNDER', score: 20, explanation: `This loses significant material.${suggestion}`, suggestedMove };
  }
  if (materialSwing <= -1) {
    return { classification: 'MISTAKE', score: 45, explanation: `This gives up material. Check captures and threats.${suggestion}`, suggestedMove };
  }
  if (san === 'O-O' || san === 'O-O-O') {
    return { classification: 'GOOD', score: 85, explanation: 'Castling improves king safety and connects the rooks.', suggestedMove };
  }
  return {
    classification: 'GOOD',
    score: 75,
    explanation: `A legal move. Check development, king safety, and your opponent's threats.${suggestion}`,
    suggestedMove,
  };
};

export const parsePGN = (pgn: string): AnalyzedMove[] => {
  const chess = new Chess();
  try {
    chess.loadPgn(pgn);
    const history = chess.history({ verbose: true });
    const replayer = new Chess();

    return history.map((move) => {
      const fenBefore = replayer.fen();
      replayer.move(move.san);
      const fenAfter = replayer.fen();
      return {
        san: move.san,
        from: move.from,
        to: move.to,
        fenBefore,
        fenAfter,
        ...getLocalReview(fenBefore, fenAfter, move.san),
      };
    });
  } catch (e) {
    console.error('Invalid PGN', e);
    return [];
  }
};

export const getAccuracyScore = (classification: string): number => {
  switch (classification) {
    case 'BRILLIANT': return 100;
    case 'GREAT': return 90;
    case 'GOOD': return 80;
    case 'INACCURACY': return 60;
    case 'MISTAKE': return 40;
    case 'BLUNDER': return 10;
    case 'MISSED_WIN': return 70;
    default: return 50;
  }
};

