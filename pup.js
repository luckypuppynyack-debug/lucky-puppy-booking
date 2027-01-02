// ── BISCUIT'S STORY ──
// Stop motion doodles of Biscuit, a chubby pup. There is one stage, which stays put while the words
// around it change, so the ground line never moves.
//
// Booking:
//   1. He sits between his ball (daycare) and his overnight bag (boarding).
//   2. He fetches the one that's chosen.  3. He takes it to where the skit happens, and waits.
//   4. The skit plays (see SKITS). Daycare: he loads his ball in a launcher and bows until it's
//      thrown, then fetches it, with a different catch each time.
//      Boarding: he unpacks a treat jar and hops into bed. A treat pops out of the jar, he catches it
//      from his bed (three ways again), then lies there wide awake.
//
// Meet & greet:
//   1. He catches a frisbee.  2. A butterfly lands on his nose and the frisbee falls.
//   3. He finds a bone, ignores the butterfly, buries the bone, then looks for the butterfly.
//   4. He falls asleep.
//   Thank-you screen: he sleeps on, and the butterfly comes back and lands on his nose.
// Between screens he runs off to the right (after the butterfly, if it's there), then comes back in
// from the left. For his nap, though, we follow him there and he never leaves.
//
// The page uses only play(scene), visit(), book(page, toy) and playAgain(),
// at the bottom. It's decoration: the form works without it.
//
// To change the story, edit a scene. To add one, write a function that returns a list of drawings
// and add it to SCENES. Each drawing is frame(x, pose, props):
//   pose    [height off the ground, tilt (nose up is negative), back legs, front legs, ear, tail],
//           in degrees after the first; legs forward is positive
//   props   frisbee, butterfly, bone: [x, y, turn]     mouth: 'frisbee', 'bone', 'ball', 'bag', 'jar' or 'treat'
//           toys: the ones on the ground, { name: [x, y] }
//           flip: facing left                          size: 1 is Biscuit
//           raise: how high the thing he's lying on is
//           door: 0 shut to 1 open                     launcher: how far it's shaken sideways
//           bedroom: whether to draw it                waitsWith: the toy he's put down, ready to go
//           treat: [x, y, turn], in the air            jar: how far its lid is open, in degrees
//           jarSize: 1 once it's out of the bag
//           friends: other dogs, each made with frame()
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
function butterflyReturns(asleep, props) {
  const COMES = 8, LANDS = COMES + 24, perch = [BED + 46, 71];
  return repeat(180, i => {
    const left = Math.max(0, (LANDS - i) / 24), sway = Math.sin(i * .8);
    const butterfly = i < COMES ? null : [perch[0] + 170 * left, perch[1] - (50 * left + 60 * left * (1 - left)) + sway * 7 * left, sway * 18 * left];
    return sleeping(asleep + 1 + i, { ...props, butterfly, calm: i > LANDS });
  });
}

// ── THE BOOKING FORM ──
// One long strip of ground: the yard with his toys, then the place his toy's skit happens (the
// ball launcher, or his bed). "slide" is
// how far along it we're looking. Places are where things are on the strip.
const MIDDLE = 180;
const YARD = 0, PORCH = 400;
const DOOR = PORCH + 290, LAUNCHER = PORCH + 262, JAR = PORCH + 131, BED_AT = PORCH + 158;
// Each toy's place, where he stands to reach it, and how far down his head goes.
const TOYS = { ball: { at: [48, 91], from: 95, nod: 46 }, bag: { at: [312, 76], from: 268, nod: 30 } };
const SIT = { lift: -5, tilt: -22, back: 68, front: -22 };
const BOW = [-5.5, 20, 20, 88, 0];  // front end down, tail up: let's play

// Partway (0 to 1) from standing to sitting.
const sitting = (tail, down = 1) => [SIT.lift * down, SIT.tilt * down, SIT.back * down, SIT.front * down, 0, tail];
const ease = u => u * u * (3 - 2 * u);

// What's on the porch, before the skit starts.
const PORCHES = { door: { door: 0 }, launcher: { launcher: 0 }, bedroom: { bedroom: true } };

// The yard and porch, with one toy in his mouth (or none) and the rest where they belong.
function outside(held, slide) {
  const toys = Object.fromEntries(Object.entries(TOYS).filter(([name]) => name !== held).map(([name, { at }]) => [name, at]));
  return { mouth: held, toys, slide, ...(held && PORCHES[SKITS[held].porch]) };
}

// From wherever he is to sitting in the yard or on the porch with the chosen toy, or with none. He
// puts back one he already has if it isn't the right one.
function goesTo(place, toy, now) {
  const frames = [];
  let x = now ? now.x : -46, slide = now ? now.slide : YARD, held = now && TOYS[now.mouth] ? now.mouth : undefined;
  const stop = place === PORCH && SKITS[toy].stops || MIDDLE;
  const add = (pose, props) => frames.push(frame(x, pose, { ...outside(held, slide), ...props }));
  const runTo = (to, along = slide) => {
    const fromX = x, fromSlide = slide, start = x + slide, end = to + along, way = Math.sign(end - start);
    const steps = Math.round(Math.abs(end - start) / 21);
    // He clears any toy on the way: a little hop over the ball, a proper leap over the bag.
    const inWay = Object.keys(TOYS).find(name => name !== held && (TOYS[name].at[0] - start) * way > 0 && (end - TOYS[name].at[0]) * way > 0);
    for (let i = 1; i <= steps; i++) {
      x = fromX + (to - fromX) * i / steps;
      slide = fromSlide + (along - fromSlide) * ease(i / steps);
      add(strides(i, inWay ? (x + slide - TOYS[inWay].at[0]) * way : 99, inWay === 'bag'), { flip: way < 0 });
    }
  };
  const swap = (name, after) => {
    const { from, nod } = TOYS[name], flip = from < MIDDLE;
    runTo(from, YARD);
    add(stand(-20), { flip, nod: nod * .6 });
    add([1, 9, -8, 16, -10, -25], { flip, nod });
    held = after;
    add([1, 6, -6, 12, -5, -5], { flip, nod: nod * .6 });
    add(stand(-25), { flip, nod: -6 });
  };
  if (now && now.waitsWith) {  // picks up what he put down
    frames.push(...PICKS_UP[now.waitsWith]());
    held = now.waitsWith;
    x = frames.at(-1).x;
    add(stand(-25), { nod: -6, flip: frames.at(-1).flip });
  }
  if (held && held !== toy) swap(held, undefined);
  if (toy && held !== toy) swap(toy, toy);
  if (Math.abs(x + slide - stop - place) > 3) {
    runTo(stop, place);
    if (stop !== MIDDLE) return frames;  // no need to sit: there's more to do
    add(stand(-25), {});
    add(sitting(-10, .5), {});
  }
  add(sitting(wag(0)), {});
  return frames;
}

// He sits and wags, mostly looking ahead. Now and then he turns slowly to look behind him: at his
// ball in the yard, or for you on the porch. (Looking back needs his head lifted, because his back
// slopes down that way.)
const LOOKS_AHEAD = 92, LOOKS_BACK = 24;  // how many drawings he holds each for; about 10 a second
const HEAD_TURN = [[.8, -2], [.6, -5], [.4, -8], [-.4, -20], [-.6, -23], [-.8, -25]];  // look, nod

function sitsAndWaits(place, toy) {
  const ahead = repeat(LOOKS_AHEAD, () => [1, 0]), back = repeat(LOOKS_BACK, () => [-1, -26]);
  const justSits = toy && place === YARD;
  return (justSits ? ahead : [...ahead, ...HEAD_TURN, ...back, ...[...HEAD_TURN].reverse()])
    .map(([look, nod], i) => frame(MIDDLE, sitting(wag(i)), { ...outside(toy, place), look, nod }));
}

// He gets up as the door swings open.
const OPENING = [0, 0, .3, .7, 1, 1];
const doorOpens = toy => OPENING.map((door, i) => frame(MIDDLE, i ? stand(wag(i)) : sitting(-10, .5), { ...outside(toy, PORCH), door }));

// Daycare: the ball launcher. He loads the ball, backs up and bows until it's thrown. Then he leaps
// over the launcher, catches the ball, brings it back and loads it again. Distances here are along the
// strip of ground, and onStrip() works out where that is on the stage.
const onStrip = (at, x, pose, props) => frame(x, pose, { slide: at - x, launcher: 0, ...props });
const ballAt = (x, y) => ({ toys: { ball: [x, y] } });
const LOADED = { waitsWith: 'ball', ...ballAt(LAUNCHER, 68) };  // peeking out of the funnel
const LOADS_FROM = LAUNCHER - 43, LEAP = 33;
const CHASE = { from: LOADS_FROM - 38, starts: 2, speed: 27, x: 124 };  // "starts" is in drawings, "x" is on the stage

function loadsBall() {
  const home = MIDDLE + PORCH, near = LOADS_FROM - PORCH, held = { mouth: 'ball' };
  return [
    onStrip(home, MIDDLE, stand(-25), held),
    onStrip(home + 20, MIDDLE + 20, RUN[3], held),
    onStrip(LOADS_FROM, near, stand(-10), { ...held, nod: -10 }),
    onStrip(LOADS_FROM, near, stand(-25), { ...held, nod: -4 }),
    ...repeat(3, i => onStrip(LOADS_FROM, near, stand(flick(i)), { ...LOADED, nod: 6 })),
    ...repeat(3, i => {
      const at = LOADS_FROM + (CHASE.from - LOADS_FROM) * (i + 1) / 3;
      return onStrip(at, at - PORCH, [i % 2 * 2, 0, flick(i, -14, 14), flick(i, 14, -14), 0, flick(i)], LOADED);
    }),
  ];
}

// Now and then the launcher gives a little shake, to keep him guessing.
const bowsAndWaits = () => repeat(96, i => onStrip(CHASE.from, CHASE.from - PORCH, [...BOW, wag(i)], { ...LOADED, nod: -20, launcher: i > 85 ? flick(i, -.8, .8) : 0 }));

// Partway through a flip, his head goes around with his body instead of staying level.
const flipping = (moves, lift, tilt, ...legs) => [moves, [lift, tilt, ...legs], { nod: tilt * .55 }];

// Ways to catch it. They take turns.
//   caught  how many drawings after it's thrown      reach  where his mouth is then: [ahead of him, height]
//   bounces the ball's path: [drawing it lands, how far it's gone, how high it went]; the last one is the catch
//   grab    his poses as he goes for it, [pose, props]
//   after   what he does next, [how far he moves, pose, props]
const CATCHES = [
  // Leaps for it after the bounce.
  {
    caught: 24, reach: [46, 38], bounces: [[14, 416, 64], [20, 476, 26], [24, null, 8]],
    grab: [[[12, -24, -25, 40, 25, 0]], [[22, -24, -45, 45, 45, -10]]],
    after: [[16, [26, -10, -45, 45, 55, -15]], [20, [10, 9, -10, 20, 60, -20]], [10, SKID]],
  },
  // Gets it in the air and does a backflip.
  {
    caught: 21, reach: [36, 24], bounces: [[21, null, 34]],
    grab: [[[14, -22, -30, 40, 20, 0]], [[28, -34, -45, 45, 40, -10]]],
    after: [flipping(18, 22, -85, -35, 40, 30, -10), flipping(16, 29, -145, 30, 40, 10, 0), flipping(16, 33, -205, 40, 45, 0, 10), flipping(16, 36, -265, 40, 40, 20, 10),
      flipping(14, 21, -325, 20, 20, 40, 0), [10, [4, 10, 15, -12, 30, -10]], [6, SKID]],
  },
  // It stays low, so he slides in on his belly.
  {
    caught: 24, reach: [45, 91], bounces: [[12, 356, 48], [17, 416, 12], [24, null, 0]],
    grab: [[[2, 10, -30, 50, 20, 0], { nod: 6 }], [[-7, 4, -74, 82, 30, -10], { nod: 8, drop: 4 }], [[-10, 0, -84, 88, 35, -15], { nod: 8, drop: 7 }]],
    after: [[20, [-10, 0, -84, 88, 30, -15], { nod: 5, drop: 7 }], [13, [-10, 0, -84, 88, 20, -10], { nod: 4, drop: 7 }], [7, [-10, 0, -84, 88, 10, 0], { nod: 0, drop: 6 }],
      [3, [-10, 0, -84, 88, 0, 10], { nod: -6, drop: 4 }], [0, [-2, -8, 34, 30, 0, 0]], [0, [0, 0, 0, 0, 0, -10]]],
  },
];

function fetchesBall({ caught, reach, bounces, grab, after }) {
  const held = { mouth: 'ball' }, end = CHASE.from + (caught - CHASE.starts) * CHASE.speed;
  const over = (i, at, way) => strides(i, (at - LAUNCHER) * way, true, LEAP);
  const spout = [LAUNCHER + 24, 70];
  const ball = t => {
    const n = bounces.findIndex(([lands]) => t <= lands), [lands, gone, high] = bounces[n];
    const [from, x1, y1] = n ? [bounces[n - 1][0], spout[0] + bounces[n - 1][1], 91] : [0, ...spout];
    const [x2, y2] = gone === null ? [end + reach[0], reach[1]] : [spout[0] + gone, 91], u = (t - from) / (lands - from);
    return ballAt(x1 + (x2 - x1) * u, y1 + (y2 - y1) * u - 4 * high * u * (1 - u));
  };
  const home = MIDDLE + PORCH, start = CHASE.from - PORCH;
  let at = end;
  const catches = after.map(([moves, pose, props]) => onStrip(at += moves, CHASE.x, pose, { ...held, ...props }));
  const trot = Math.round((at - home) / 30);
  return [
    // It rumbles, the ball drops in, and pop!
    ...repeat(5, i => onStrip(CHASE.from, start, [...BOW, flick(i)], { ...ballAt(LAUNCHER, 68 + i * 3), nod: -20, launcher: flick(i, -1.3, 1.3) })),
    ...repeat(caught, t => {
      const ran = Math.max(0, t - CHASE.starts + 1) * CHASE.speed, here = CHASE.from + ran;
      const x = start + (CHASE.x - start) * ease(Math.min(1, t / 9)), props = { ...ball(t), launcher: t < 2 ? -3 : 0 };
      const [pose, more] = grab[t - caught + grab.length] || (ran ? [over(t, here, 1)] : [stand(-25, 12), { nod: -14 }]);
      return onStrip(here, x, pose, { ...props, ...more });
    }),
    // Got it! A proud wag, then he trots home and loads it again.
    ...catches,
    ...repeat(6, i => onStrip(at, CHASE.x, stand(wag(i)), held)),
    ...repeat(trot, i => {
      const u = (i + 1) / trot, here = at + (home - at) * u;
      return onStrip(here, CHASE.x + (MIDDLE - CHASE.x) * ease(u), over(i, here, -1), { ...held, flip: true });
    }),
    ...loadsBall(),
  ];
}

let throws = 0;
const nextThrow = () => fetchesBall(CATCHES[throws++ % CATCHES.length]);

// Another daycare skit: friends at the door. One comes out and runs to his spot. "t" counts drawings since the door opened.
const FRIENDS = [
  { leaves: 0, spot: 165, size: .72, ears: 'up' },
  { leaves: 6, spot: 236, size: .9, ears: 'dark' },
];
function comesOut({ leaves, spot, size, ears }, t) {
  const i = t - leaves, outX = DOOR - PORCH, from = 3, look = { ears, flip: true };
  if (i < 0) return null;
  if (i < from) return frame(outX, stand(flick(i)), { ...look, size: size * (.7 + i * .1) });  // nearer with each drawing
  const x = outX - (i - from + 1) * 19;
  return x > spot ? frame(x, RUN[i % 4], { ...look, size }) : frame(spot, stand(wag(t)), { ...look, size });
}

// He runs off a little way so they chase him, drops the ball and bows: let's play!
const PLAYS = { x: 78, ball: [PORCH + 126, 91] };
function friendsComeOut() {  // (starts once the door is open)
  const { x, ball } = PLAYS, scene = { ...outside(undefined, PORCH), toys: { ball }, door: 1 };
  const carrying = { ...scene, toys: {}, mouth: 'ball' };
  return [
    ...repeat(4, i => frame(MIDDLE, stand(wag(i)), carrying)),
    ...repeat(5, i => frame(MIDDLE + (x - MIDDLE) * (i + 1) / 5, RUN[i % 4], { ...carrying, flip: true })),
    frame(x, stand(-20), carrying),
    frame(x, [1, 9, -8, 16, -10, -25], { ...carrying, nod: 40 }),
    frame(x, [1, 6, -6, 12, -5, -5], { ...scene, nod: 20 }),
    ...repeat(8, i => frame(x, [...BOW, wag(i)], { ...scene, nod: -22 })),
    ...repeat(4, i => frame(x, stand(wag(i)), scene)),
  ].map((f, t) => ({ ...f, friends: FRIENDS.map(friend => comesOut(friend, t)).filter(Boolean) }));
}

// Everyone wags. Once in a while the little one bounces, and Biscuit bows back.
function playsTogether() {
  const scene = { ...outside(undefined, PORCH), toys: { ball: PLAYS.ball }, door: 1 };
  const BOUNCES = [60, 66], BOWS = 74, hop = [5, 9, 5, 0, 0, 0];
  return repeat(96, i => {
    const bounce = BOUNCES.map(start => hop[i - start] || 0).reduce((a, b) => a + b), bows = i >= BOWS && i < BOWS + 12;
    const friends = FRIENDS.map(({ spot, size, ears }, n) =>
      frame(spot, [n ? 0 : bounce, 0, 0, 0, 0, wag(i + n)], { size, ears, flip: true }));
    return frame(PLAYS.x, bows ? [...BOW, wag(i)] : stand(wag(i)), { ...scene, nod: bows ? -22 : 0, friends });
  });
}

// Boarding: a goodnight treat. He unpacks a treat jar beside his bed, hops in and turns around to
// watch it. Its lid pops open, a treat flies out, and he catches it from his bed, munches it and lies
// down. He isn't sleepy yet. Once he's in bed, he stays there.
const UNPACKS = JAR - PORCH - 42, FLOOR_BAG = [PORCH + UNPACKS - 44, 76];
const MATTRESS = 17, IN_BED = BED_AT - PORCH + 52;
const byBed = (x, pose, props) => frame(x, pose, { slide: PORCH, bedroom: true, toys: { bag: FLOOR_BAG }, ...props });
const inBed = (pose, props) => byBed(IN_BED, pose, { raise: MATTRESS, jar: 0, flip: true, ...props });
const REACHES = [1, 9, -8, 16, -10];  // front end down, into the bag
const lying = tail => [-13, 0, 88, 88, 0, tail];

function unpacks() {
  const held = { toys: {}, mouth: 'bag' }, back = { waitsWith: 'bag', flip: true };
  return [
    // Puts his bag down behind him and roots around in it.
    byBed(UNPACKS, stand(-25), held),
    byBed(UNPACKS, stand(-20), { ...held, flip: true, nod: 18 }),
    byBed(UNPACKS, [...REACHES, -25], { ...held, flip: true, nod: 30 }),
    byBed(UNPACKS, [1, 6, -6, 12, -5, -5], { ...back, nod: 18 }),
    ...repeat(6, i => byBed(UNPACKS, [...REACHES, flick(i)], { ...back, nod: flick(i, 42, 32) })),
    // Out comes the jar. He turns around and puts it down by the bed.
    ...[[30, .45], [14, .7], [-4, .9], [-20, 1]].map(([nod, jarSize], i) =>
      byBed(UNPACKS, [0, i * -1.5, 0, 0, 0, flick(i)], { ...back, mouth: 'jar', nod, jarSize })),
    ...repeat(3, i => byBed(UNPACKS, stand(flick(i)), { waitsWith: 'bag', mouth: 'jar', nod: -20 })),
    byBed(UNPACKS, stand(-20), { waitsWith: 'bag', jar: 0, nod: -12 }),
    byBed(UNPACKS, stand(-25), { waitsWith: 'bag', jar: 0 }),
  ];
}

function hopsInBed() {
  const set = { waitsWith: 'bag', jar: 0 };
  return [
    byBed(UNPACKS - 6, [-3, 2, 20, -10, 5, -20], { ...set, nod: -6 }),
    byBed(UNPACKS + 18, [16, -24, -40, 48, 30, 10], set),
    byBed(UNPACKS + 50, [37, -14, -48, 46, 45, 0], set),
    byBed(UNPACKS + 86, [42, -2, -46, 46, 50, -5], set),
    byBed(IN_BED - 6, [30, 8, -30, 32, 45, -10], set),
    inBed(SKID, { ...set, flip: false }),
    inBed(stand(-25), { ...set, flip: false }),
    inBed(stand(5), set),
    inBed(stand(-25), set),
    inBed(sitting(-10, .5), set),
  ];
}

// He sits up in bed and wags, watching the jar. Now and then its lid rattles, and he perks up.
const watchesJar = () => repeat(96, i => {
  const rattles = i > 83;
  return inBed(sitting(wag(i)), { waitsWith: 'bag', jar: rattles ? flick(i, 9, 1) : 0, nod: rattles ? -2 : 6 });
});

// The treat's way from one spot on the strip to another, over this many drawings.
const tossed = (from, to, count, high, spins = 1) => repeat(count, t => {
  const u = (t + 1) / count;
  return [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u - 4 * high * u * (1 - u), 360 * spins * u];
});
// Where a spot on his head is, along the strip: his mouth, or the top of his nose.
const MOUTH = [21, 8], NOSE = [18, -6.5];
const spotOn = (f, spot) => {
  const [x, y] = joints(f).head(spot);
  return [(f.flip ? 2 * f.x - x : x) + PORCH, y];
};
const JAR_TOP = [JAR, 62];
const sitsStill = (nod, ear = 0) => inBed([...sitting(0).slice(0, 4), ear, -6], { nod });

// It flies out of the jar and comes down where he catches it, after these poses.
function catchesIn(air, got, high) {
  const flight = tossed(JAR_TOP, spotOn(got, MOUTH), air.length + 1, high);
  return [...air.map((f, t) => ({ ...f, treat: flight[t] })), { ...got, mouth: 'treat' }];
}

// Ways to catch it, and the pose he munches it in. They take turns.
const TREAT_CATCHES = [
  // Hops up for it.
  {
    eats: tail => sitting(tail),
    catches: () => [
      ...catchesIn([
        sitsStill(-4), sitsStill(-12), sitsStill(-18), sitsStill(-22), sitsStill(-24),
        inBed([-3, -8, 30, 20, -5, -20], { nod: -22 }),
        inBed([5, -28, -30, 20, 20, 0], { nod: -14 }),
      ], inBed([13, -30, -38, 40, 50, -15], { nod: -12 }), 25),
      inBed([8, -12, -15, 30, 60, -20], { mouth: 'treat' }),
      inBed(SKID, { mouth: 'treat' }),
      inBed(sitting(-10, .5), { mouth: 'treat' }),
    ],
  },
  // It lands on his nose. He holds very still... then flips it up and snaps it.
  {
    eats: tail => sitting(tail),
    catches: () => {
      const balances = repeat(18, i => sitsStill(10 + (i > 3 ? flick(i >> 1, -1.5, 1.5) : 3 - i), 10));
      const tips = sitsStill(26), flips = sitsStill(-34, 30), got = sitsStill(-20, 20), onNose = f => ({ ...f, treat: [...spotOn(f, NOSE), 11 - f.nod] });
      return [
        ...tossed(JAR_TOP, spotOn(balances[0], NOSE), 10, 36).slice(0, -1).map((treat, i) => ({ ...sitsStill(-4 - Math.min(i, 9 - i) * 4), treat })),
        ...[...balances, tips].map(onNose),
        ...tossed(spotOn(tips, NOSE), spotOn(got, MOUTH), 7, 20, 2).slice(0, -1).map(treat => ({ ...flips, treat })),
        ...[got, sitsStill(-8)].map(f => ({ ...f, mouth: 'treat' })),
      ];
    },
  },
  // Too comfy to get up: he flops down and lets it drop in.
  {
    eats: lying,
    catches: () => catchesIn([
      sitsStill(-6), sitsStill(-16), sitsStill(-22),
      inBed([-5, -8, 60, 30, 0, 0], { nod: -22 }), inBed([-10, 0, 76, 70, 0, 15], { nod: -20 }),
      ...repeat(8, i => inBed(lying(26 + wag(i)), { nod: -22 })),
    ], inBed(lying(26), { nod: -18 }), 46),
  },
];

// Its lid flies open, and drops shut a little later.
const lidAt = t => t < 1 ? 60 : t < 12 ? 105 : Math.max(0, 105 - (t - 11) * 35);

let treats = 0;
function nextTreat() {
  const { catches, eats } = TREAT_CATCHES[treats++ % TREAT_CATCHES.length];
  return [
    ...repeat(6, i => inBed(sitting(wag(i)), { jar: flick(i, 14, 2), nod: -2 })),
    ...catches().map((f, t) => ({ ...f, jar: lidAt(t) })),
    ...repeat(12, i => inBed(eats(eats === lying ? 26 + wag(i) : wag(i)), { mouth: i < 2 ? 'treat' : undefined, nod: flick(i >> 1, 8, -3) })),
    ...(eats === lying ? [] : [[-6, -10, 76, 40, 0, 0], [-10, 0, 80, 72, 0, 15]].map(pose => inBed(pose))),
  ];
}

// Lies there wide awake, wagging. Once in a while he rests his chin on his paws.
const liesAwake = () => repeat(120, i => {
  const rests = ease(Math.max(0, Math.min(1, (i - 70) / 6, (116 - i) / 6)));
  return inBed(lying(26 + wag(i) * (.9 - .6 * rests)), { nod: 5 * rests, drop: 7 * rests });
});

// One more: he sits up for it.
const oneMore = () => [inBed([-7, 0, 50, 45, 8, 0], { nod: -6 }), inBed(sitting(-10, .5)), ...nextTreat()];

// How he picks up what he put down, if the page goes back.
const PICKS_UP = {
  ball: () => [onStrip(LOADS_FROM, LOADS_FROM - PORCH, stand(-20), { ...LOADED, nod: 6 })],
  bag: () => [  // hops out of bed and quickly packs the jar again
    ...[[86, [40, -10, -40, 44, 40, 0]], [44, [34, 6, -30, 30, 45, -10]]].map(([x, pose]) => byBed(UNPACKS + x, pose, { jar: 0, flip: true })),
    ...unpacks().reverse().filter((_, i, all) => (all.length - i) % 2),
  ],
};

// The skit for each toy. To change one, or add a new one, this is the only list to edit.
//   stops   where he stops when he gets there, if not the middle
//   porch   what's there                     readies, ready  what he does on the dates page: once, then over and
//   plays   the thank-you page               over (without these, he sits and waits)
//   waits   what he does over and over afterwards
//   again   what the button under him does
const LAUNCHES = { porch: 'launcher', readies: loadsBall, ready: bowsAndWaits, plays: nextThrow, waits: bowsAndWaits, again: nextThrow };
const MEETS_FRIENDS = { porch: 'door', plays: () => [...doorOpens('ball'), ...friendsComeOut()], waits: playsTogether };  // not in use
const BEDTIME = { stops: UNPACKS, porch: 'bedroom', readies: () => [...unpacks(), ...hopsInBed()], ready: watchesJar, plays: nextTreat, waits: liesAwake, again: oneMore };
const SKITS = { ball: LAUNCHES, bag: BEDTIME };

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
function strides(i, past, clean, high = 20) {
  const run = RUN[i % 4];
  if (!clean) return [run[0] + Math.max(0, 14 * (1 - (past / 50) ** 2)), ...run.slice(1)];
  const over = Math.abs(past) < 62 ? (1 + Math.cos(Math.PI * past / 62)) / 2 : 0, leap = [high, past * .16, -48, 48, 45, -5];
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
const dot = ([x, y], r, kind = 'ink') => `<circle class="${kind}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`;
const mirrored = (dog, x, flip) => flip ? `<g transform="translate(${(2 * x).toFixed(1)} 0) scale(-1 1)">${dog}</g>` : dog;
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

function drawBone(shape, [x, y, deg], size = 1) {
  const on = ([a, b]) => turn([a * size, b * size], deg, [x, y]), bar = shape([[-7, -2], [7, -2], [7, 2], [-7, 2]].map(on), .5);
  const ends = kind => [[-8, -2.6], [-8, 2.6], [8, -2.6], [8, 2.6]].map(p => oval(on(p), 3 * size, 3 * size, 0, kind)).join('');
  return path(bar, 'edge') + ends('edge') + path(bar, 'paper') + ends('paper');
}

function drawButterfly(shape, [x, y, deg], open) {
  const on = p => turn(p, deg, [x, y]), wing = (corners, soft) => path(shape(corners.map(([a, b]) => on([a * open, b])), soft), 'pen');
  const wings = [-1, 1].map(s => wing([[0, 1], [s * 3, 7], [s * 8, 6], [s * 8, 1]], 3) + wing([[0, 1], [s * 3, -8], [s * 11, -9], [s * 10, 1]], 4)).join('');
  const [end, neck, left, right] = [[0, 5], [0, -5], [-3, -10], [3, -10]].map(p => pt(on(p)));
  return wings + path(`M${end}L${neck}L${left}M${neck}L${right}`, 'wire');
}

// The front door, hinged on its right, with a paw in its window.
function drawDoor(shape, x, open) {
  const wide = 46 - 35 * open, edge = x + 23 - wide, slant = 5 * open;
  const box = (corners, soft) => path(shape(corners, soft), 'pen');
  const paw = [[0, 3, 4.2], [-5, -3, 1.9], [0, -5.5, 1.9], [5, -3, 1.9]].map(([a, b, r]) => dot([x + a, 36 + b], r)).join('');
  return box([[x - 29, 8], [x + 29, 8], [x + 29, 97], [x - 29, 97]], 3) + box([[x - 23, 14], [x + 23, 14], [x + 23, 97], [x - 23, 97]], 2) +
    (open ? box([[edge, 14 + slant], [x + 23, 14], [x + 23, 97], [edge, 97 - slant / 2]], 1) : oval([x, 36], 13, 13, 0, 'pen') + paw) +
    dot([edge + 5, 62], 2);
}

// The ball launcher: a little box with a funnel on top and a spout on the right.
function drawLauncher(shape, x) {
  const box = (corners, soft) => path(shape(corners.map(([a, b]) => [x + a, b]), soft), 'pen');
  return box([[13, 82], [25, 68], [32, 74], [19, 91]], 2) + box([[-15, 70], [15, 70], [8, 80], [-8, 80]], 2) +
    box([[-19, 79], [19, 79], [21, 97], [-21, 97]], 5) + dot([x - 10, 88], 2);
}

const drawTreat = (shape, place) => drawBone(shape, place, .72);

// The treat jar, with a bone on it. Its lid is hinged on the left, away from the bed. (x, y) is the middle of its base.
function drawJar(shape, [x, y], open, size = 1) {
  const on = ([a, b]) => [x + a * size, y + b * size], lid = p => on(turn(p, -open, [-14, -26]));
  return path(shape([[-14, -25], [14, -25], [17, 0], [-17, 0]].map(on), 6 * size), 'pen') + drawBone(shape, [...on([0, -12]), -12], .6 * size) +
    oval(lid([14, -7]), 2.6 * size, 2.6 * size, 0, 'pen') + path(shape([[-3, -4], [31, -4], [31, 2], [-3, 2]].map(lid), 2 * size), 'pen');
}
// Where the jar goes when he holds it by the knob on its lid.
const hangs = ([x, y], size) => [x, y + 33 * size];

// The bed, with the moon and stars over it. x is its left side.
function drawBedroom(shape, x) {
  const box = (corners, soft) => path(shape(corners.map(([a, b]) => [x + a, b]), soft), 'pen');
  const star = (a, b) => path(`M${pt([x + a - 3, b])}h6M${pt([x + a, b - 3])}v6`, 'wire');
  return path(`M${pt([x - 116, 10])}A14 14 0 1 0 ${pt([x - 102, 31])}A12 12 0 0 1 ${pt([x - 116, 10])}Z`, 'pen') + star(-66, 16) + star(82, 14) + star(126, 30) +
    box([[140, 52], [148, 52], [148, 97], [140, 97]], 2) + oval([x + 144, 50], 4.5, 4.5, 0, 'pen') +
    box([[0, 70], [7, 70], [7, 97], [0, 97]], 2) + box([[110, 72], [138, 70], [139, 82], [110, 82]], 4) +
    box([[4, 80], [144, 80], [144, 91], [4, 91]], 3);
}

const drawBall = (shape, [x, y]) => oval([x, y], 5.5, 5.5, 0, 'pen') + path(`M${pt([x - 4, y - 3])}Q${pt([x + 1, y])} ${pt([x - 3, y + 4])}`, 'wire');

// His overnight bag, hanging from the top of its handle.
function drawBag(shape, [x, y]) {
  const body = shape([[-13, 7], [13, 7], [14, 20], [-14, 20]].map(([a, b]) => [x + a, y + b]), 4);
  return path(`M${pt([x - 6, y + 8])}Q${pt([x - 6, y])} ${pt([x, y])}Q${pt([x + 6, y])} ${pt([x + 6, y + 8])}`, 'pen tail') +
    path(body, 'pen') + path(`M${pt([x - 9, y + 11])}H${(x + 9).toFixed(1)}`, 'wire');
}
const DRAW_TOY = { ball: drawBall, bag: drawBag };

const drawPile = (shape, dirt) => path(shape([[HOLE - 16, 97], [HOLE - 8, 97 - dirt * .8], [HOLE, 97 - dirt], [HOLE + 9, 97 - dirt * .7], [HOLE + 17, 97]], 5), 'pen');

// Dirt flies back between his legs while he digs.
const drawSpray = (x, dig) => repeat(5, i => {
  const u = (dig * .37 + i * .21) % 1;
  return dot([x - 6 - u * 48, 94 - 130 * u * (1 - u) * (1 + i * .12)], 1.3 + i % 2 * .6);
}).join('');

// z z z
const drawZs = (x, asleep, raise) => repeat(3, i => {
  const u = asleep / 30 - i / 3, k = u % 1, size = 3 + k * 4, s = size.toFixed(1);
  if (u < 0) return '';
  const fade = Math.min(1, 2.6 * Math.sin(Math.PI * k)).toFixed(2);
  return path(`M${pt([x + 14 - k * 10 + Math.sin(k * 6) * 3, 52 - k * 40 - raise])}h${s}l${(-size).toFixed(1)} ${s}h${s}`, 'wire', ` opacity="${fade}"`);
}).join('');

// How to get from a spot on his body or head to a spot on the stage.
function joints({ x, pose: [lift, tilt], nod = 0, drop = 0, look = 1, raise = 0, size = 1 }) {
  const body = ([a, b]) => turn([a * size, b * size], tilt, [x, 97 - (23 + lift) * size - raise]);
  const head = p => {
    const [a, b] = turn(p, nod - tilt * .5, [0, -15 + Math.max(0, nod) * .12 + drop]);
    return body([16 + 3 * look + a * look, b]);
  };
  return { body, head };
}

// Any dog. The shapes are made straight away, because the order they're made in sets their wobble;
// what comes back draws them.
function makeDog(shape, dog) {
  const { x, pose: [, tilt, back, front, earTilt, tailTilt], nod = 0, size = 1, ears, flip, asleep, dig, mouth, jarSize = 1 } = dog;
  const { body, head } = joints(dog);
  const leg = (hip, angle) => shape([[-4, -4], [4, -4], [4.5, 17], [-4, 17]].map(p => body(turn(p, -angle, hip))), 3.5 * size);

  const near = [shape([[-23, -10], [22, -11], [23, 9], [-22, 10]].map(body), 9 * size), leg([-15, 6], back), leg([14, 6], front)];
  const far = [leg([-8, 5], Math.min(90, back + 12)), leg([20, 5], dig === undefined ? Math.min(90, front + 12) : 28 - front)];
  const face = shape([[-13, -13], [9, -13], [12, -4], [23, -3], [23, 8], [8, 11], [-12, 10]].map(head), 7 * size);
  const ear = ears === 'up'
    ? shape([[-5, 2], [5, 0], [-3, -14]].map(p => head(turn(p, earTilt, [-7, -9]))), 2)
    : shape([[-4, -2], [4, -2], [5, 15], [-6, 15]].map(p => head(turn(p, earTilt, [-7, -9]))), 4.5 * size);
  const tail = [[0, 0], [-11, 0], [-11, -12]].map(p => pt(body(turn(p, -tailTilt, [-21, -5]))));
  const eye = asleep ? path(`M${pt(head([2, -4]))}Q${pt(head([5, -.5]))} ${pt(head([8, -4]))}`, 'wire') : dot(head([5, -4]), 1.7);

  return () => {
    const drawn = [
      ...far.map(d => path(d, 'pen')),
      path(`M${tail[0]}Q${tail[1]} ${tail[2]}`, 'pen tail'),
      filled(near),
      mouth === 'frisbee' ? drawFrisbee([...head([29, 5]), nod + tilt * .5]) : '',
      path(face, 'pen'), path(ear, ears === 'dark' ? 'pen ink' : 'pen'), eye, dot(head([22, -1]), size < .8 ? 2.2 : 2.8),
      mouth === 'bone' ? drawBone(shape, [...head([21, 8]), nod + tilt * .5 - 8]) : '',
      mouth === 'ball' ? drawBall(shape, head([24, 7])) : '',
      mouth === 'bag' ? drawBag(shape, head([19, 8])) : '',
      mouth === 'jar' ? drawJar(shape, hangs(head([21, 9]), jarSize), 0, jarSize) : '',
      mouth === 'treat' ? drawTreat(shape, [...head(MOUTH), nod + tilt * .5]) : '',
    ].join('');
    return mirrored(drawn, x, flip);
  };
}

// Ember, Lucky's own dog: a stout kelpie type with upright ears, black with tan and white markings.
// She takes the same poses as Biscuit. To put her in a scene, add her to its friends with
// ember: true, as in frame(165, stand(wag(i)), { ember: true }). Sitting, her pose is
// [-6, -25, 65, -25, 0, tail]; lying down, [-12.5, 0, 88, 88, 0, tail] with nod 5 and drop 7.
function makeEmber(shape, { x, pose: [lift, tilt, back, front, , tailTilt], nod = 0, drop = 0, flip, asleep }) {
  const body = p => turn(p, tilt, [x, 74 - lift]);
  const head = p => {
    const [a, b] = turn(p, nod - tilt * .55, [0, -17 + drop]);
    return body([18 + a, b]);
  };
  const onBody = (corners, soft) => shape(corners.map(body), soft), onHead = (corners, soft) => shape(corners.map(head), soft);
  const between = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];

  // White paws, and tan down to them.
  const leg = (hip, angle) => {
    const on = corners => corners.map(p => body(turn(p, -angle, hip)));
    const outline = shape(on([[-4, -4], [4, -4], [4.4, 16.2], [-3.9, 16.2]]), 3.2);
    return filled([outline]) + path(shape(on([[-3.7, -4], [3.8, -4], [4.2, 10.5], [-3.7, 10.5]]), 1.5), 'tan');
  };
  const far = leg([-9, 5], Math.min(90, back + 12)) + leg([19, 5], Math.min(90, front + 12));
  const near = leg([-16, 6], back) + leg([14, 6], front);

  const [root, bend, end] = [[0, 0], [-14, 3], [-15, -14]].map(p => body(turn(p, -tailTilt, [-23, -4])));
  const tipBend = between(bend, end, .72), tip = between(between(root, bend, .72), tipBend, .72);  // the white end of the same curve
  const tail = path(`M${pt(root)}Q${pt(bend)} ${pt(end)}`, 'brush') + path(`M${pt(tip)}Q${pt(tipBend)} ${pt(end)}`, 'brush-tip');

  const coat = path(onBody([[-24, -10], [21, -11.5], [23.5, 8], [4, 10.5], [-23, 8]], 9), 'pen ink') +
    path(shape([body([-3, -9]), body([22.5, 0]), head([11, 7]), head([-12, -3])], 4), 'pen ink') +  // neck
    path(onBody([[18, -3], [22.3, -5], [22.3, 4.5], [17.5, 4]], 2), 'white');
  const farEar = path(onHead([[-2, -8], [9, -7], [6.5, -22], [3.5, -23]], 3.2), 'pen ink') + path(onHead([[2, -11], [6.6, -10.5], [5.5, -18.5], [4, -19]], 1.4), 'tan');
  const nearEar = path(onHead([[-13, -4], [1, -9], [-5, -24.5], [-8.5, -25]], 3.2), 'pen ink') + path(onHead([[-9.5, -9], [-3, -11.5], [-5.3, -20], [-7.3, -20.3]], 1.6), 'tan');
  const face = path(onHead([[-12, -12], [6, -12.5], [11.5, -4.5], [21, -2.5], [21.5, 6], [7, 10.5], [-11, 10]], 6.5), 'pen ink') +
    path(onHead([[2, 2], [10.5, -1.8], [20.3, -1.3], [20.5, 5], [7, 9.3], [-5, 9]], 3), 'tan') +
    path(onHead([[14.5, 2.8], [20.5, 2], [20.5, 5], [9, 8.8]], 1.5), 'white');
  const eye = asleep ? path(`M${pt(head([2, -4]))}Q${pt(head([5, -.5]))} ${pt(head([8, -4]))}`, 'white-wire') : dot(head([5, -4]), 1.7, 'white');

  const dog = far + tail + near + coat + farEar + face + nearEar + dot(head([6.5, -8.2]), 1.5, 'tan') + eye + dot(head([20.5, -1.5]), 2.7);
  return () => mirrored(dog, x, flip);
}

function draw(f, number) {
  const { x, slide = 0, raise = 0, asleep, dig, dirt, frisbee, bone, butterfly, toys = {}, door, launcher, jar, treat, bedroom, friends = [] } = f;
  const shape = shapeMaker(asleep ? Math.floor(number / 5) : number);  // his outline hardly stirs while he sleeps
  const flap = f.calm ? Math.floor(number / 5) : number;
  const biscuit = makeDog(shape, f), pile = dirt ? drawPile(shape, dirt) : '';
  const ground = d => `<g transform="translate(${(-slide).toFixed(1)} 0)">${d}</g>`;
  const inSight = place => place > slide - 60 && place < slide + 420;

  // Back to front.
  return [
    dig === undefined ? '' : drawSpray(x, dig),
    ground((frisbee ? drawFrisbee(frisbee) : '') + (bone ? drawBone(shape, bone) : '') +
      (bone && dirt ? path('M180 98H226V112H180Z', 'paper') : '') +  // hides the part of the bone below the ground
      (door !== undefined && inSight(DOOR) ? drawDoor(shape, DOOR, door) : '') +
      (bedroom && slide > PORCH - 360 ? drawBedroom(shape, BED_AT) : '') +
      (jar !== undefined && inSight(JAR) ? drawJar(shape, [JAR, 97], jar) : '') +
      Object.keys(toys).filter(name => inSight(toys[name][0])).map(name => DRAW_TOY[name](shape, toys[name])).join('') +
      (launcher !== undefined && inSight(LAUNCHER) ? drawLauncher(shape, LAUNCHER + launcher) : '')),  // in front, so the ball drops into it
    ...friends.map(friend => (friend.ember ? makeEmber : makeDog)(shape, friend)()),
    biscuit(),
    ground(pile),
    treat ? ground(drawTreat(shape, treat)) : '',
    butterfly ? drawButterfly(shape, butterfly, flap % 2 ? 1 : .6) : '',
    asleep ? drawZs(x, asleep, raise) : '',
  ].join('');
}

// ── PLAYING ──
const stage = document.getElementById('pup-stage');
let timer = null, playing = { frames: [], i: -1 }, inView = true, whenReady = () => {}, skit;

const paint = () => { stage.innerHTML = draw(playing.frames[playing.i], playing.i); };

// Nobody can see him when he's scrolled out of view, so time passes but nothing is drawn.
new IntersectionObserver(seen => {
  inView = seen[seen.length - 1].isIntersecting;
  if (inView && playing.i >= 0) paint();
}).observe(stage.ownerSVGElement);

function show(frames, i, waits) {
  playing = { frames, i, waiting: frames === waits };
  if (frames === waits && i === 0) whenReady();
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

// A booking page, 1 to 4, and the toy that goes with what's chosen: 'ball' for daycare, 'bag' for
// boarding, or none yet. "ready" is called once he's done and waiting.
export function book(page, toy, ready = () => {}) {
  const now = playing.frames[playing.i], onPorch = page > 2;
  skit = SKITS[toy];
  whenReady = ready;
  const settles = playing.waiting ? [] : playing.frames.slice(playing.i + 1);  // the rest of getting ready
  const arrives = onPorch && now && now.waitsWith === toy ? settles : [
    ...goesTo(onPorch ? PORCH : YARD, toy, now),
    ...(onPorch && skit.readies ? skit.readies() : []),
  ];
  if (page === 4) return start([...arrives, ...skit.plays()], skit.waits());
  const waits = onPorch && skit.ready ? skit.ready() : sitsAndWaits(onPorch ? PORCH : YARD, toy);
  start([...arrives, waits[0]], waits);
}

// The button on the thank-you page: another throw or another treat, once he's ready.
export function playAgain() {
  start(skit.again(), skit.waits());
}

// The thank-you screen: he sleeps right through the change, and then the butterfly finds him. If he
// isn't asleep yet, it waits until he is.
export function visit() {
  const now = playing.frames[playing.i], next = playing.frames.slice(playing.i + 1);
  const asleep = (now && now.asleep) || 0, nodsOff = next.findIndex(f => f.asleep);
  const settles = asleep || nodsOff < 0 ? [] : next.slice(0, nodsOff);
  const { bone, frisbee } = next.at(-1) || now || {};
  const returns = butterflyReturns(asleep, { bone, frisbee });
  start([...settles, ...returns], returns.slice(-SLEEP_LOOP));
}
