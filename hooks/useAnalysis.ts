import { useState, useCallback } from 'react';
import { parsePGN, AnalyzedMove, getAccuracyScore } from '../lib/pgn';
import { analyseMove, getApiKey, getGameSummary } from '../lib/ai';

export const useAnalysis = () => {
  const [moves, setMoves] = useState<AnalyzedMove[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [summary, setSummary] = useState<string | null>(null);
  const getAverage = (items: AnalyzedMove[]) =>
    items.reduce((total, move) => total + (move.score || 50), 0) / (items.length || 1);
  const whiteAccuracy = getAverage(moves.filter((_, index) => index % 2 === 0));
  const blackAccuracy = getAverage(moves.filter((_, index) => index % 2 !== 0));

  const loadPGN = (pgn: string) => {
    const parsed = parsePGN(pgn);
    setMoves(parsed);
    setSummary(null);
    setProgress(0);
  };

  const runAnalysis = async () => {
    if (moves.length === 0) return;
    setIsAnalyzing(true);
    setProgress(0);

    const analyzedMoves = [...moves];
    const apiKey = await getApiKey();
    if (!apiKey) {
      setMoves(analyzedMoves);
      setSummary('Local review complete. Add a Gemini API key in Settings for detailed coaching notes on every move.');
      setProgress(100);
      setIsAnalyzing(false);
      return;
    }

    const batchSize = 5;

    for (let i = 0; i < analyzedMoves.length; i += batchSize) {
      const batch = analyzedMoves.slice(i, i + batchSize);
        const promises = batch.map(async (move, idx) => {
          const index = i + idx;
          const player = index % 2 === 0 ? 'White' : 'Black';
          try {
            const result = await analyseMove(move.fenBefore, move.san, move.suggestedMove ? [move.suggestedMove] : [], player);
            return { ...move, ...result, score: getAccuracyScore(result.classification) };
          } catch (e) {
            console.error(e);
            return move;
          }
        });

      const results = await Promise.all(promises);
      results.forEach((res, idx) => {
        analyzedMoves[i + idx] = res;
      });
      
      setMoves([...analyzedMoves]);
      setProgress(Math.min(100, Math.round(((i + batchSize) / analyzedMoves.length) * 100)));
    }

    // Generate summary
    const wMoves = analyzedMoves.filter((_, i) => i % 2 === 0);
    const bMoves = analyzedMoves.filter((_, i) => i % 2 !== 0);
    const wAcc = wMoves.reduce((acc, m) => acc + (m.score || 50), 0) / (wMoves.length || 1);
    const bAcc = bMoves.reduce((acc, m) => acc + (m.score || 50), 0) / (bMoves.length || 1);
    
    try {
      const gSummary = await getGameSummary(wAcc, bAcc, 0, 0);
      setSummary(gSummary);
    } catch (e) {
      console.error(e);
      setSummary('Local review complete. AI coaching could not be reached, so the move-by-move local review is shown.');
    }

    setIsAnalyzing(false);
  };

  return {
    moves,
    loadPGN,
    runAnalysis,
    isAnalyzing,
    progress,
    summary,
    whiteAccuracy,
    blackAccuracy,
    setMoves
  };
};
