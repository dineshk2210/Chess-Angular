const { Chess } = require('chess.js');

const applyMove = (fen, from, to) => {
  const chess = new Chess(fen);

  const move = chess.move({
    from,
    to,
    promotion: 'q'
  });

  if (!move) {
    return null;
  }

  return {
    move,
    fen: chess.fen(),
    winnerColorPiece: chess.turn() === 'w'
      ? 'white'
      : 'black',
    isCheckmate: chess.isCheckmate(),
    isDraw: chess.isDraw(),
    isStalemate: chess.isStalemate()
  };
};

module.exports = {
  applyMove
};