import { world, system, EquipmentSlot, EntityComponentTypes } from "@minecraft/server";

const ERAS = [
  { id: 0, name: "Present", sound: "mob.endermen.portal" },
  { id: 1, name: "5 Million Years (Ice Age)", sound: "mob.wolf.growl" },
  { id: 2, name: "100 Million Years (Hothouse)", sound: "mob.blaze.shoot" },
  { id: 3, name: "200 Million Years (Global Ocean)", sound: "mob.guardian.attack" }
];

// Transformation map: eraId -> [{ source, target }]
const TRANSFORMS = [
  [],
  [
    { source: "minecraft:rabbit", target: "fiw:snowstalker" },
    { source: "minecraft:sheep", target: "fiw:shagrat" }
  ],
  [
    { source: "minecraft:turtle", target: "fiw:toraton" },
    { source: "minecraft:spider", target: "fiw:falconfly" }
  ],
  [
    { source: "minecraft:squid", target: "fiw:megasquid" },
    { source: "minecraft:silverfish", target: "fiw:terabyte" }
  ]
];

const MAX_TRANSFORMS_PER_ACTIVATION = 64;
const TRANSFORM_RADIUS = 40;

const playerEra = new Map(); // playerId -> era id
const activeDial = new Map(); // playerId -> { time, slot }

function getEra(player) {
  return playerEra.get(player.id) ?? 0;
}

function cycleEra(player) {
  const next = (getEra(player) + 1) % ERAS.length;
  playerEra.set(player.id, next);
  return ERAS[next];
}

function isDial(itemStack) {
  return itemStack?.typeId === "fiw:chrono_dial";
}

function getDialSlot(player) {
  const equippable = player.getComponent(EntityComponentTypes.Equippable);
  if (equippable) {
    const offhand = equippable.getEquipment(EquipmentSlot.Offhand);
    if (isDial(offhand)) return EquipmentSlot.Offhand;
  }
  const inv = player.getComponent(EntityComponentTypes.Inventory);
  if (!inv) return undefined;
  const container = inv.container;
  for (let i = 0; i < container.size; i++) {
    if (isDial(container.getItem(i))) return i;
  }
  return undefined;
}

function damageDial(player) {
  const slot = getDialSlot(player);
  if (slot === undefined) return;
  if (slot === EquipmentSlot.Offhand) {
    const equippable = player.getComponent(EntityComponentTypes.Equippable);
    const item = equippable.getEquipment(slot);
    if (item && item.durability?.damage + 1 >= item.durability?.maxDurability) {
      equippable.setEquipment(slot, undefined);
    } else if (item) {
      item.durability.damage += 1;
      equippable.setEquipment(slot, item);
    }
    return;
  }
  const inv = player.getComponent(EntityComponentTypes.Inventory);
  const container = inv?.container;
  if (!container) return;
  const item = container.getItem(slot);
  if (!item) return;
  const dur = item.getComponent("minecraft:durability");
  if (!dur) return;
  if (dur.damage + 1 >= dur.maxDurability) {
    container.setItem(slot, undefined);
  } else {
    dur.damage += 1;
    container.setItem(slot, item);
  }
}

function transformMobs(player, eraId) {
  const rules = TRANSFORMS[eraId];
  if (rules.length === 0) return;
  const sources = new Set(rules.map((r) => r.source));
  const dimension = player.dimension;
  const nearby = dimension.getEntities({
    location: player.location,
    maxDistance: TRANSFORM_RADIUS
  });
  let count = 0;
  for (const entity of nearby) {
    if (count >= MAX_TRANSFORMS_PER_ACTIVATION) break;
    if (!sources.has(entity.typeId)) continue;
    if (entity.id === player.id) continue;
    const rule = rules.find((r) => r.source === entity.typeId);
    const pos = entity.location;
    const vel = entity.getVelocity();
    const rotation = entity.getRotation();
    try {
      entity.triggerEvent("minecraft:despawn");
    } catch {
      // ignore
    }
    try {
      entity.remove();
    } catch {
      // ignore
    }
    try {
      const spawned = dimension.spawnEntity(rule.target, pos);
      spawned.applyImpulse(vel);
      spawned.setRotation(rotation);
      spawned.dimension.spawnParticle("minecraft:huge_explosion_emitter", pos);
      count++;
    } catch (e) {
      console.warn(`[FIW] Failed to transform ${rule.source}: ${e}`);
    }
  }
  if (count > 0) {
    player.playSound("mob.evocation_illager.cast_spell");
    player.onScreenDisplay.setActionBar(`§b${count} creature(s) reshaped by time!§r`);
  }
}

function activateEra(player) {
  const era = cycleEra(player);
  const now = Date.now();
  const last = activeDial.get(player.id);
  if (last && now - last < 600) return; // debounce double fire
  activeDial.set(player.id, now);
  player.playSound(era.sound);
  player.onScreenDisplay.setActionBar(`§d[Chrono Dial]§r Era: §e${era.name}§r`);
  system.run(() => transformMobs(player, era.id));
}

// itemUse fires on right-click for custom items with a use duration.
world.afterEvents.itemUse.subscribe((ev) => {
  if (ev.itemStack.typeId !== "fiw:chrono_dial") return;
  const player = ev.source;
  if (player.typeId !== "minecraft:player") return;
  activateEra(player);
});

// New players joining inherit the default era.
world.afterEvents.playerSpawn.subscribe((ev) => {
  if (ev.initialSpawn && !playerEra.has(ev.player.id)) {
    playerEra.set(ev.player.id, 0);
  }
});

console.warn("[FIW] Future Is Wild: Time Eras loaded.");
