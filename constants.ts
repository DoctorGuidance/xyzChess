
import { Piece, PieceType, BoardLevel, SquareState } from './types';

const createPiece = (player: 'white' | 'black', type: PieceType): Piece => ({ player, type });

const EMPTY_LEVEL: BoardLevel = Array(8).fill(null).map(() => Array(8).fill(null));

const MIDDLE_LEVEL_SETUP: BoardLevel = [
  ['black_rook', 'black_knight', 'black_bishop', 'black_queen', 'black_king', 'black_bishop', 'black_knight', 'black_rook'],
  ['black_pawn', 'black_pawn', 'black_pawn', 'black_pawn', 'black_pawn', 'black_pawn', 'black_pawn', 'black_pawn'],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ['white_pawn', 'white_pawn', 'white_pawn', 'white_pawn', 'white_pawn', 'white_pawn', 'white_pawn', 'white_pawn'],
  ['white_rook', 'white_knight', 'white_bishop', 'white_queen', 'white_king', 'white_bishop', 'white_knight', 'white_rook'],
].map(row => row.map(p => {
  if (typeof p === 'string') {
    const [player, type] = p.split('_');
    return createPiece(player as 'white' | 'black', type as PieceType);
  }
  return null;
})) as SquareState[][];

export const INITIAL_BOARD_STATE = [
  JSON.parse(JSON.stringify(EMPTY_LEVEL)), // Level 0 (bottom)
  MIDDLE_LEVEL_SETUP,                      // Level 1 (middle)
  JSON.parse(JSON.stringify(EMPTY_LEVEL)), // Level 2 (top)
];
