// Rooms full of sliding things. The rooms stay still; gravity turns instead (PRD section 10).
// Room space: x to the right, y up from the floor, z towards the open side.
export const ROOM = { halfW: 1.5, height: 2.3, halfD: 1.1, wall: 0.1 };
export const TILT_GAIN = 1.55;                       // exaggerated so things slide sooner than real life
const KNOCK_SPEED = 0.5, KNOCK_GAP = 0.5, SETTLE_STEPS = 60, G = 9.81;

export const ROOMS = ['living', 'kitchen', 'bathroom']; // bottom to top

export const OBJECTS = [
  // room, name, half-extents, mass, friction, [x, z], height it stands on
  ['living', 'sofa', [.55, .35, .35], 35, .24, [-.80, -.60], 0],
  ['living', 'lamp', [.12, .65, .12], 4, .35, [1.10, -.60], 0],
  ['living', 'chair', [.20, .45, .20], 5, .16, [.30, .30], 0],
  ['living', 'cat', [.18, .12, .12], 4, .30, [-.70, .40], 0],
  ['living', 'books', [.12, .14, .10], 2, .22, [1.00, .40], 0],
  ['kitchen', 'table', [.45, .35, .35], 18, .22, [0, 0], 0],
  ['kitchen', 'pot', [.13, .11, .13], 3, .14, [-.15, 0], .70],
  ['kitchen', 'cup', [.05, .06, .05], .4, .12, [.25, .10], .70],
  ['kitchen', 'dresser', [.25, .80, .30], 25, .45, [-1.15, -.70], 0],
  ['kitchen', 'plates', [.12, .08, .12], 2, .12, [-1.15, -.70], 1.60],
  ['kitchen', 'stoolchair', [.20, .45, .20], 5, .16, [.80, .20], 0],
  ['bathroom', 'tub', [.65, .30, .35], 60, .09, [0, -.20], 0],
  ['bathroom', 'duck', [.07, .07, .07], .3, .10, [.90, .50], 0],
  ['bathroom', 'shelf', [.40, .45, .18], 14, .30, [-1.00, -.85], 0],
  ['bathroom', 'goldfish', [.13, .12, .13], 2, .15, [-1.00, -.85], .90],
  ['bathroom', 'stool', [.16, .22, .16], 3, .17, [1.05, -.40], 0],
];

function buildRoom(R, room) {
  const world = new R.World({ x: 0, y: -G, z: 0 });
  world.numInternalPgsIterations = 4;                // the heavy tub squashed the duck through the wall with 1
  const min = R.CoefficientCombineRule.Min;
  const { halfW, height, halfD, wall } = ROOM, h = height / 2;
  const slab = (hx, hy, hz, x, y, z) => world.createCollider(
    R.ColliderDesc.cuboid(hx, hy, hz).setTranslation(x, y, z).setFriction(1).setFrictionCombineRule(min).setRestitution(0.1));
  const far = 1;                                     // walls overlap at the corners
  for (const side of [-1, 1]) {
    slab(wall, h + far, halfD + far, side * (halfW + wall), h, 0);
    slab(halfW + far, wall, halfD + far, 0, h + side * (h + wall), 0);
    slab(halfW + far, h + far, wall, 0, h, side * (halfD + wall)); // side 1 is the invisible one
  }
  const items = OBJECTS.filter((o) => o[0] === room).map(([, name, half, mass, friction, [x, z], on]) => {
    const [hx, hy, hz] = half;
    const body = world.createRigidBody(R.RigidBodyDesc.dynamic()
      .setTranslation(x, on + hy + 0.002, z)
      .setLinearDamping(0.05).setAngularDamping(0.6)
      .setCanSleep(false)                            // asleep, nothing reacts when gravity turns
      .setCcdEnabled(Math.min(hx, hz) < 0.15));
    world.createCollider(R.ColliderDesc.cuboid(hx, hy, hz).setMass(mass)
      .setFriction(friction).setFrictionCombineRule(min).setRestitution(0.1), body);
    return { room, name, half, mass, body, vx: 0, vy: 0, quiet: 0, prev: null, now: null };
  });
  return { world, items };
}

// R is the initialised Rapier module.
export function createFurniture(R) {
  const rooms = ROOMS.map((room) => buildRoom(R, room));
  const items = rooms.flatMap((r) => r.items);

  const read = (it) => { const p = it.body.translation(), q = it.body.rotation(); return [p.x, p.y, p.z, q.x, q.y, q.z, q.w]; };

  // One 1/60 s step. Returns the knocks: [{ item, force }]
  function step(tilt) {
    const a = tilt * TILT_GAIN, knocks = [];
    for (const { world } of rooms) {
      world.gravity.x = -G * Math.sin(a);
      world.gravity.y = -G * Math.cos(a);
      world.step();
    }
    for (const it of items) {
      const v = it.body.linvel(), change = Math.hypot(v.x - it.vx, v.y - it.vy);
      it.vx = v.x; it.vy = v.y;
      it.quiet -= 1 / 60;
      if (change > KNOCK_SPEED && it.quiet <= 0) { it.quiet = KNOCK_GAP; knocks.push({ item: it, force: change }); }
      it.prev = it.now; it.now = read(it);           // the last two poses, for smooth drawing
    }
    return knocks;
  }

  for (let i = 0; i < SETTLE_STEPS; i++) step(0);
  for (const it of items) it.quiet = 0;

  return { items, step, free: () => rooms.forEach((r) => r.world.free()) };
}
