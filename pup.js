// ── THE PUP'S STORY ──
// A stop motion doodle of a chubby pup that runs through the meet & greet screens. There is one
// stage, which stays put while the words around it change, so the ground line never moves:
//   1. He catches a frisbee.  2. A butterfly lands on his nose and the frisbee falls.
//   3. He finds a bone, ignores the butterfly, buries the bone, then looks for the butterfly.
//   4. He falls asleep.
//   Thank-you screen: he sleeps on, and the butterfly comes back and lands on his nose.
// Between screens he runs off to the right (after the butterfly, if it's there), then comes back in
// from the left. For his nap, though, we follow him there and he never leaves.
//
// The page uses only play(scene) and visit(), at the bottom. It's decoration: the form works without it.
//
// To change the story, edit a scene. To add one, write a function that returns a list of drawings
// and add it to SCENES. Each drawing is frame(x, pose, props):
//   pose    [height off the ground, tilt (nose up is negative), back legs, front legs, ear, tail],
//           in degrees after the first; legs forward is positive
//   props   frisbee, butterfly, bone: [x, y, turn]     mouth: 'frisbee' or 'bone'
//           nod: head down, in degrees                 drop: head lowered
//           look: 1 forward, -1 back, in between while he turns his head
//           asleep: eyes closed, and how long for (drives the z's)
//           dirt: the pile's height                    dig: which spray of dirt
//           calm: the butterfly's wings slow down      slide: how far the things on the ground have
//                                                      moved left, as if we're following him

const FRAME_MS = 95;
const HOLE = 202;       // where he buries the bone
const DIGS = HOLE - 43; // where he stands to do it
const BED = 142;        // where he sleeps
const SLEEP_LOOP = 90;  // his breath and the z's repeat every 90 drawings

// ── BUILDING BLOCKS ──
const RUN = [[3, -7, -10, 35, 15, 10], [9, 0, -50, 50, 40, 0], [4, 7, -35, 20, 50, 5], [0, 2, 30, -25, 15, 15]];
const SKID = [0, 3, 12, -10, 5, 0];

const frame = (x, pose, props) => ({ x, pose, ...props });
const repeat = (count, make) => Array.from({ length: count }, (_, i) => make(i));
const stand = (tail, ear = 0) => [0, 0, 0, 0, ear, tail];
const flick = (i, down = -25, up = 5) => i % 2 ? up : down;  // a quick wag, one drawing each way
const wag = i => [-25, -9, 7, -9][i % 4];                    // a gentler one, for while he waits
const runIn = (x, props) => repeat(8, i => frame(x - 176 + i * 22, RUN[i % 4], props));

// ── THE SCENES ──
function catchesFrisbee() {
  const thrown = (x, y) => ({ frisbee: [x, y, -5] }), caught = { mouth: 'frisbee' };
  return [
    ...repeat(9, i => frame(-40 + i * 22, RUN[i % 4], thrown(12 + i * 22, 36 - 16 * Math.sin(i / 4.5)))),
    frame(153, [-3, -6, 25, 15, 5, 10], thrown(208, 20)),
    frame(172, [12, -26, -25, 40, 25, 0], thrown(226, 19)),
    frame(192, [28, -20, -45, 45, 45, -10], thrown(239, 19)),
    frame(208, [34, -10, -45, 45, 55, -15], caught),
    frame(222, [27, 2, -25, 35, 65, -20], caught),
    frame(233, [10, 9, -10, 20, 60, -20], caught),
    frame(239, [-3, 3, 15, -12, 5, 0], caught),
    ...[-25, 5, -25, 5, -15].map(tail => frame(240, stand(tail), caught)),
  ];
}

const MEETS = { x: 130, nose: [174, 48], dropped: [180, 93, 0] };  // where the butterfly finds him

function meetsButterfly() {
  const { x, nose, dropped } = MEETS, held = { mouth: 'frisbee' };
  // The butterfly flutters down from the right and lands at drawing 20.
  const down = i => {
    const u = Math.min(1, i / 20), left = 1 - u, sway = Math.sin(u * 15);
    return [nose[0] + 165 * left, nose[1] - 38 * left * u * 2 - 30 * left + sway * 9 * left, sway * 20 * left];
  };
  return [
    ...runIn(x, held),
    frame(x - 2, SKID, held),
    ...repeat(11, i => frame(x, stand(flick(i, -18, 0), i > 4 ? 12 : 0), { ...held, nod: i > 2 ? -10 + i : -3 })),
    // It lands. He freezes, the frisbee falls out of his mouth, and there they stay.
    ...repeat(6, () => frame(x, stand(-30, 18), held)),
    ...[[178, 72, 10], [179, 86, 18], [180, 91, -6], dropped].map(frisbee => frame(x, stand(-30, 18), { frisbee })),
    ...repeat(7, i => frame(x, stand(flick(i, -25, 0), 12), { frisbee: dropped })),
  ].map((f, i) => ({ ...f, butterfly: down(i) }));
}

function buriesBone() {
  const X = 118, BONE = [X + 42, 92, 0], found = { bone: BONE }, held = { mouth: 'bone' };
  // The butterfly leads the way in, then flutters off the other side by itself.
  const fly = i => [22 + 14.5 * Math.min(i, 12) + 13 * Math.max(0, i - 12), 34 + Math.sin(i * .9) * 10, flick(i, -10, 12)];
  const finds = [
    // The bone eases into view as he runs up to it.
    ...repeat(12, i => frame(X - 174 + i * 14.5, RUN[i % 4], { bone: [BONE[0] + 226 * (1 - i / 12) ** 1.15, BONE[1], 0] })),
    frame(X - 3, [-2, -6, 30, 30, 30, -10], { ...found, nod: 14 }),  // what's this?
    ...repeat(5, i => frame(X, stand(flick(i), 8), { ...found, nod: 24 })),
    frame(X + 2, [1, 9, -8, 16, -10, -20], { ...found, nod: 42 }),
    frame(X + 4, [1, 13, -14, 24, -20, -25], { ...found, nod: 54 }),
    frame(X + 3, [1, 8, -8, 14, -5, -25], { ...held, nod: 24 }),
    ...repeat(4, i => frame(X + 2, [0, -3, 0, 0, 0, flick(i, -28, 8)], { ...held, nod: -8 })),
    ...repeat(4, i => frame(X + 12 + i * 11, [1 + i % 2 * 3, 0, flick(i, -22, 22), flick(i, 24, -22), 8, -10], held)),
  ].map((f, i) => ({ ...f, butterfly: fly(i) }));
  const buries = [
    // Digs with his front paws, puts the bone in, then pushes the dirt over it with his nose.
    ...repeat(10, i => frame(DIGS + 5, [1, 9, -12, flick(i, -14, 42), flick(i, -2, 10), flick(i, -25, 0)], { ...held, nod: 12, dig: i, dirt: 1 + i * .7 })),
    frame(DIGS + 3, [1, 10, -12, 22, -12, -20], { ...held, nod: 36, dirt: 8 }),
    ...repeat(3, i => frame(DIGS - 3, [0, 2, 0, 4, 0, flick(i)], { bone: [HOLE, 82, 80], nod: 12, dirt: 8 })),
    ...[[83, 24], [87, 34], [87, 22], [92, 40], [92, 26], [null, 44]].map(([y, nod], i) =>
      frame(DIGS + i % 2 * 3, [0, flick(i, 2, 8), flick(i, 0, -8), flick(i, 4, 14), 0, flick(i)], { bone: y && [HOLE, y, 80], nod, dirt: 9 + i })),
    ...repeat(4, i => frame(DIGS, [0, -3, 0, flick(i, 48, 0), 0, flick(i, -28, 5)], { nod: 8, dirt: flick(i, 13, 11) })),  // pat, pat
    ...repeat(4, i => frame(DIGS, [0, -3, 0, 0, 0, flick(i, -28, 8)], { nod: -6, dirt: 11 })),
  ];
  return [...finds, ...buries];
}

const fallsAsleep = () => [...runIn(BED), ...liesDown()];

// If he was carrying something he puts it down in front of him.
function liesDown(mouth) {
  const put = (ahead, y) => mouth && { [mouth]: [BED + ahead, y, 0] };
  return [
    frame(BED - 2, SKID, { mouth }),
    ...repeat(4, i => frame(BED, stand(flick(i)), { mouth, nod: i * 2 })),
    // Flops down for a rest, then nods off.
    ...[[-2, 20, 24, 0], [-6, 45, 50, 10], [-11, 72, 76, 22], [-13, 88, 88, 32]].map(([lift, back, front, tail], i) =>
      frame(BED, [lift, 0, back, front, 0, tail], { nod: 5, drop: i * 2, ...put(60 + Math.min(i, 2) * 3, 76 + Math.min(i, 2) * 8) })),
    ...repeat(6, () => sleeping(0, put(66, 92))),
    ...repeat(150, i => sleeping(i + 1, put(66, 92))),
  ];
}

// Asleep for so many drawings, with a slow breath.
function sleeping(asleep, props) {
  const breath = Math.floor(asleep / 9) % 2 * .8;
  return frame(BED, [-13 + breath, 0, 88, 88, 0, 34], { nod: 5, drop: 7 + breath, asleep, ...props });
}

// The butterfly comes back for the thank-you screen and settles on his nose.
function butterflyReturns(asleep, { bone, frisbee }) {
  const nose = [BED + 46, 71], COMES = 8, LANDS = COMES + 24;
  return repeat(180, i => {
    const left = Math.max(0, (LANDS - i) / 24), sway = Math.sin(i * .8);
    const butterfly = i < COMES ? null : [nose[0] + 170 * left, nose[1] - 50 * left - 60 * left * (1 - left) + sway * 7 * left, sway * 18 * left];
    return sleeping(asleep + 1 + i, { bone, frisbee, butterfly, calm: i > LANDS });
  });
}

// ── WHILE HE WAITS ──
// What he does over and over once a scene is done. Each starts where its scene ends.
const holdsFrisbee = () => repeat(4, i => frame(240, stand(wag(i)), { mouth: 'frisbee' }));

// The butterfly rests on his nose, then takes a little loop around it and lands again.
function watchesButterfly() {
  const { x, nose, dropped } = MEETS, RESTS = 30, FLIES = 30;
  return repeat(RESTS + FLIES, i => {
    const u = Math.max(0, i - RESTS) / FLIES, up = Math.sin(Math.PI * u), sway = Math.sin(i * .9);
    const butterfly = [nose[0] + 24 * Math.sin(2 * Math.PI * u), nose[1] - 24 * up + sway * 3 * up, sway * 14 * up];
    return frame(x, stand(wag(i), 12), { frisbee: dropped, butterfly, calm: !u, nod: -7 * up });
  });
}

// Where did the butterfly go? He sniffs the dirt, looks ahead, looks behind him, and sniffs the air.
function looksAround() {
  const still = nod => () => nod, sniff = (low, high) => i => i % 4 < 2 ? low : high;
  return [
    // how many drawings, which way he looks, nod, ear
    [8, 1, sniff(30, 25), 0],
    [2, 1, still(8), 0],
    [8, 1, still(-8), 8],
    [1, .5, still(-4), 4],
    [1, -.45, still(-4), 4],
    [6, -1, still(-4), 4],
    [8, -1, sniff(-12, -6), 4],
    [1, -.45, still(-4), 4],
    [1, .5, still(-4), 4],
    [10, 1, sniff(-16, -10), 6],
    [14, 1, still(-3), 0],
  ].flatMap(([count, look, nod, ear]) => repeat(count, i => ({ look, nod: nod(i), ear })))
    .map(({ look, nod, ear }, i) => frame(DIGS, stand(wag(i), ear), { dirt: 11, look, nod }));
}

const NAP = 4;
const SCENES = {
  1: { frames: catchesFrisbee, waits: holdsFrisbee },
  2: { frames: meetsButterfly, waits: watchesButterfly },
  3: { frames: buriesBone, waits: looksAround },
  [NAP]: { frames: fallsAsleep, waits: () => fallsAsleep().slice(-SLEEP_LOOP) },
};

// ── BETWEEN SCREENS ──
// Where the thing he has to get over is, if there is one. (A frisbee still in the air doesn't count.)
const onGround = frisbee => frisbee && frisbee[1] > 80;
const inTheWay = ({ dirt, frisbee, bone }) => dirt ? HOLE : onGround(frisbee) ? frisbee[0] : bone ? bone[0] : null;

// His legs bunch up before he goes.
const setsOff = (i, x, lift, props) => frame(x - i * .7, [lift, -i * 3, i * 8, i * 5, 15, flick(i)], { ...props, nod: -i * 4 });

// A running step: one clean leap over the dirt pile, or a little hop over anything else. "past" is
// how far beyond it he is, and "over" goes 0 to 1 to 0 as he clears it.
function strides(i, past, dirt) {
  const run = RUN[i % 4];
  if (!dirt) return [run[0] + Math.max(0, 14 * (1 - (past / 50) ** 2)), ...run.slice(1)];
  const over = Math.abs(past) < 62 ? (1 + Math.cos(Math.PI * past / 62)) / 2 : 0, leap = [20, past * .16, -48, 48, 45, -5];
  return run.map((v, k) => v + (leap[k] - v) * Math.min(1, over * 1.3));
}

// How he leaves, from whatever he's doing. We follow him as he runs, so anything on the ground slides
// off to the left (he hops over it on the way). Once it's gone he pulls ahead and runs off to the
// right, with anything he's carrying and the butterfly just in front.
function leaves({ x, pose: [lift], mouth, frisbee, bone, dirt, butterfly }) {
  const frames = [], props = { mouth, frisbee, bone, dirt }, block = inTheWay(props);
  let at = x, slide = 0, follow = 0;
  const fly = () => {
    if (!butterfly) return null;
    const i = frames.length + 1, u = Math.min(1, i / 9), sway = Math.sin(i * .9);
    return [butterfly[0] + (at + 92 - butterfly[0]) * u, butterfly[1] + (32 - butterfly[1]) * u + sway * 6 * u, sway * 14];
  };
  const wait = butterfly ? 4 : dirt ? 2 : 1;  // the butterfly gets a head start
  for (let i = 0; i < wait; i++) frames.push(setsOff(i, x, Math.max(0, lift / 2) - (dirt ? i * .8 : 0), { ...props, butterfly: fly() }));
  for (let i = 0; at < 410; i++) {
    const speed = Math.min(27, 13 + i * 5);
    follow = block !== null && slide < block + 30 ? speed * .88 : follow * .55;
    slide += follow;
    at += speed - follow;
    const past = block === null ? 99 : at - block + slide;
    frames.push(frame(at, strides(i, past, dirt), { ...props, slide, butterfly: fly() }));
  }
  return [...frames, ...repeat(2, () => frame(500, stand(0)))];  // a beat with nobody there
}

// From whatever he's doing to his nap without leaving. He hops over anything on the ground and we
// follow him until it has slid out of view. If he's carrying something, it comes along.
function goesToBed({ x, pose: [lift], mouth, dirt, butterfly, slide: was = 0, ...now }) {
  const seen = thing => thing && thing[0] - was < 345 ? thing : null;
  const props = { mouth, dirt, frisbee: onGround(now.frisbee) ? seen(now.frisbee) : null, bone: seen(now.bone) };
  const block = inTheWay(props);
  const end = Math.max(was + 90, was + x - BED + 120, block === null ? 0 : block + 65);  // how far the ground slides
  const total = end - was + BED - x, steps = Math.max(6, Math.round(total / 23));
  const pace = repeat(steps, i => Math.min(1, .5 + i * .25, .4 + (steps - 1 - i) * .22)), sum = pace.reduce((a, b) => a + b);
  const fly = i => {
    const ahead = butterfly && butterfly[0] + 24 * i, sway = Math.sin(i * .9);
    return butterfly && ahead < 385 ? [ahead, butterfly[1] - Math.min(i, 8) * 2 + sway * 6, sway * 14] : null;
  };
  let ran = 0;
  return [
    ...repeat(2, i => setsOff(i, x, Math.max(0, lift / 2), { ...props, slide: was, butterfly: fly(i + 1) })),
    ...pace.map((step, i) => {
      ran += step / sum * total;
      const at = x + (BED - x) * (i + 1) / steps, past = block === null ? 99 : x + was + ran - block;
      return frame(at, strides(i, past, dirt), { ...props, slide: x + was + ran - at, butterfly: fly(i + 3) });
    }),
    ...liesDown(mouth),
  ];
}

// ── DRAWING ──
function turn([x, y], deg, [ox, oy]) {
  const rad = deg * (Math.PI / 180), c = Math.cos(rad), s = Math.sin(rad);
  return [ox + x * c - y * s, oy + x * s + y * c];
}
const pt = ([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1);
const path = (d, kind, more = '') => `<path class="${kind}"${more} d="${d}"/>`;
const oval = (p, rx, ry, deg, kind) => `<ellipse class="${kind}" rx="${rx}" ry="${ry}" transform="translate(${pt(p)}) rotate(${deg.toFixed(1)})"/>`;
const dot = ([x, y], r) => `<circle class="ink" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`;
const filled = shapes => shapes.map(d => path(d, 'edge')).join('') + shapes.map(d => path(d, 'paper')).join('');  // one shared outline

// Makes closed shapes with straight sides, soft corners and a slight wobble. The wobble depends only
// on the number given and the order the shapes are made in, so each drawing always comes out the same.
function shapeMaker(number) {
  let seed = number * 97 + 13;
  const shaky = n => { seed = (seed * 16807 + 11) % 2147483647; return n + (seed / 2147483647 - .5) * .9; };
  const toward = (p, o, soft) => {
    const l = Math.hypot(o[0] - p[0], o[1] - p[1]), k = Math.min(soft, l / 2) / l;
    return [p[0] + (o[0] - p[0]) * k, p[1] + (o[1] - p[1]) * k];
  };
  return (corners, soft) => {
    const q = corners.map(p => p.map(shaky));
    return q.map((p, i) => (i ? 'L' : 'M') + pt(toward(p, q[(i || q.length) - 1], soft)) + 'Q' + pt(p) + ' ' + pt(toward(p, q[(i + 1) % q.length], soft))).join('') + 'Z';
  };
}

const drawFrisbee = ([x, y, deg]) => oval([x, y], 11, 3.2, deg, 'pen');

function drawBone(shape, [x, y, deg]) {
  const on = p => turn(p, deg, [x, y]), bar = shape([[-7, -2], [7, -2], [7, 2], [-7, 2]].map(on), .5);
  const ends = kind => [[-8, -2.6], [-8, 2.6], [8, -2.6], [8, 2.6]].map(p => oval(on(p), 3, 3, 0, kind)).join('');
  return path(bar, 'edge') + ends('edge') + path(bar, 'paper') + ends('paper');
}

function drawButterfly(shape, [x, y, deg], open) {
  const on = p => turn(p, deg, [x, y]), wing = (corners, soft) => path(shape(corners.map(([a, b]) => on([a * open, b])), soft), 'pen');
  const wings = [-1, 1].map(s => wing([[0, 1], [s * 3, 7], [s * 8, 6], [s * 8, 1]], 3) + wing([[0, 1], [s * 3, -8], [s * 11, -9], [s * 10, 1]], 4)).join('');
  const [end, neck, left, right] = [[0, 5], [0, -5], [-3, -10], [3, -10]].map(p => pt(on(p)));
  return wings + path(`M${end}L${neck}L${left}M${neck}L${right}`, 'wire');
}

const drawPile = (shape, dirt) => path(shape([[HOLE - 16, 97], [HOLE - 8, 97 - dirt * .8], [HOLE, 97 - dirt], [HOLE + 9, 97 - dirt * .7], [HOLE + 17, 97]], 5), 'pen');

// Dirt flies back between his legs while he digs.
const drawSpray = (x, dig) => repeat(5, i => {
  const u = (dig * .37 + i * .21) % 1;
  return dot([x - 6 - u * 48, 94 - 130 * u * (1 - u) * (1 + i * .12)], 1.3 + i % 2 * .6);
}).join('');

// z z z
const drawZs = (x, asleep) => repeat(3, i => {
  const u = asleep / 30 - i / 3, k = u % 1, size = 3 + k * 4, s = size.toFixed(1);
  if (u < 0) return '';
  const fade = Math.min(1, 2.6 * Math.sin(Math.PI * k)).toFixed(2);
  return path(`M${pt([x + 14 - k * 10 + Math.sin(k * 6) * 3, 52 - k * 40])}h${s}l${(-size).toFixed(1)} ${s}h${s}`, 'wire', ` opacity="${fade}"`);
}).join('');

function draw(f, number) {
  const { x, pose: [lift, tilt, back, front, earTilt, tailTilt], nod = 0, drop = 0, look = 1, slide = 0, asleep, dig, dirt, mouth, frisbee, bone, butterfly } = f;
  const digging = dig !== undefined;
  const shape = shapeMaker(asleep ? Math.floor(number / 5) : number);  // his outline hardly stirs while he sleeps
  const flap = f.calm ? Math.floor(number / 5) : number;

  // From a spot on his body or head to a spot on the stage.
  const body = p => turn(p, tilt, [x, 74 - lift]);
  const head = p => {
    const [a, b] = turn(p, nod - tilt * .5, [0, -15 + Math.max(0, nod) * .12 + drop]);
    return body([16 + 3 * look + a * look, b]);
  };
  const leg = (hip, angle) => shape([[-4, -4], [4, -4], [4.5, 17], [-4, 17]].map(p => body(turn(p, -angle, hip))), 3.5);

  // Made in this order, because the order sets each shape's wobble.
  const near = [shape([[-23, -10], [22, -11], [23, 9], [-22, 10]].map(body), 9), leg([-15, 6], back), leg([14, 6], front)];
  const far = [leg([-8, 5], Math.min(90, back + 12)), leg([20, 5], digging ? 28 - front : Math.min(90, front + 12))];
  const face = shape([[-13, -13], [9, -13], [12, -4], [23, -3], [23, 8], [8, 11], [-12, 10]].map(head), 7);
  const ear = shape([[-4, -2], [4, -2], [5, 15], [-6, 15]].map(p => head(turn(p, earTilt, [-7, -9]))), 4.5);
  const pile = dirt ? drawPile(shape, dirt) : '';
  const tail = [[0, 0], [-11, 0], [-11, -12]].map(p => pt(body(turn(p, -tailTilt, [-21, -5]))));
  const eye = asleep ? path(`M${pt(head([2, -4]))}Q${pt(head([5, -.5]))} ${pt(head([8, -4]))}`, 'wire') : dot(head([5, -4]), 1.7);
  const ground = d => `<g transform="translate(${(-slide).toFixed(1)} 0)">${d}</g>`;

  // Back to front.
  return [
    digging ? drawSpray(x, dig) : '',
    ground((frisbee ? drawFrisbee(frisbee) : '') + (bone ? drawBone(shape, bone) : '') +
      (bone && dirt ? path('M180 98H226V112H180Z', 'paper') : '')),  // hides the part of the bone below the ground
    ...far.map(d => path(d, 'pen')),
    path(`M${tail[0]}Q${tail[1]} ${tail[2]}`, 'pen tail'),
    filled(near),
    mouth === 'frisbee' ? drawFrisbee([...head([29, 5]), nod + tilt * .5]) : '',
    path(face, 'pen'), path(ear, 'pen'), eye, dot(head([22, -1]), 2.8),
    mouth === 'bone' ? drawBone(shape, [...head([21, 8]), nod + tilt * .5 - 8]) : '',
    ground(pile),
    butterfly ? drawButterfly(shape, butterfly, flap % 2 ? 1 : .6) : '',
    asleep ? drawZs(x, asleep) : '',
  ].join('');
}

// ── PLAYING ──
const stage = document.getElementById('pup-stage');
let timer = null, playing = { frames: [], i: -1 }, inView = true;

const paint = () => { stage.innerHTML = draw(playing.frames[playing.i], playing.i); };

// Nobody can see him when he's scrolled out of view, so time passes but nothing is drawn.
new IntersectionObserver(seen => {
  inView = seen[seen.length - 1].isIntersecting;
  if (inView && playing.i >= 0) paint();
}).observe(stage.ownerSVGElement);

function show(frames, i, waits) {
  playing = { frames, i };
  if (inView) paint();
  if (i + 1 < frames.length) timer = setTimeout(show, FRAME_MS, frames, i + 1, waits);
  else if (waits) timer = setTimeout(show, FRAME_MS, waits, 0, waits);
}

// Plays some drawings once, then the waiting ones over and over. For people who ask their device for
// less motion, it's only ever the last drawing.
const wantsStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function start(frames, waits) {
  clearTimeout(timer);
  if (wantsStill()) show(frames.slice(-1), 0);
  else timer = setTimeout(show, playing.i < 0 ? 400 : 60, frames, 0, waits);  // the first time, wait for the welcome to appear
}

// Moves the story on to a screen's scene, starting from whatever the pup is doing now.
export function play(scene) {
  const now = playing.frames[playing.i], onStage = now && now.x > -30 && now.x < 400;
  if (onStage && scene === NAP && !wantsStill()) {
    const frames = goesToBed(now);
    return start(frames, frames.slice(-SLEEP_LOOP));
  }
  const { frames, waits } = SCENES[scene];
  start([...(onStage ? leaves(now) : []), ...frames()], waits());
}

// The thank-you screen: he sleeps right through the change, and then the butterfly finds him. If he
// isn't asleep yet, it waits until he is.
export function visit() {
  const now = playing.frames[playing.i], next = playing.frames.slice(playing.i + 1);
  const asleep = (now && now.asleep) || 0, nodsOff = next.findIndex(f => f.asleep);
  const settles = asleep || nodsOff < 0 ? [] : next.slice(0, nodsOff);
  const returns = butterflyReturns(asleep, next.at(-1) || now || {});
  start([...settles, ...returns], returns.slice(-SLEEP_LOOP));
}
