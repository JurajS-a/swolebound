// Plays one adventure scene on a canvas. Scenes are 480 x 480 art pixels.
// An upright screen shows the middle of the scene at full height; a wide screen shows its full width.
// player.motion is the one setting for movement in every scene: 0 stands still, 1 is normal speed, 1.6 is lively.
class ScenePlayer {
  constructor(canvas, motion = 1) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.scene = null;
    this.last = -1;
    this.dirty = true;         // set this after changing hero, ox or oy
    this.hero = null;          // {img, x, y}: drawn just in front of the scene
    this.motion = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : motion;
    this.clock = 0;            // seconds of movement shown so far; runs at the speed of this.motion
    this.shown = -1;
    this.tick = this.tick.bind(this);
    new ResizeObserver(() => this.fit()).observe(canvas.parentElement);
    requestAnimationFrame(this.tick);
  }

  // path: a scene folder, or one .json file that holds its pictures as data URIs
  static async load(path) {
    const dir = path.endsWith('.json') ? '' : path + '/';
    const scene = await (await fetch(dir ? dir + 'scene.json' : path)).json();
    await Promise.all(scene.layers.map(l => new Promise((ok, no) => {
      l.img = new Image();
      l.img.onload = ok;
      l.img.onerror = () => no(new Error('A picture did not load'));
      l.img.src = l.src.startsWith('data:') ? l.src : dir + l.src;
    })));
    return scene;
  }

  show(scene) { this.scene = scene; this.fit(); }

  // Whole-number zoom only, so every art pixel is the same size on screen.
  fit() {
    const box = this.canvas.parentElement.getBoundingClientRect(), dpr = devicePixelRatio || 1;
    const dw = Math.round(box.width * dpr), dh = Math.round(box.height * dpr);
    if (!dw || !dh || !this.scene) return;
    const { w, h, feet } = this.scene, tall = dh > dw * 1.15;
    const zoom = Math.max(1, Math.ceil(dw / w), Math.ceil(dh / h), Math.round(tall ? dw / 195 : dh / 270));
    const vw = Math.ceil(dw / zoom), vh = Math.ceil(dh / zoom);
    this.canvas.width = vw; this.canvas.height = vh;
    this.canvas.style.width = vw * zoom / dpr + 'px';
    this.canvas.style.height = vh * zoom / dpr + 'px';
    this.ox = Math.floor((w - vw) / 2);
    this.oy = Math.max(0, Math.min(h - vh, feet[1] - Math.round(vh * (tall ? .73 : .82))));
    this.draw(this.clock);     // resizing clears a canvas, so fill it again at once
  }

  tick(now) {
    requestAnimationFrame(this.tick);
    const step = Math.floor(now / 1000 * 12);                    // 12 pictures a second, stepped
    if (!this.scene || step === this.last) return;
    if (this.last >= 0) this.clock += Math.min(step - this.last, 12) / 12 * this.motion;
    this.last = step;
    if (this.clock === this.shown && !this.dirty) return;
    this.shown = this.clock; this.dirty = false;
    this.draw(this.clock);
  }

  draw(t) {
    const c = this.ctx, { w, h, layers } = this.scene;
    c.setTransform(1, 0, 0, 1, -this.ox, -this.oy);
    const wrap = (v, n) => ((v % n) + n) % n;
    for (const l of layers) {
      if (l.kind === 'still') c.drawImage(l.img, 0, 0);
      else if (l.kind === 'scroll') {
        const x = Math.floor(wrap(t * l.speed, w));
        c.drawImage(l.img, x, 0); c.drawImage(l.img, x - w, 0);
      } else if (l.kind === 'frames') {
        const f = Math.floor(t * l.fps) % l.n;
        c.drawImage(l.img, f % l.cols * l.w, Math.floor(f / l.cols) * l.h, l.w, l.h, l.x, l.y, l.w, l.h);
      } else if (l.kind === 'drift') {
        l.items.forEach((p, i) => {
          const f = Math.floor(t * l.fps + i * 1.7) % l.n, m = 30;
          const x = Math.floor(wrap(p.x + p.vx * t + m, w + 2 * m) - m);
          const y = p.vy ? Math.floor(wrap(p.y + p.vy * t + m, h + 2 * m) - m) : p.y + Math.round(3 * Math.sin(t * .7 + i * 2));
          c.drawImage(l.img, f * l.w, 0, l.w, l.h, x, y, l.w, l.h);
        });
      }
    }
    if (this.hero) c.drawImage(this.hero.img, this.hero.x, this.hero.y);
  }
}
