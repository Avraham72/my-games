// Brick breaker, no React: a paddle keeps a ball in play, the ball breaks the bricks; 3 balls.
export const VW = 360;
export const VH = 480;
const COLS = 8;
const ROWS = 6;
const BW = 40;
const BH = 16;
const TOP = 56;
const GAP = 4;
const LEFT = (VW - (COLS * BW + (COLS - 1) * GAP)) / 2;
export const ROW_COLORS = ["#ff6b8b", "#ff8e5e", "#ffb547", "#ffd27a", "#4fd1a5", "#5aa9ff"];

export type Brick = { x: number; y: number; row: number; alive: boolean };

export class Breaker {
  paddle = { x: VW / 2, w: 72, y: VH - 36, h: 12 };
  ball = { x: VW / 2, y: VH - 50, vx: 0, vy: 0, r: 7 };
  /** the ball rests on the paddle until launched */
  stuck = true;
  bricks: Brick[] = [];
  lives = 3;
  score = 0;
  level = 1;
  over = false;

  constructor() {
    this.build();
  }
  get speed() {
    return 300 + (this.level - 1) * 40;
  }
  private build() {
    this.bricks = [];
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) this.bricks.push({ x: LEFT + c * (BW + GAP), y: TOP + r * (BH + GAP), row: r, alive: true });
  }
  /** Puts the paddle's middle at x (clamped to the walls). */
  movePaddle(x: number) {
    this.paddle.x = Math.max(this.paddle.w / 2, Math.min(VW - this.paddle.w / 2, x));
  }
  launch() {
    if (!this.stuck || this.over) return;
    this.stuck = false;
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 0.6;
    this.ball.vx = Math.cos(a) * this.speed;
    this.ball.vy = Math.sin(a) * this.speed;
  }
  /** Advances time; returns what happened, for sounds. */
  update(dt: number): "brick" | "paddle" | "wall" | "lost" | "level" | null {
    const b = this.ball;
    if (this.over) return null;
    if (this.stuck) {
      b.x = this.paddle.x;
      b.y = this.paddle.y - b.r - 1;
      return null;
    }
    let event: ReturnType<Breaker["update"]> = null;
    // small steps, so a fast ball can't jump through a brick
    const steps = Math.ceil((Math.hypot(b.vx, b.vy) * dt) / 4);
    for (let s = 0; s < steps; s++) {
      const h = dt / steps;
      b.x += b.vx * h;
      if (this.hitBrick()) {
        b.vx = -b.vx;
        b.x += b.vx * h;
        event = "brick";
      }
      b.y += b.vy * h;
      if (this.hitBrick()) {
        b.vy = -b.vy;
        b.y += b.vy * h;
        event = "brick";
      }
      if (b.x < b.r) [b.x, b.vx, event] = [b.r, Math.abs(b.vx), event ?? "wall"];
      if (b.x > VW - b.r) [b.x, b.vx, event] = [VW - b.r, -Math.abs(b.vx), event ?? "wall"];
      if (b.y < b.r) [b.y, b.vy, event] = [b.r, Math.abs(b.vy), event ?? "wall"];
      const p = this.paddle;
      if (b.vy > 0 && b.y + b.r >= p.y && b.y + b.r <= p.y + p.h + 8 && Math.abs(b.x - p.x) <= p.w / 2 + b.r) {
        // where it hits the paddle decides the angle: the edges send it out sideways
        const t = Math.max(-1, Math.min(1, (b.x - p.x) / (p.w / 2)));
        const a = -Math.PI / 2 + t * 1.1;
        b.vx = Math.cos(a) * this.speed;
        b.vy = Math.sin(a) * this.speed;
        b.y = p.y - b.r;
        event = "paddle";
      }
      if (b.y > VH + b.r) {
        this.lives--;
        this.stuck = true;
        if (this.lives <= 0) this.over = true;
        return "lost";
      }
    }
    if (this.bricks.every((k) => !k.alive)) {
      this.level++;
      this.build();
      this.stuck = true;
      return "level";
    }
    return event;
  }
  private hitBrick() {
    const b = this.ball;
    const k = this.bricks.find(
      (k) => k.alive && b.x + b.r > k.x && b.x - b.r < k.x + BW && b.y + b.r > k.y && b.y - b.r < k.y + BH,
    );
    if (!k) return false;
    k.alive = false;
    this.score += (ROWS - k.row) * 10; // the top rows are worth more
    return true;
  }
}

export const BRICK = { w: BW, h: BH };
