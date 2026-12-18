/**
 * Maaier: the club's pitch as a plate of mown lanes, with the mower on it. The
 * pointer sets where the mower is: it drives there on two springs, and the lane
 * it is cutting is the bright one. The read-out names that lane. The slider is
 * the number of lanes the pitch is cut in.
 *
 * The pattern: a continuous field. Springs for where, a hit test on the ground
 * plane that never moves, one highlight that follows the mower.
 */
const { Cam, clamp, facing, fit, open, proj, rings, prism, unproj, spring, stepS, mk, solid, put, register, pointer, disposer } = HL;

const W = 104, H = 68, T = 1.6, R = 5;
const REST = [W * 0.32, H * 0.3];
const CLAMPX = [19, W - 11], CLAMPY = [7, H - 7];

/** The mower's three parts at (x, y) on the plate: the deck, the seat behind its wheel arch, the collector at the back. */
function parts(P, front, x, y) {
  const deck = rings(x - 10, y - 6, x + 10, y + 6, 2.4, 1.1);
  const seat = rings(x - 7.5, y - 4, x - 1, y + 4, 1.5, 0.9);
  const box = rings(x - 18.5, y - 5.5, x - 11.5, y + 5.5, 1.8, 1);
  return [
    prism(P, front, box[0], box[1], T + 1.5, T + 10.5),
    prism(P, front, deck[0], deck[1], T, T + 5),
    prism(P, front, seat[0], seat[1], T + 5, T + 12),
  ];
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.35);
  fit(C, [[0, 0, 0], [W, 0, 0], [0, H, 0], [W, H, 0], [W, H, T + 12], [0, 0, T + 12]], 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  // the plate: a thin rounded slab
  const [ring, inner] = rings(0, 0, W, H, R, 1.5);
  put(solid(g), prism(P, front, ring, inner, 0, T));
  // the lanes: boundaries drawn on the plate's top, far to near
  const lanesG = mk("g", {}, g);
  let n = Math.round(value), lines = [];
  function cut() {
    lanesG.replaceChildren();
    lines = [];
    const lw = H / n;
    for (let k = 1; k < n; k++) {
      const yy = k * lw;
      lines.push(mk("path", { d: open([P(R * 0.6, yy, T), P(W - R * 0.6, yy, T)]), class: "nf lo" }, lanesG));
    }
    lit = -1;
  }
  // the mower, painted after the plate: back to front, the box, the deck, the seat
  const box = solid(g), deck = solid(g), seat = solid(g);
  const sx = spring(REST[0]), sy = spring(REST[1]);
  let lit = -1, drawn = null;

  function draw() {
    const x = sx.x, y = sy.x;
    if (drawn && Math.abs(drawn[0] - x) < 0.01 && Math.abs(drawn[1] - y) < 0.01) return;
    drawn = [x, y];
    const [pb, pd, ps] = parts(P, front, x, y);
    put(box, pb); put(deck, pd); put(seat, ps);
    const lane = clamp(Math.floor(y / (H / n)), 0, n - 1);
    if (lane !== lit) {
      lines.forEach((el, i) => el.classList.toggle("hi", i === lane - 1 || i === lane));
      lit = lane;
    }
  }

  const B = register(stage, (dt) => {
    const a = stepS(sx, dt), b = stepS(sy, dt);
    draw();
    return a || b;
  });
  bag.add(B.unregister);

  let over = false;
  function aim(p) {
    const [wx, wy] = unproj(C, p[0], p[1], T);
    sx.t = clamp(wx, CLAMPX[0], CLAMPX[1]);
    sy.t = clamp(wy, CLAMPY[0], CLAMPY[1]);
    over = true;
    read.textContent = "baan " + (clamp(Math.floor(sy.t / (H / n)), 0, n - 1) + 1);
    B.wake();
  }
  function leave() {
    over = false;
    sx.t = REST[0]; sy.t = REST[1];
    read.textContent = "rest";
    B.wake();
  }
  bag.add(pointer(stage, { move: aim, down: aim, leave }));

  cut();
  seat.sil.classList.add("hi");
  draw();
  read.textContent = "rest";
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { n = Math.round(v); cut(); drawn = null; draw(); if (!over) read.textContent = "rest"; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "maaier",
  means: "The pitch cut in lanes, with the club's mower on it: point, and the mower drives there and lights the lane it is cutting.",
  rules: [1, 3, 5, 8, 9],
  range: [5, 8, 14],
  tour: [[200, 140], [203, 188], [208, 227], null],
  mount,
});
