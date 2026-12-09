# Island Survival Spree — Minecraft Bedrock Add-on

Island Survival Spree is a Minecraft Bedrock Edition add-on (MCADDON-style behavior and resource packs) that adds time travel eras to your survival world. A craftable Chrono Dial item lets players cycle through four time eras — the Present, the 5 Million Years Ice Age, the 100 Million Years Hothouse, and the 200 Million Years Global Ocean — and each era transforms nearby vanilla mobs into new future creatures: Snowstalker, Shagrat, Toraton, Falconfly, Megasquid, and Terabyte. Every creature has its own health, attack, AI behaviors, loot table, and drops a Temporal Shard when killed by a player.

## Install

1. Download the add-on and extract it if needed. You get two pack folders: `FutureIsWildTimeEras_BP` (behavior pack) and `FutureIsWildTimeEras_RP` (resource pack).
2. Import both packs into Minecraft Bedrock (open the `.mcpack`/`.mcaddon` file, or copy the folders into the `development_behavior_packs` and `development_resource_packs` directories of `com.mojang`).
3. Create or edit a world, and in the Add-Ons section activate both the behavior pack and the resource pack.
4. Enable the Beta APIs experiment for the world (the behavior pack uses the `@minecraft/server` script module).
5. Start the world.

## Use

1. Craft the Chrono Dial at a crafting table: 4 gold ingots, 4 amethyst shards, and 1 clock (center).
2. Hold the Chrono Dial and use it (right-click / long-press) to cycle to the next era. The current era is shown in the action bar with a themed sound.
3. Each era change transforms up to 64 matching vanilla mobs within a 40-block radius:
   - Ice Age: rabbits become Snowstalkers, sheep become Shagrats.
   - Hothouse: turtles become Toratons, spiders become Falconflys.
   - Global Ocean: squids become Megasquids, silverfish become Terabytes.
4. Fight or avoid the creatures. Mobs killed by players can drop Temporal Shards alongside their normal loot (e.g., wool, leather, string, ink sac, scute).
5. Use the dial repeatedly to travel between eras; each use consumes one point of the dial's durability (single-use item per durability).

---

More Minecraft Bedrock add-on projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/e0c96ab3-5644-426f-b8e4-9e817d5a3404?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=e0c96ab3-5644-426f-b8e4-9e817d5a3404
