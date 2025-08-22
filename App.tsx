import React, { useState, useEffect, useCallback } from 'react';
import { GameState, Position, Move, Player } from './types';
import { createInitialState, getValidMoves, makeMove, isCheck, isCheckmate, isStalemate } from './game/engine';
import Board from './components/Board';
import GameControls from './components/GameControls';
import ViewControls from './components/ViewControls';
import InstructionsModal from './components/InstructionsModal';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(createInitialState());
  const [history, setHistory] = useState<GameState[]>([]);
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);
  const [validMoves, setValidMoves] = useState<Move[]>([]);
  const [showInstructions, setShowInstructions] = useState(false);
  const [lastMove, setLastMove] = useState<Move | null>(null);
  
  const [viewSettings, setViewSettings] = useState({
    angle: 65,
    zoom: 1,
    spacing: 350,
  });

  useEffect(() => {
    const hasSeenInstructions = localStorage.getItem('hasSeenXYZChessInstructions');
    if (!hasSeenInstructions) {
      setShowInstructions(true);
    }
  }, []);
  
  const handleViewChange = (setting: keyof typeof viewSettings, value: number) => {
    setViewSettings(prev => ({ ...prev, [setting]: value }));
  };

  const handleCloseInstructions = () => {
    setShowInstructions(false);
    localStorage.setItem('hasSeenXYZChessInstructions', 'true');
  };

  const handleShowInstructions = () => {
    setShowInstructions(true);
  };

  const resetGame = useCallback(() => {
    setGameState(createInitialState());
    setSelectedPosition(null);
    setValidMoves([]);
    setLastMove(null);
    setHistory([]);
  }, []);

  const handleUndo = () => {
    if (history.length === 0) return;

    const newHistory = [...history];
    const lastState = newHistory.pop();
    
    if (lastState) {
        setGameState(lastState);
        setHistory(newHistory);
        setSelectedPosition(null);
        setValidMoves([]);
        setLastMove(null);
    }
  };


  const handleSquareClick = (pos: Position) => {
    if (gameState.status !== 'ongoing') return;

    const piece = gameState.board[pos.level][pos.row][pos.col];

    if (selectedPosition) {
      const isValid = validMoves.some(move => move.to.level === pos.level && move.to.row === pos.row && move.to.col === pos.col);
      if (isValid) {
        const move: Move = { from: selectedPosition, to: pos };
        
        setHistory(prev => [...prev, gameState]);
        const newGameState = makeMove(gameState, move);
        
        const opponent: Player = newGameState.currentPlayer;
        const inCheck = isCheck(newGameState, opponent);
        const inCheckmate = isCheckmate(newGameState, opponent);
        const inStalemate = isStalemate(newGameState, opponent);
        
        if (inCheckmate) {
          newGameState.status = opponent === 'white' ? 'Black Wins!' : 'White Wins!';
          newGameState.message = `Checkmate! ${newGameState.status}`;
        } else if (inStalemate) {
          newGameState.status = 'Draw';
          newGameState.message = 'Stalemate! The game is a draw.';
        } else if (inCheck) {
          newGameState.message = `${opponent.charAt(0).toUpperCase() + opponent.slice(1)} is in check!`;
        } else {
          newGameState.message = `${newGameState.currentPlayer.charAt(0).toUpperCase() + newGameState.currentPlayer.slice(1)}'s turn.`;
        }

        setGameState(newGameState);
        setSelectedPosition(null);
        setValidMoves([]);
        setLastMove(move);
      } else {
        setSelectedPosition(null);
        setValidMoves([]);
      }
    } else if (piece && piece.player === gameState.currentPlayer) {
      setSelectedPosition(pos);
      const moves = getValidMoves(gameState, pos);
      setValidMoves(moves);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center justify-center p-4 font-sans overflow-hidden">
      <InstructionsModal isOpen={showInstructions} onClose={handleCloseInstructions} />
      <header className="text-center mb-6 z-10">
        <h1 className="text-4xl md:text-5xl font-bold tracking-wider text-cyan-400">XYZ CHESS</h1>
        <p className="text-gray-400">A New Dimension of Strategy</p>
      </header>
      
      <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8 w-full max-w-7xl">
        <div 
          className="w-full lg:w-auto flex-grow flex items-center justify-center h-[1000px]"
          style={{ perspective: '2000px' }}
        >
          <main 
            className="relative w-full max-w-[600px] sm:max-w-[700px] lg:max-w-[800px] aspect-square" // Adjusted size to be larger and responsive
            style={{
              transformStyle: 'preserve-3d',
              transform: `scale(${viewSettings.zoom}) rotateX(${viewSettings.angle}deg)`,
              transition: 'transform 0.1s ease-out'
            }}
          >
            {[...Array(3)].map((_, i) => {
              const level = 2 - i; // Render from top to bottom (Level 2, 1, 0)
              const animationDelayClass = i === 0 ? '' : i === 1 ? 'animation-delay-100' : 'animation-delay-200';
              return (
                <div 
                  key={level} 
                  className={`absolute w-full h-full top-0 left-0`} // Removed animate-board-in from here
                  style={{
                    transform: `translateZ(${(1 - level) * viewSettings.spacing}px)`,
                    transition: 'transform 0.1s ease-out'
                  }}
                >
                  <div // New inner div to apply animation and vertical offset
                    className={`w-full h-full animate-board-in ${animationDelayClass}`}
                  >
                    <p className="absolute -left-16 top-1/2 -translate-y-1/2 text-gray-500 font-semibold text-lg transform -rotate-90 origin-center tracking-widest">
                      LEVEL {level + 1}
                    </p>
                    <Board
                      level={level}
                      boardState={gameState.board[level]}
                      selectedPosition={selectedPosition}
                      validMoves={validMoves}
                      onSquareClick={handleSquareClick}
                      lastMove={lastMove}
                    />
                  </div>
                </div>
              );
            })}
          </main>
        </div>
        
        <aside className="w-full lg:w-80 bg-gray-800 p-6 rounded-lg shadow-2xl flex flex-col gap-4 z-10">
           <GameControls 
              gameState={gameState}
              onNewGame={resetGame}
              onShowInstructions={handleShowInstructions}
              onUndo={handleUndo}
              historyLength={history.length}
           />
           <ViewControls settings={viewSettings} onViewChange={handleViewChange} />
        </aside>
      </div>
       <footer className="mt-8 text-center text-gray-500 text-sm z-10">
        <p>Built by a world-class senior frontend React engineer.</p>
      </footer>
    </div>
  );
};

export default App;