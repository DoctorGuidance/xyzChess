import React from 'react';

interface InstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PieceRule: React.FC<{ piece: string; name: string; children: React.ReactNode }> = ({ piece, name, children }) => (
  <div className="mb-4">
    <h4 className="text-xl font-bold text-cyan-400 flex items-center gap-2">
      <span className="text-3xl">{piece}</span> {name}
    </h4>
    <p className="text-gray-300 ml-10">{children}</p>
  </div>
);

const InstructionsModal: React.FC<InstructionsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-gray-800 rounded-lg shadow-2xl p-6 md:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-cyan-500/50"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
      >
        <h2 className="text-3xl font-bold text-center mb-6 text-cyan-400 tracking-wider">How to Play XYZ Chess</h2>
        
        <div className="mb-4">
          <h3 className="text-2xl font-semibold mb-2 text-gray-100">Objective</h3>
          <p className="text-gray-300">The goal is the same as classic chess: <span className="font-bold text-white">checkmate</span> your opponent's King. The game is played across three 8x8 boards, adding a vertical dimension to your strategy.</p>
        </div>

        <div className="border-t border-gray-600 my-6"></div>

        <h3 className="text-2xl font-semibold mb-4 text-gray-100">Piece Movements</h3>
        
        <PieceRule piece="♚" name="King">
          Moves one square in any direction, including horizontally, diagonally, and vertically between levels.
        </PieceRule>

        <PieceRule piece="♛" name="Queen">
          Combines the moves of the Rook and Bishop. It can move any number of unobstructed squares in any straight or diagonal line, across all three dimensions.
        </PieceRule>

        <PieceRule piece="♜" name="Rook">
          Moves any number of unobstructed squares horizontally (along rows or columns on one level) or vertically (straight up or down between levels).
        </PieceRule>

        <PieceRule piece="♝" name="Bishop">
          Moves any number of unobstructed squares diagonally. This can be on a single 2D board or across levels (e.g., up one level and two squares diagonally).
        </PieceRule>

        <PieceRule piece="♞" name="Knight">
          Moves in an "L" shape in 3D. This means two squares along one axis (level, row, or column) and then one square on a perpendicular axis. It can jump over other pieces.
        </PieceRule>

        <PieceRule piece="♟︎" name="Pawn">
          Moves are more complex:
          <ul className="list-disc list-inside mt-2 text-gray-400">
            <li><span className="font-semibold text-gray-300">Forward:</span> Can move one square forward on its current level. On its first move, it can move two squares forward (if on the middle board).</li>
            <li><span className="font-semibold text-gray-300">Vertical Move:</span> Can move one square forward <span className="italic">and</span> one level up or down.</li>
            <li><span className="font-semibold text-gray-300">Capture:</span> Can capture an opponent's piece one square diagonally forward on the same level, OR one square diagonally forward <span className="italic">and</span> one level up or down.</li>
          </ul>
        </PieceRule>

        <div className="text-center mt-8">
          <button
            onClick={onClose}
            className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-6 rounded-lg shadow-md transition-all duration-200 text-lg"
          >
            Let's Play!
          </button>
        </div>
      </div>
    </div>
  );
};

export default InstructionsModal;