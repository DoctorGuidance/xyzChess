import React from 'react';
import { Piece, PieceType } from '../types';

interface PieceProps {
  piece: Piece;
  isSelected?: boolean;
  isLanding?: boolean;
}

const pieceMap: { [key in PieceType]: { white: string; black: string } } = {
  [PieceType.PAWN]: { white: '♙', black: '♟︎' },
  [PieceType.ROOK]: { white: '♖', black: '♜' },
  [PieceType.KNIGHT]: { white: '♘', black: '♞' },
  [PieceType.BISHOP]: { white: '♗', black: '♝' },
  [PieceType.QUEEN]: { white: '♕', black: '♛' },
  [PieceType.KING]: { white: '♔', black: '♚' },
};

const PieceComponent: React.FC<PieceProps> = ({ piece, isSelected, isLanding }) => {
  const pieceChar = pieceMap[piece.type][piece.player];

  const pieceStyle: React.CSSProperties = {
    transform: 'translateZ(15px)', // Pop piece off the board
    color: piece.player === 'white' ? '#E5E7EB' : '#212121',
    textShadow: piece.player === 'white'
      // drop-shadow, top-left highlight, bottom-right shade
      ? '0px 8px 10px rgba(0,0,0,0.4), -1px -1px 1px rgba(255,255,255,0.7), 1px 1px 1px rgba(0,0,0,0.3)'
      // drop-shadow, subtle top-left highlight, bottom-right shade
      : '0px 8px 10px rgba(0,0,0,0.5), -1px -1px 1px rgba(255,255,255,0.15), 1px 1px 1px rgba(0,0,0,0.5)',
  };

  const selectedStyle: React.CSSProperties = {
    filter: 'drop-shadow(0 12px 10px rgba(34,211,238,0.5))',
  };

  return (
    <div className={`w-full h-full flex items-center justify-center ${isLanding ? 'animate-land' : ''}`}>
      <div 
        className={`transition-all duration-300 ease-out ${isSelected ? '-translate-y-2 md:-translate-y-3' : ''}`} 
        style={{
          ...(isSelected ? selectedStyle : {}),
          transformStyle: 'preserve-3d'
        }}
      >
        <span
          className={`text-4xl md:text-6xl select-none`}
          style={pieceStyle}
        >
          {pieceChar}
        </span>
      </div>
    </div>
  );
};

export default PieceComponent;