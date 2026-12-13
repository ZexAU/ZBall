// physics.js: The Rapier world: collision groups, fixed floor and wall colliders, and the simulation clock simTime.
'use strict';

/* ============================================================
   PHYSICS (Rapier). Collision groups keep the player's capsule
   out of the solver's ball contacts: the bump is resolved by hand
   below so it stays tunable and never launches the ball.
   ============================================================ */
const G_WORLD = 1, G_BALL = 2, G_PLAYER = 4;
const groups = (member, filter) => (member << 16) | filter;
const world = new RAPIER.World({ x: 0, y: -P.gravity, z: 0 });
world.timestep = 1 / P.hz;

const fixed = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
// Bounciness multiplies: ball x surface. Floor and walls are 1 (the ball's own value), rim and board are tunable.
const worldCol = d => world.createCollider(d.setFriction(1).setRestitution(1).setCollisionGroups(groups(G_WORLD, 0xffff)), fixed);
worldCol(RAPIER.ColliderDesc.cuboid(WALL_X + 4, 0.5, WALL_Z + 4).setTranslation(0, -0.5, 0));
for (const [x, z, hx, hz] of wallDefs) worldCol(RAPIER.ColliderDesc.cuboid(hx, 5, hz).setTranslation(x, 5, z)); // tall invisible walls

let simTime = 0;
