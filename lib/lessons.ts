export interface LessonStep {
  title: string;
  hint: string;
  fen: string;
  correctMove?: string; // SAN
  description: string;
}

export interface LessonCategory {
  id: string;
  title: string;
  icon: string;
  steps: LessonStep[];
}

export const LESSONS: LessonCategory[] = [
  {
    id: 'piece_movement',
    title: '🐾 Piece Movement',
    icon: 'paw',
    steps: [
      {
        title: 'The Mighty King',
        hint: 'The King moves one square in any direction.',
        fen: '8/8/8/8/4K3/8/8/8 w - - 0 1',
        correctMove: 'Kd5',
        description: 'Move the King to d5.'
      },
      {
        title: 'The Sliding Rook',
        hint: 'Rooks move any distance horizontally or vertically.',
        fen: '8/8/8/8/4R3/8/8/8 w - - 0 1',
        correctMove: 'Re7',
        description: 'Move the Rook to e7.'
      }
      // More steps can be added here
    ]
  },
  {
    id: 'tactics',
    title: '⚔️ Tactics',
    icon: 'sword',
    steps: [
      {
        title: 'The Fork',
        hint: 'Attack two pieces at once with a single knight!',
        fen: 'r3k2r/pppq1ppp/2np1n2/1B1p4/3P4/2N2N2/PPPQ1PPP/R3K2R w KQkq - 0 1',
        correctMove: 'Ne5',
        description: 'Find a fork!'
      }
    ]
  },
  {
    id: 'openings',
    title: '📖 Openings',
    icon: 'book-open-variant',
    steps: [
      {
        title: 'The Italian Game',
        hint: 'Control the center and develop your bishop.',
        fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
        correctMove: 'Nf6',
        description: 'Common follow up for black.'
      }
    ]
  }
];
