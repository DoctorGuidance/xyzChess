import React from 'react';
import { GameState, Piece, Player } from '../types';
import PieceComponent from './Piece';

interface GameControlsProps {
  gameState: GameState;
  onNewGame: () => void;
  onShowInstructions: () => void;
  onUndo: () => void;
  historyLength: number;
}

const CapturedPieces: React.FC<{ pieces: Piece[], player: Player }> = ({ pieces, player }) => (
  <div>
    <h4 className="font-semibold text-gray-400 text-sm mb-1">{player.charAt(0).toUpperCase() + player.slice(1)} Captured:</h4>
    <div className="flex flex-wrap gap-1 min-h-12 bg-gray-700/50 rounded p-1">
      {pieces.length > 0 ? pieces.map((p, i) => (
        <div key={i} className="text-xl opacity-70">
            <PieceComponent piece={p}/>
        </div>
      )) : <span className="text-xs text-gray-500 italic p-2">None</span>}
    </div>
  </div>
);

const GameControls: React.FC<GameControlsProps> = ({ gameState, onNewGame, onShowInstructions, onUndo, historyLength }) => {
    const statusColor = gameState.status.includes('Wins') ? 'text-green-400' : gameState.status.includes('Draw') ? 'text-yellow-400' : 'text-cyan-400';
    
    return (
    <div className="flex flex-col gap-4 text-center">
      <div>
        <h2 className="text-xl font-bold tracking-wide">GAME STATUS</h2>
        <p className={`text-lg font-semibold ${statusColor} min-h-[28px]`}>{gameState.message}</p>
      </div>

      <div className="flex flex-col items-center justify-center gap-2">
         <div className="grid grid-cols-2 gap-2 w-full">
            <button
              onClick={onUndo}
              disabled={historyLength === 0}
              className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-all duration-200 disabled:bg-gray-700 disabled:cursor-not-allowed"
            >
              Undo Move
            </button>
            <button
                onClick={onShowInstructions}
                className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg shadow-md transition-all duration-200"
            >
              How to Play
            </button>
         </div>
      </div>

      <div className="my-2 border-t border-gray-700"></div>

      <div className="flex flex-col gap-2">
        <h3 className="font-bold text-gray-300">GAME ACTIONS</h3>
        <button onClick={onNewGame} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg">
          New Game
        </button>
      </div>

      <div className="my-2 border-t border-gray-700"></div>
      <CapturedPieces pieces={gameState.capturedPieces.black} player="white" />
      <CapturedPieces pieces={gameState.capturedPieces.white} player="black" />
    </div>
  );
};

export default GameControls;