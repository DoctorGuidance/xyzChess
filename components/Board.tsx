import React from 'react';
import { BoardLevel, Position, Move } from '../types';
import Square from './Square';

interface BoardProps {
  level: number;
  boardState: BoardLevel;
  selectedPosition: Position | null;
  validMoves: Move[];
  onSquareClick: (pos: Position) => void;
  lastMove: Move | null;
}

const Board: React.FC<BoardProps> = ({ level, boardState, selectedPosition, validMoves, onSquareClick, lastMove }) => {
  return (
    <div 
      className="grid grid-cols-8 w-full h-full border-2 border-gray-600/50" // Changed to w-full h-full to fill parent
      style={{
        transformStyle: 'preserve-3d',
        transition: 'transform 0.5s',
        boxShadow: '0px 25px 50px -10px rgba(0,0,0,0.8)',
      }}
    >
      {boardState.map((row, rowIndex) =>
        row.map((piece, colIndex) => {
          const pos = { level, row: rowIndex, col: colIndex };
          const isSelected = selectedPosition?.level === level && selectedPosition.row === rowIndex && selectedPosition.col === colIndex;
          const isValidMove = validMoves.some(move => move.to.level === level && move.to.row === rowIndex && move.to.col === colIndex);
          
          return (
            <Square
              key={`${level}-${rowIndex}-${colIndex}`}
              position={pos}
              piece={piece}
              isDark={(rowIndex + colIndex) % 2 !== 0}
              isSelected={isSelected}
              isValidMove={isValidMove}
              onClick={() => onSquareClick(pos)}
              lastMove={lastMove}
            />
          );
        })
      )}
    </div>
  );
};

export default Board;