import React from 'react';
import { SquareState, Position, Piece, Move } from '../types';
import PieceComponent from './Piece';

interface SquareProps {
  position: Position;
  piece: SquareState;
  isDark: boolean;
  isSelected: boolean;
  isValidMove: boolean;
  onClick: () => void;
  lastMove: Move | null;
}

const Square: React.FC<SquareProps> = ({ position, piece, isDark, isSelected, isValidMove, onClick, lastMove }) => {
  const bgColor = isDark ? 'bg-slate-700' : 'bg-slate-500';
  const hoverBgColor = isDark ? 'hover:bg-slate-600' : 'hover:bg-slate-400';

  const isLanding = lastMove?.to.level === position.level && lastMove.to.row === position.row && lastMove.to.col === position.col;

  let overlay = null;
  if (isSelected) {
    overlay = <div className="absolute inset-0 border-4 border-yellow-400/80 rounded-sm" />;
  } else if (isValidMove) {
    overlay = (
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-full h-full bg-[radial-gradient(ellipse_at_center,rgba(34,197,94,0.6)_0%,rgba(34,197,94,0)_60%)] animate-pulse" />
      </div>
    );
  }
  
  return (
    <div
      className={`relative flex items-center justify-center cursor-pointer ${bgColor} ${hoverBgColor} transition-colors duration-200`}
      onClick={onClick}
    >
      {overlay}
      {piece && <PieceComponent piece={piece} isSelected={isSelected} isLanding={isLanding} />}
    </div>
  );
};

export default Square;