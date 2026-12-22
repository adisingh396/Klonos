type legalMoves = {
  piece: string;
  hasMoved: boolean | {
    white_king: boolean;
    white_rook_kingside: boolean;
    white_rook_queenside: boolean;
    black_king: boolean;
    black_rook_kingside: boolean;
    black_rook_queenside: boolean;
  };
  capture: boolean;
  position?: { row: number; col: number };
  lastMove?: { from: { row: number; col: number }; to: { row: number; col: number }; piece: string };
  boardState?: string[][];
};

export function getLegalMoves({
  piece,
  hasMoved,
  capture,
  position,
  lastMove,
  boardState,
}: legalMoves) {
  const isWhite = piece.includes("white");
  const basePiece = piece.split("/").pop();
  const currPiece = basePiece?.split(".")[0];
  const direction = isWhite ? -1 : 1;

  if (!position || !boardState) return { row: [], col: [] };

  // 🧱 Pawn
  if (currPiece === "white_pawn" || currPiece === "black_pawn") {
    const legal: {
      row: number[];
      col: number[];
      enPassantTarget?: { row: number; col: number };
    } = {
      row: [],
      col: [],
    };

    if (capture) {
      legal.row.push(direction);
      legal.col.push(-1);
      legal.row.push(direction);
      legal.col.push(1);

      if (
        lastMove &&
        lastMove.piece.includes("pawn") &&
        Math.abs(lastMove.from.row - lastMove.to.row) === 2 &&
        position.row === lastMove.to.row &&
        Math.abs(position.col - lastMove.to.col) === 1
      ) {
        const enPassantTarget = {
          row: lastMove.to.row + direction,
          col: lastMove.to.col,
        };
        legal.enPassantTarget = enPassantTarget;
      }
    } else if (boardState[position.row + direction]?.[position.col] === "") {
      legal.row.push(direction);
      legal.col.push(0);
      const startingRow = isWhite ? 6 : 1;
      if (
        hasMoved === false &&
        position.row === startingRow &&
        boardState[position.row + 2 * direction][position.col] === ""
      ) {
        legal.row.unshift(direction * 2);
        legal.col.unshift(0);
      }
    }

    return legal;
  }

  // 🔷 Bishop
  if (currPiece?.includes("bishop")) {
    const legalMoves: { row: number; col: number }[] = [];
    const directions = [
      { dr: 1, dc: 1 },
      { dr: 1, dc: -1 },
      { dr: -1, dc: 1 },
      { dr: -1, dc: -1 },
    ];

    for (const { dr, dc } of directions) {
      let r = position.row + dr;
      let c = position.col + dc;
      while (r >= 0 && r < boardState.length && c >= 0 && c < boardState.length) {
        const targetPiece = boardState[r][c];
        if (targetPiece === "") {
          legalMoves.push({ row: r, col: c });
        } else {
          const isEnemy = isWhite ? targetPiece.includes("black") : targetPiece.includes("white");
          if (isEnemy) legalMoves.push({ row: r, col: c });
          break;
        }
        r += dr;
        c += dc;
      }
    }

    return {
      row: legalMoves.map(m => m.row - position.row),
      col: legalMoves.map(m => m.col - position.col),
    };
  }

  // 🧱 Rook
  if (currPiece?.includes("rook")) {
    const legalMoves: { row: number; col: number }[] = [];
    const directions = [
      { dr: 1, dc: 0 },
      { dr: -1, dc: 0 },
      { dr: 0, dc: 1 },
      { dr: 0, dc: -1 },
    ];

    for (const { dr, dc } of directions) {
      let r = position.row + dr;
      let c = position.col + dc;
      while (r >= 0 && r < boardState.length && c >= 0 && c < boardState.length) {
        const targetPiece = boardState[r][c];
        if (targetPiece === "") {
          legalMoves.push({ row: r, col: c });
        } else {
          const isEnemy = isWhite ? targetPiece.includes("black") : targetPiece.includes("white");
          if (isEnemy) legalMoves.push({ row: r, col: c });
          break;
        }
        r += dr;
        c += dc;
      }
    }

    return {
      row: legalMoves.map(m => m.row - position.row),
      col: legalMoves.map(m => m.col - position.col),
    };
  }

  // 👑 Queen
  if (currPiece === "white_queen" || currPiece === "black_queen") {
    const directions = [
      [-1, 0],  // Up
      [1, 0],   // Down
      [0, -1],  // Left
      [0, 1],   // Right
      [-1, -1], // Top-left
      [-1, 1],  // Top-right
      [1, -1],  // Bottom-left
      [1, 1],   // Bottom-right
    ];
  
    const legal = {
      row: [] as number[],
      col: [] as number[],
    };
  
    for (const [dRow, dCol] of directions) {
      for (let i = 1; i < 8; i++) {
        const newRow = position.row + dRow * i;
        const newCol = position.col + dCol * i;
  
        // Boundary check
        if (newRow < 0 || newRow > 7 || newCol < 0 || newCol > 7) break;
  
        const target = boardState[newRow][newCol];
  
        // Same-color block (can't move further)
        if (target && target.startsWith(currPiece.split('_')[0])) {
          break;
        }
  
        // Push legal relative move
        legal.row.push(newRow - position.row);
        legal.col.push(newCol - position.col);
  
        // Opponent piece – add move, but stop further travel
        if (target && !target.startsWith(currPiece.split('_')[0])) {
          break;
        }
      }
    }
  
    return legal;
  }
  
  

  // 🐴 Knight
  if (currPiece?.includes("knight")) {
    const legalMoves: { row: number; col: number }[] = [];
    const offsets = [
      { dr: -2, dc: -1 },
      { dr: -2, dc: 1 },
      { dr: -1, dc: -2 },
      { dr: -1, dc: 2 },
      { dr: 1, dc: -2 },
      { dr: 1, dc: 2 },
      { dr: 2, dc: -1 },
      { dr: 2, dc: 1 },
    ];

    for (const { dr, dc } of offsets) {
      const r = position.row + dr;
      const c = position.col + dc;
      if (r >= 0 && r < boardState.length && c >= 0 && c < boardState.length) {
        const targetPiece = boardState[r][c];
        if (
          targetPiece === "" ||
          (isWhite ? targetPiece.includes("black") : targetPiece.includes("white"))
        ) {
          legalMoves.push({ row: r, col: c });
        }
      }
    }

    return {
      row: legalMoves.map(m => m.row - position.row),
      col: legalMoves.map(m => m.col - position.col),
    };
  }

  // 🫅 King
  if (currPiece === "white_king" || currPiece === "black_king") {
    const legal = {
      row: [-1, -1, 0, 1, 1, 1, 0, -1], // 8 directions
      col: [0, 1, 1, 1, 0, -1, -1, -1],
    };

    const isWhite = currPiece.startsWith("white");
    const baseRow = isWhite ? 7 : 0;
    const baseCol = 4;
    const enemyColor = isWhite ? "black" : "white";

    let canCastleKingSide = false;
    let canCastleQueenSide = false;
    if (typeof hasMoved === "object" && hasMoved !== null) {
      canCastleKingSide =
        !hasMoved[`${isWhite ? "white" : "black"}_king`] &&
        !hasMoved[`${isWhite ? "white" : "black"}_rook_kingside`] &&
        boardState[baseRow][5] === "" &&
        boardState[baseRow][6] === "";

      canCastleQueenSide =
        !hasMoved[`${isWhite ? "white" : "black"}_king`] &&
        !hasMoved[`${isWhite ? "white" : "black"}_rook_queenside`] &&
        boardState[baseRow][1] === "" &&
        boardState[baseRow][2] === "" &&
        boardState[baseRow][3] === "";
    }

    const isSafe = (r: number, c: number): boolean => {
      for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
          const enemyPiece = boardState[i][j];
          if (enemyPiece && enemyPiece.startsWith(enemyColor)) {
            const enemyMoves = getLegalMoves({
              piece: enemyPiece,
              position: { row: i, col: j },
              boardState,
              capture: true,
              hasMoved,
            });
    
            for (let k = 0; k < enemyMoves.row.length; k++) {
              const targetRow = i + enemyMoves.row[k];
              const targetCol = j + enemyMoves.col[k];
    
              if (targetRow === r && targetCol === c) {
                return false;
              }
            }
          }
        }
      }
      return true; // ✅ If no enemy attacks this square
    };
    
    
  

    // Kingside castling
    if (
      canCastleKingSide &&
      isSafe(baseRow, baseCol) &&
      isSafe(baseRow, baseCol + 1) &&
      isSafe(baseRow, baseCol + 2)
    ) {
      legal.row.push(0);
      legal.col.push(2); // King moves from 4 to 6
    }

    // Queenside castling
    if (
      canCastleQueenSide &&
      isSafe(baseRow, baseCol) &&
      isSafe(baseRow, baseCol - 1) &&
      isSafe(baseRow, baseCol - 2)
    ) {
      legal.row.push(0);
      legal.col.push(-2); // King moves from 4 to 2
    }

    return legal;
  }


  return { row: [], col: [] };
}
