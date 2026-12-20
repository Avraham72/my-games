// The jumper, no React: a round little creature runs to the right, a tap jumps over boxes and spikes.
export const VW = 400; // the world's size in canvas pixels
export const VH = 320;
export const GROUND = 280;
const GRAVITY = 2300;
const JUMP = -760;

export type Obstacle = { x: number; w: number; h: number; kind: "box" | "spike" };

export class Runner {
  x = 64;
  size = 32;
  y = GROUND - 32; // the top of the creature
  vy = 0;
  speed = 260;
  distance = 0;
  obstacles: Obstacle[] = [];
  nextGap = 300;
  clouds = [
    { x: 60, y: 50 },
    { x: 260, y: 90 },
    { x: 420, y: 40 },
  ];
  over = false;
  time = 0;

  get score() {
    return Math.floor(this.distance / 40);
  }
  get onGround() {
    return this.y >= GROUND - this.size - 0.5;
  }
  jump() {
    if (this.over || !this.onGround) return false;
    this.vy = JUMP;
    return true;
  }
  update(dt: number) {
    if (this.over) return;
    this.time += dt;
    this.speed = Math.min(620, 260 + this.time * 7);
    const dx = this.speed * dt;
    this.distance += dx;
    this.vy += GRAVITY * dt;
    this.y = Math.min(GROUND - this.size, this.y + this.vy * dt);
    if (this.onGround) this.vy = 0;
    for (const o of this.obstacles) o.x -= dx;
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -10);
    for (const c of this.clouds) {
      c.x -= dx * 0.2;
      if (c.x < -60) {
        c.x = VW + 40;
        c.y = 30 + Math.random() * 90;
      }
    }
    // a new obstacle once the last one is far enough away (farther apart as it speeds up)
    const lastX = this.obstacles.length ? this.obstacles[this.obstacles.length - 1].x : -Infinity;
    if (VW - lastX >= this.nextGap) {
      const spike = Math.random() < 0.4;
      const wide = Math.random() < 0.3;
      this.obstacles.push({
        x: VW + 10,
        w: spike ? (wide ? 44 : 24) : wide ? 42 : 26,
        h: spike ? 24 : 26 + Math.random() * 26,
        kind: spike ? "spike" : "box",
      });
      this.nextGap = this.speed * 0.8 + 120 + Math.random() * 260;
    }
    // hit: the creature's box (a little smaller than drawn, to be fair) against the obstacle
    const pad = 6;
    for (const o of this.obstacles) {
      const top = GROUND - o.h + (o.kind === "spike" ? 8 : 0);
      if (this.x + this.size - pad > o.x + 3 && this.x + pad < o.x + o.w - 3 && this.y + this.size - pad > top) {
        this.over = true;
      }
    }
  }
}
