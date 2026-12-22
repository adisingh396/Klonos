import { test } from "node:test";
import assert from "node:assert/strict";
import { getLegalMoves } from "../src/hooks/getLegalMoves.ts";

for (const [color, start, step] of [["white", 6, -1], ["black", 1, 1]]) {
  const piece = "pieces/" + color + "_pawn.png";
  function advances(row, first = "", second = "") {
    const boardState = Array.from({ length: 8 }, () => Array(8).fill(""));
    boardState[row][3] = piece;
    boardState[row + step][3] = first;
    boardState[row + 2 * step][3] = second;
    const moves = getLegalMoves({
      piece, position: { row, col: 3 }, boardState, capture: false, hasMoved: false,
    });
    return moves.row.map((dr, i) => [dr, moves.col[i]]);
  }

  test(color + " pawn can only double step from its starting rank", () => {
    assert.deepEqual(advances(start), [[2 * step, 0], [step, 0]]);
    assert.deepEqual(advances(start + step), [[step, 0]]);
  });

  test(color + " pawn cannot jump or capture straight ahead", () => {
    assert.deepEqual(advances(start, "pieces/black_rook.png"), []);
    assert.deepEqual(advances(start, "pieces/white_rook.png"), []);
    assert.deepEqual(advances(start, "", piece), [[step, 0]]);
  });
}
