// Falling blocks, no React: a 10x18 well, shapes of 4 squares fall, a full row clears.
export const W = 10;
export const H = 18;

// the 7 shapes of four squares; each new piece gets a random color from the app's palette (not one per shape)
const SHAPES: { cells: number[][] }[] = [
  { cells: [[1, 1, 1, 1]] },
  { cells: [[1, 1], [1, 1]] },
  { cells: [[0, 1, 0], [1, 1, 1]] },
  { cells: [[0, 1, 1], [1, 1, 0]] },
  { cells: [[1, 1, 0], [0, 1, 1]] },
  { cells: [[1, 0, 0], [1, 1, 1]] },
  { cells: [[0, 0, 1], [1, 1, 1]] },
];
const COLORS = ["#ffb547", "#4fd1a5", "#5aa9ff", "#ff6b8b", "#c77dff", "#2fc6e0", "#ffd27a", "#ff8e5e"];
const randColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

export type Piece = { cells: number[][]; color: string; r: number; c: number };

const rotateCells = (m: number[][]) => m[0].map((_, c) => m.map((row) => row[c]).reverse());

/** One game. Changed only through its methods; the screen reads it to draw. */
export class Blocks {
  grid: (string | null)[] = Array(W * H).fill(null);
  piece: Piece;
  next: number;
  nextColor = randColor();
  /** shapes still to come in this bag of 7, so no shape is missing for long */
  bag: number[] = [];
  score = 0;
  lines = 0;
  over = false;
  /** time since the last fall */
  acc = 0;

  constructor() {
    this.next = this.draw();
    this.piece = this.spawn();
  }

  get level() {
    return 1 + Math.floor(this.lines / 10);
  }
  /** seconds between falls */
  get interval() {
    return Math.max(0.08, 0.8 - (this.level - 1) * 0.07);
  }
  nextShape() {
    return { cells: SHAPES[this.next].cells, color: this.nextColor };
  }

  private draw() {
    if (!this.bag.length) this.bag = [0, 1, 2, 3, 4, 5, 6].sort(() => Math.random() - 0.5);
    return this.bag.pop()!;
  }
  private spawn(): Piece {
    const s = SHAPES[this.next];
    const p = { cells: s.cells, color: this.nextColor, r: 0, c: Math.floor((W - s.cells[0].length) / 2) };
    this.next = this.draw();
    this.nextColor = randColor();
    if (!this.fits(p)) this.over = true;
    return p;
  }
  private fits(p: Piece) {
    return p.cells.every((row, dr) =>
      row.every((v, dc) => {
        if (!v) return true;
        const r = p.r + dr;
        const c = p.c + dc;
        return c >= 0 && c < W && r < H && (r < 0 || !this.grid[r * W + c]);
      }),
    );
  }
  private lock() {
    const p = this.piece;
    p.cells.forEach((row, dr) => row.forEach((v, dc) => v && p.r + dr >= 0 && (this.grid[(p.r + dr) * W + p.c + dc] = p.color)));
    // clear full rows
    let cleared = 0;
    for (let r = H - 1; r >= 0; r--) {
      if (this.grid.slice(r * W, r * W + W).every(Boolean)) {
        this.grid.splice(r * W, W);
        this.grid.unshift(...Array(W).fill(null));
        cleared++;
        r++;
      }
    }
    this.score += [0, 100, 300, 500, 800][cleared] * this.level;
    this.lines += cleared;
    this.piece = this.spawn();
    return cleared;
  }

  /** Moves sideways; false if blocked. */
  move(dc: number) {
    if (this.over) return false;
    const p = { ...this.piece, c: this.piece.c + dc };
    if (!this.fits(p)) return false;
    this.piece = p;
    return true;
  }
  /** Turns clockwise, nudged sideways if it hits a wall. */
  rotate() {
    if (this.over) return false;
    const cells = rotateCells(this.piece.cells);
    for (const kick of [0, -1, 1, -2, 2]) {
      const p = { ...this.piece, cells, c: this.piece.c + kick };
      if (this.fits(p)) {
        this.piece = p;
        return true;
      }
    }
    return false;
  }
  /** One row down; locks the piece when it can't. Returns the rows cleared (-1 = only moved). */
  down() {
    if (this.over) return 0;
    this.acc = 0;
    const p = { ...this.piece, r: this.piece.r + 1 };
    if (this.fits(p)) {
      this.piece = p;
      return -1;
    }
    return this.lock();
  }
  /** Drops all the way and locks. */
  hardDrop() {
    if (this.over) return 0;
    let rows = 0;
    while (this.fits({ ...this.piece, r: this.piece.r + 1 })) {
      this.piece = { ...this.piece, r: this.piece.r + 1 };
      rows++;
    }
    this.score += rows * 2;
    return this.lock();
  }
  /** Where the piece would land (drawn as a faint shadow). */
  ghostRow() {
    let r = this.piece.r;
    while (this.fits({ ...this.piece, r: r + 1 })) r++;
    return r;
  }
  /** Advances time; returns the rows cleared if the piece locked, else -1. */
  update(dt: number) {
    this.acc += dt;
    if (this.acc < this.interval) return -1;
    return this.down();
  }
}
