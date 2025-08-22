import { GameState, Position, Piece, Move, Player, PieceType, BoardState, SquareState } from '../types';
import { INITIAL_BOARD_STATE } from '../constants';

export const createInitialState = (): GameState => ({
  board: JSON.parse(JSON.stringify(INITIAL_BOARD_STATE)),
  currentPlayer: 'white',
  status: 'ongoing',
  message: "White's turn to start.",
  capturedPieces: { white: [], black: [] },
  enPassantTarget: null,
});

const isValidPos = (pos: Position): boolean => 
  pos.level >= 0 && pos.level < 3 && pos.row >= 0 && pos.row < 8 && pos.col >= 0 && pos.col < 8;

function getPieceAt(board: BoardState, pos: Position): SquareState {
    if (!isValidPos(pos)) return null;
    return board[pos.level][pos.row][pos.col];
}

const getKingPosition = (board: BoardState, player: Player): Position | null => {
    for (let l = 0; l < 3; l++) {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = board[l][r][c];
                if (piece && piece.type === PieceType.KING && piece.player === player) {
                    return { level: l, row: r, col: c };
                }
            }
        }
    }
    return null;
};

export const isCheck = (gameState: GameState, player: Player): boolean => {
    const kingPos = getKingPosition(gameState.board, player);
    if (!kingPos) return false; 
    const opponent = player === 'white' ? 'black' : 'white';
    
    for (let l = 0; l < 3; l++) {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const pos: Position = { level: l, row: r, col: c };
                const piece = getPieceAt(gameState.board, pos);
                if (piece && piece.player === opponent) {
                    const moves = getPieceMoves(gameState, piece, pos, true);
                    if (moves.some(move => move.to.level === kingPos.level && move.to.row === kingPos.row && move.to.col === kingPos.col)) {
                        return true;
                    }
                }
            }
        }
    }
    return false;
};

export const makeMove = (gameState: GameState, move: Move): GameState => {
    const newBoard = JSON.parse(JSON.stringify(gameState.board));
    const piece = getPieceAt(newBoard, move.from);
    let capturedPiece = getPieceAt(newBoard, move.to);
    
    const newCapturedPieces = { 
        white: [...gameState.capturedPieces.white], 
        black: [...gameState.capturedPieces.black] 
    };
    let enPassantTarget: Position | null = null;

    // Handle en passant capture
    if (piece?.type === PieceType.PAWN && move.to.level === gameState.enPassantTarget?.level && move.to.row === gameState.enPassantTarget?.row && move.to.col === gameState.enPassantTarget?.col && !capturedPiece) {
        const dir = piece.player === 'white' ? -1 : 1;
        const capturedPawnPos = { ...move.to, row: move.to.row - dir };
        capturedPiece = getPieceAt(newBoard, capturedPawnPos);
        newBoard[capturedPawnPos.level][capturedPawnPos.row][capturedPawnPos.col] = null;
    }

    newBoard[move.to.level][move.to.row][move.to.col] = piece;
    newBoard[move.from.level][move.from.row][move.from.col] = null;

    if (capturedPiece) {
        if (capturedPiece.player === 'white') newCapturedPieces.white.push(capturedPiece);
        else newCapturedPieces.black.push(capturedPiece);
    }
    
    // Set new en passant target if a pawn moves two squares from its starting rank on the middle level
    if (piece?.type === PieceType.PAWN && Math.abs(move.from.row - move.to.row) === 2 && move.from.level === 1) {
       const dir = piece.player === 'white' ? 1 : -1;
       enPassantTarget = { ...move.from, row: move.from.row - dir };
    }
    
    // Simple pawn promotion to Queen
    if (piece?.type === PieceType.PAWN) {
      if ((piece.player === 'white' && move.to.row === 0) || (piece.player === 'black' && move.to.row === 7)) {
        newBoard[move.to.level][move.to.row][move.to.col] = { ...piece, type: PieceType.QUEEN };
      }
    }

    return {
        ...gameState,
        board: newBoard,
        currentPlayer: gameState.currentPlayer === 'white' ? 'black' : 'white',
        capturedPieces: newCapturedPieces,
        enPassantTarget: enPassantTarget,
    };
};

export const getValidMoves = (gameState: GameState, pos: Position): Move[] => {
    const piece = getPieceAt(gameState.board, pos);
    if (!piece || piece.player !== gameState.currentPlayer) return [];
    
    const moves = getPieceMoves(gameState, piece, pos);
    
    // Filter out moves that would leave the king in check
    return moves.filter(move => {
        const tempState = makeMove(gameState, move);
        return !isCheck(tempState, gameState.currentPlayer);
    });
};

export const isCheckmate = (gameState: GameState, player: Player): boolean => {
    if (!isCheck(gameState, player)) return false;

    for (let l = 0; l < 3; l++) {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const pos = {level: l, row: r, col: c};
                const piece = getPieceAt(gameState.board, pos);
                if (piece && piece.player === player) {
                    const moves = getValidMoves({ ...gameState, currentPlayer: player }, pos);
                    if (moves.length > 0) {
                        return false;
                    }
                }
            }
        }
    }
    return true;
};

export const isStalemate = (gameState: GameState, player: Player): boolean => {
    if (isCheck(gameState, player)) return false;

     for (let l = 0; l < 3; l++) {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const pos = {level: l, row: r, col: c};
                const piece = getPieceAt(gameState.board, pos);
                if (piece && piece.player === player) {
                    const moves = getValidMoves({ ...gameState, currentPlayer: player }, pos);
                    if (moves.length > 0) {
                        return false;
                    }
                }
            }
        }
    }
    return true;
};


const getPieceMoves = (gameState: GameState, piece: Piece, pos: Position, forAttackCheck: boolean = false): Move[] => {
    const board = gameState.board;
    switch (piece.type) {
        case PieceType.PAWN: return getPawnMoves(gameState, piece, pos, forAttackCheck);
        case PieceType.ROOK: return getRookMoves(board, piece, pos);
        case PieceType.KNIGHT: return getKnightMoves(board, piece, pos);
        case PieceType.BISHOP: return getBishopMoves(board, piece, pos);
        case PieceType.QUEEN: return [...getRookMoves(board, piece, pos), ...getBishopMoves(board, piece, pos)];
        case PieceType.KING: return getKingMoves(board, piece, pos);
        default: return [];
    }
};

const getPawnMoves = (gameState: GameState, piece: Piece, pos: Position, forAttackCheck: boolean = false): Move[] => {
    const { board, enPassantTarget } = gameState;
    const moves: Move[] = [];
    const dir = piece.player === 'white' ? -1 : 1;
    const startRow = piece.player === 'white' ? 6 : 1;

    // --- MOVEMENT LOGIC (not attacks) ---
    if (!forAttackCheck) {
        // Standard one step forward
        const nextPos: Position = { ...pos, row: pos.row + dir };
        if (isValidPos(nextPos) && !getPieceAt(board, nextPos)) {
            moves.push({ from: pos, to: nextPos });
            // Two steps from start, only if one step is also clear
            if (pos.row === startRow && pos.level === 1) {
                const twoStepPos = { ...pos, row: pos.row + 2 * dir };
                if (isValidPos(twoStepPos) && !getPieceAt(board, twoStepPos)) {
                    moves.push({ from: pos, to: twoStepPos });
                }
            }
        }

        // En Passant
        if (enPassantTarget) {
          if (enPassantTarget.level === pos.level && enPassantTarget.row === pos.row + dir && Math.abs(enPassantTarget.col - pos.col) === 1) {
            const capturedPawnPos = { ...pos, col: enPassantTarget.col };
            const capturedPawn = getPieceAt(board, capturedPawnPos);
            if (capturedPawn && capturedPawn.type === PieceType.PAWN && capturedPawn.player !== piece.player) {
              moves.push({ from: pos, to: enPassantTarget });
            }
          }
        }
        
        // Vertical forward move
        for (const dLevel of [-1, 1]) {
            const verticalMovePos = { ...pos, level: pos.level + dLevel, row: pos.row + dir };
            if (isValidPos(verticalMovePos) && !getPieceAt(board, verticalMovePos)) {
                moves.push({ from: pos, to: verticalMovePos });
            }
        }
    }

    // --- ATTACK/CAPTURE LOGIC ---
    // Diagonal capture (same level)
    for (const dCol of [-1, 1]) {
        const capturePos = { ...pos, row: pos.row + dir, col: pos.col + dCol };
        if (isValidPos(capturePos)) {
            if (forAttackCheck) {
                moves.push({ from: pos, to: capturePos });
            } else {
                const target = getPieceAt(board, capturePos);
                if (target && target.player !== piece.player) {
                    moves.push({ from: pos, to: capturePos });
                }
            }
        }
    }

    // Vertical capture (diagonal in 3D)
    for (const dLevel of [-1, 1]) {
        for (const dCol of [-1, 1]) {
            const verticalCapturePos = { ...pos, level: pos.level + dLevel, row: pos.row + dir, col: pos.col + dCol };
            if (isValidPos(verticalCapturePos)) {
                if (forAttackCheck) {
                    moves.push({ from: pos, to: verticalCapturePos });
                } else {
                    const target = getPieceAt(board, verticalCapturePos);
                    if (target && target.player !== piece.player) {
                        moves.push({ from: pos, to: verticalCapturePos });
                    }
                }
            }
        }
    }

    return moves;
};

const getSlidingMoves = (board: BoardState, piece: Piece, pos: Position, directions: number[][]): Move[] => {
    const moves: Move[] = [];
    for (const [dl, dr, dc] of directions) {
        let currentPos = { ...pos };
        while (true) {
            currentPos = { level: currentPos.level + dl, row: currentPos.row + dr, col: currentPos.col + dc };
            if (!isValidPos(currentPos)) break;
            const target = getPieceAt(board, currentPos);
            if (target) {
                if (target.player !== piece.player) {
                    moves.push({ from: pos, to: currentPos });
                }
                break;
            }
            moves.push({ from: pos, to: currentPos });
        }
    }
    return moves;
};

const getRookMoves = (board: BoardState, piece: Piece, pos: Position): Move[] => {
    const directions = [
        [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], // 2D moves
        [1, 0, 0], [-1, 0, 0] // 3D moves (vertical)
    ];
    return getSlidingMoves(board, piece, pos, directions);
};

const getBishopMoves = (board: BoardState, piece: Piece, pos: Position): Move[] => {
    const directions = [
        // 2D diagonals
        [0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1],
        // 3D diagonals
        [1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0], // level and row
        [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1], // level and col
        [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1],
        [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]
    ];
    return getSlidingMoves(board, piece, pos, directions);
};

const getKnightMoves = (board: BoardState, piece: Piece, pos: Position): Move[] => {
    const moves: Move[] = [];
    const moveOffsets = [
        // Moves on the same level (dl=0)
        [0, 1, 2], [0, 1, -2], [0, -1, 2], [0, -1, -2],
        [0, 2, 1], [0, 2, -1], [0, -2, 1], [0, -2, -1],
        // Moves changing level by 1
        [1, 2, 0], [1, -2, 0], [-1, 2, 0], [-1, -2, 0],
        [1, 0, 2], [1, 0, -2], [-1, 0, 2], [-1, 0, -2],
        // Moves changing level by 2
        [2, 1, 0], [2, -1, 0], [-2, 1, 0], [-2, -1, 0],
        [2, 0, 1], [2, 0, -1], [-2, 0, 1], [-2, 0, -1],
        // Adding missing permutations for completeness
        [1, 1, 2], [1, 1, -2], [1, -1, 2], [1, -1, -2],
        [-1, 1, 2], [-1, 1, -2], [-1, -1, 2], [-1, -1, -2],
    ];

    const uniqueOffsets: number[][] = [];
    const seen = new Set<string>();

    for(const offset of moveOffsets) {
        // A knight move is 2 squares on one axis and 1 on another.
        const abs = offset.map(Math.abs).sort((a,b) => a - b);
        if(!(abs[0] === 0 && abs[1] === 1 && abs[2] === 2)) continue;

        const key = offset.join(',');
        if (!seen.has(key)) {
            uniqueOffsets.push(offset);
            seen.add(key);
        }
    }


    for (const [dl, dr, dc] of uniqueOffsets) {
        const nextPos = { level: pos.level + dl, row: pos.row + dr, col: pos.col + dc };
        if (isValidPos(nextPos)) {
            const target = getPieceAt(board, nextPos);
            if (!target || target.player !== piece.player) {
                moves.push({ from: pos, to: nextPos });
            }
        }
    }
    return moves;
};


const getKingMoves = (board: BoardState, piece: Piece, pos: Position): Move[] => {
    const moves: Move[] = [];
    for (let dl = -1; dl <= 1; dl++) {
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dl === 0 && dr === 0 && dc === 0) continue;
                const nextPos = { level: pos.level + dl, row: pos.row + dr, col: pos.col + dc };
                if (isValidPos(nextPos)) {
                    const target = getPieceAt(board, nextPos);
                    // King cannot move to a square occupied by its own piece
                    if (!target || target.player !== piece.player) {
                        moves.push({ from: pos, to: nextPos });
                    }
                }
            }
        }
    }
    return moves;
};