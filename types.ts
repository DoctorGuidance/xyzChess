
export enum PieceType {
  PAWN = 'pawn',
  ROOK = 'rook',
  KNIGHT = 'knight',
  BISHOP = 'bishop',
  QUEEN = 'queen',
  KING = 'king',
}

export type Player = 'white' | 'black';

export interface Piece {
  type: PieceType;
  player: Player;
}

export interface Position {
  level: number;
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
}

export type SquareState = Piece | null;

export type BoardLevel = SquareState[][];

export type BoardState = BoardLevel[]; // 3 levels of 8x8 boards

export type GameStatus = 'ongoing' | 'White Wins!' | 'Black Wins!' | 'Draw';

export interface GameState {
  board: BoardState;
  currentPlayer: Player;
  status: GameStatus;
  message: string;
  capturedPieces: {
    white: Piece[];
    black: Piece[];
  };
  enPassantTarget: Position | null; // Square behind a pawn that moved two steps
}
