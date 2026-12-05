const test = require("node:test");
const assert = require("node:assert/strict");
const {
  MAX_AP,
  STARTING_AP,
  EVADE_AP_COST,
  createBattle,
  fleeBattle,
  getAvailableMoves,
  moveById,
  performAction,
  riderById,
  riders
} = require("../src/game");
const rideCatalog = require("../src/ride-catalog.json");
const sharp = require("sharp");
const { renderBattleImage } = require("../src/battle-image");

const stableRng = () => 0.5;
const decadeSlash = "kamen-rider-decade-attack-slash";
const decadeFinal = "kamen-rider-decade-final-decade";

test("battle starts with Decade, 4 AP, and tuned 1v1 base stats", () => {
  const battle = createBattle("player-1");

  assert.equal(battle.player.name, "Kamen Rider Decade");
  assert.equal(battle.player.hp, 1400);
  assert.equal(battle.player.ap, STARTING_AP);
  assert.equal(battle.player.apMax, MAX_AP);
  assert.equal(battle.player.speed, riderById["kamen-rider-decade"].stats.speed);
  assert.equal(battle.enemy.name, "Kamen Rider Blade - King Form");
  assert.equal(battle.enemy.hp, 1500);
});

test("the catalog contains all 109 moves grouped by their Rider owners", () => {
  assert.equal(rideCatalog.moves.length, 109);
  assert.equal(rideCatalog.moves.filter((move) => move.type === "attack").length, 80);
  assert.equal(rideCatalog.moves.filter((move) => move.type === "final").length, 29);
  assert.equal(new Set(rideCatalog.moves.map((move) => move.id)).size, 109);
  assert.equal(riders.length, 45);
  assert.ok(rideCatalog.moves.every((move) => riderById[move.ownerId]));
  assert.ok(riders.every((rider) => rider.stats.maxHp >= 1200 && rider.stats.maxHp <= 1550));
  assert.ok(riders.every((rider) => (
    rideCatalog.moves.filter((move) => move.ownerId === rider.id).length <= 25
  )));
});

test("a resonant Attack Ride costs AP, refunds 1 AP, and deals 15% bonus damage", () => {
  const battle = createBattle("player-1");

  performAction(battle, { type: "ride", moveId: decadeSlash }, stableRng);

  assert.equal(battle.player.ap, STARTING_AP);
  assert.equal(battle.player.driverCharged, true);
  assert.equal(battle.player.resonantAttackRideUsedThisTurn, true);
  assert.equal(battle.enemy.hp, 1500 - 144);
});

test("a Ride selected during cooldown is rejected without spending AP or changing HP", () => {
  const battle = createBattle("player-1");
  performAction(battle, { type: "ride", moveId: decadeSlash }, stableRng);
  const playerAp = battle.player.ap;
  const playerHp = battle.player.hp;
  const enemyHp = battle.enemy.hp;

  assert.throws(
    () => performAction(battle, { type: "ride", moveId: decadeSlash }, stableRng),
    /is on cooldown until turn 3/
  );
  assert.equal(battle.player.ap, playerAp);
  assert.equal(battle.player.hp, playerHp);
  assert.equal(battle.enemy.hp, enemyHp);
});

test("a Final Attack Ride is locked until Driver Charged", () => {
  const battle = createBattle("player-1");

  assert.throws(
    () => performAction(battle, { type: "ride", moveId: decadeFinal }, stableRng),
    /Driver Charged is required/
  );
  assert.equal(battle.player.ap, STARTING_AP);
  assert.equal(battle.enemy.hp, 1500);
});

test("a resonant same-turn Attack Ride enables the discounted Direct Chain", () => {
  const battle = createBattle("player-1");

  performAction(battle, { type: "ride", moveId: decadeSlash }, stableRng);
  performAction(battle, { type: "ride", moveId: decadeFinal }, stableRng);

  assert.equal(battle.player.ap, 1);
  assert.equal(battle.player.driverCharged, false);
  assert.ok(battle.logs.some((entry) => entry.includes("Direct Chain: -1 AP, +20% Crit Rate.")));
});

test("a Violent Emotion Attack Ride does not unlock the Direct Chain discount", () => {
  const battle = createBattle("player-1");
  battle.player.ap = MAX_AP;
  performAction(battle, { type: "violentEmotion" });

  performAction(
    battle,
    { type: "ride", moveId: "kamen-rider-kuuga-attack-dragon" },
    stableRng
  );
  performAction(battle, { type: "ride", moveId: decadeFinal }, stableRng);

  assert.equal(battle.player.ap, 3);
  assert.ok(battle.logs.some((entry) => entry.includes("Violent Emotion")));
  assert.ok(!battle.logs.some((entry) => entry.includes("Direct Chain")));
});

test("Base Form exposes all Decade Attack Rides and the two crossover cards", () => {
  const battle = createBattle("player-1");
  const availableIds = new Set(getAvailableMoves(battle, "attack").map((move) => move.id));

  assert.deepEqual(
    [...availableIds].sort(),
    [
      ...rideCatalog.moves
        .filter((move) => (
          move.type === "attack" && move.ownerId === "kamen-rider-decade"
        ))
        .map((move) => move.id),
      "shinken-red-attack-rekka-daizantou",
      "kamen-rider-g4-attack-gigant"
    ].sort()
  );
  assert.throws(
    () => performAction(battle, { type: "ride", moveId: "kamen-rider-kuuga-attack-dragon" }, stableRng),
    /requires Kamen Ride/
  );
  performAction(battle, { type: "transform", ownerId: "kamen-rider-kuuga" }, stableRng);
  assert.ok(getAvailableMoves(battle, "attack").some(
    (move) => move.id === "kamen-rider-decade-attack-telekinesis"
  ));
});

test("Violent Emotion unlocks foreign Attack Rides but never foreign Final Attack Rides", () => {
  const battle = createBattle("player-1");

  performAction(battle, { type: "violentEmotion" });
  assert.ok(getAvailableMoves(battle, "attack").some(
    (move) => move.id === "kamen-rider-kuuga-attack-dragon"
  ));
  assert.equal(getAvailableMoves(battle, "final").length, 2);
  assert.throws(
    () => performAction(battle, { type: "ride", moveId: "kamen-rider-kuuga-final-kuuga" }, stableRng),
    /requires Kamen Ride/
  );
  performAction(battle, { type: "transform", ownerId: "kamen-rider-kuuga" }, stableRng);
  assert.equal(battle.player.violentEmotion, false);
  assert.equal(battle.turn, "player");
});

test("Kamen Ride can be followed by an Attack Ride before ending the same turn", () => {
  const battle = createBattle("player-1");
  battle.player.ap = MAX_AP;

  performAction(battle, { type: "transform", ownerId: "kamen-rider-kuuga" }, stableRng);
  performAction(battle, { type: "ride", moveId: "kamen-rider-kuuga-attack-dragon" }, stableRng);

  assert.equal(battle.turn, "player");
  assert.equal(battle.turnNumber, 1);
  assert.equal(battle.player.name, "Kamen Rider Kuuga");
  assert.ok(battle.enemy.hp < battle.enemy.maxHp);
  assert.equal(battle.player.hp, battle.player.maxHp);
});

test("Attack Ride DEF debuffs are applied and expire after their stated duration", () => {
  const battle = createBattle("player-1");

  performAction(battle, { type: "transform", ownerId: "kamen-rider-faiz" }, stableRng);
  performAction(battle, { type: "ride", moveId: "kamen-rider-faiz-attack-sparkle-cut" }, stableRng);
  assert.equal(battle.enemy.defDebuffPct, 0.15);
  assert.equal(battle.enemy.defDebuffTurns, 2);

  performAction(battle, { type: "endTurn" }, stableRng);
  assert.equal(battle.enemy.defDebuffTurns, 1);
  performAction(battle, { type: "endTurn" }, stableRng);
  assert.equal(battle.enemy.defDebuffPct, 0);
});

test("status effects can stun, deal damage over time, and restore HP", () => {
  const stunBattle = createBattle("player-1");
  performAction(stunBattle, { type: "transform", ownerId: "kamen-rider-kuuga" }, stableRng);
  performAction(
    stunBattle,
    { type: "ride", moveId: "kamen-rider-kuuga-attack-gouram" },
    () => 0.1
  );
  const playerHp = stunBattle.player.hp;
  assert.equal(stunBattle.enemy.stunTurns, 1);
  performAction(stunBattle, { type: "endTurn" }, stableRng);
  assert.equal(stunBattle.player.hp, playerHp);

  const bleedBattle = createBattle("player-1");
  performAction(bleedBattle, { type: "transform", ownerId: "kamen-rider-shin" }, stableRng);
  bleedBattle.player.hp = 1000;
  performAction(
    bleedBattle,
    { type: "ride", moveId: "kamen-rider-shin-attack-spine-cutter" },
    stableRng
  );
  assert.equal(bleedBattle.player.hp, 1145);
  assert.equal(bleedBattle.enemy.bleedTurns, 2);
  const enemyHpAfterMove = bleedBattle.enemy.hp;
  performAction(bleedBattle, { type: "endTurn" }, stableRng);
  assert.ok(bleedBattle.enemy.hp < enemyHpAfterMove);
});

test("Invisible and Barrier apply their defensive and next-attack effects", () => {
  const invisibleBattle = createBattle("player-1");
  performAction(
    invisibleBattle,
    { type: "ride", moveId: "kamen-rider-decade-attack-invisible" },
    stableRng
  );
  assert.equal(invisibleBattle.player.invisibleTurns, 1);
  assert.equal(invisibleBattle.player.nextCritDamageBonus, 0.5);
  performAction(invisibleBattle, { type: "endTurn" }, stableRng);
  assert.equal(invisibleBattle.player.hp, invisibleBattle.player.maxHp);
  assert.equal(invisibleBattle.player.invisibleTurns, 0);

  const barrierBattle = createBattle("player-1");
  barrierBattle.enemy.nextAttackType = "Ranged";
  performAction(
    barrierBattle,
    { type: "ride", moveId: "kamen-rider-decade-attack-barrier" },
    stableRng
  );
  performAction(barrierBattle, { type: "endTurn" }, stableRng);
  assert.equal(barrierBattle.player.hp, barrierBattle.player.maxHp);
  assert.ok(barrierBattle.logs.some((entry) => entry.includes("Barrier blocked")));
});

test("Scouting Charge adapts to the target element and tagged damage bonuses work", () => {
  function getScanningElement(enemyElement) {
    const battle = createBattle("player-1");
    battle.enemy.element = enemyElement;
    battle.player.ap = MAX_AP;
    performAction(battle, { type: "transform", ownerId: "kamen-rider-ooo" }, stableRng);
    performAction(
      battle,
      { type: "ride", moveId: "kamen-rider-ooo-attack-scanning-charge" },
      stableRng
    );
    return battle.player.lastAttackElement;
  }

  assert.equal(getScanningElement("Fire"), "Earth");
  assert.equal(getScanningElement("Water"), "Thunder");
  assert.ok(riders.every((rider) => [
    "Fire", "Wind", "Thunder", "Water", "Earth", "Light",
    "Dark", "Time", "Dimension", "Energy", "Sound", "Spirit"
  ].includes(rider.element)));

  function getRevolcaneDamage(tags) {
    const battle = createBattle("player-1");
    battle.player.ap = MAX_AP;
    battle.enemy.tags = tags;
    performAction(
      battle,
      { type: "transform", ownerId: "kamen-rider-black-rx" },
      stableRng
    );
    const hpBefore = battle.enemy.hp;
    performAction(
      battle,
      { type: "ride", moveId: "kamen-rider-black-rx-attack-revolcane" },
      stableRng
    );
    return hpBefore - battle.enemy.hp;
  }

  assert.ok(getRevolcaneDamage(["Rider", "Dark"]) > getRevolcaneDamage(["Rider"]));

  const resistanceBattle = createBattle("player-1");
  resistanceBattle.player.ap = MAX_AP;
  performAction(resistanceBattle, { type: "transform", ownerId: "kamen-rider-w" }, stableRng);
  resistanceBattle.player.driverCharged = true;
  performAction(
    resistanceBattle,
    { type: "ride", moveId: "kamen-rider-w-final-w" },
    stableRng
  );
  assert.equal(resistanceBattle.enemy.elementResDebuffPct, 0.25);
  assert.equal(resistanceBattle.enemy.elementResDebuffTurns, 2);

  function getGaimFinalDamage(tags) {
    const battle = createBattle("player-1");
    battle.player.ap = MAX_AP;
    battle.enemy.tags = tags;
    performAction(battle, { type: "transform", ownerId: "kamen-rider-gaim" }, stableRng);
    battle.player.driverCharged = true;
    const hpBefore = battle.enemy.hp;
    const finalMove = rideCatalog.moves.find(
      (move) => move.ownerId === "kamen-rider-gaim" && move.type === "final"
    );
    performAction(battle, { type: "ride", moveId: finalMove.id }, stableRng);
    return hpBefore - battle.enemy.hp;
  }

  assert.ok(getGaimFinalDamage(["Rider", "Boss", "Heavy"]) > getGaimFinalDamage(["Rider"]));
});

test("Assist summons occupy two slots for two enemy phases and empower Diend's Cross Attack", () => {
  const battle = createBattle("player-1");
  battle.player.ap = MAX_AP;
  performAction(battle, { type: "violentEmotion" });
  performAction(battle, { type: "ride", moveId: "kamen-rider-faiz-attack-auto-vajin" }, stableRng);
  performAction(battle, { type: "ride", moveId: "kamen-rider-kaixa-attack-side-basshar" }, stableRng);
  performAction(battle, { type: "ride", moveId: "kamen-rider-ryuki-attack-advent" }, stableRng);

  assert.deepEqual(
    battle.player.summons.map((summon) => summon.name),
    ["Side Basshar", "Dragreder"]
  );
  assert.ok(battle.player.summons.every((summon) => summon.turns === 2));
  assert.ok(!getAvailableMoves(battle, "attack").some(
    (move) => move.id === "kamen-rider-diend-attack-cross-attack"
  ));

  performAction(battle, { type: "endTurn" }, stableRng);
  assert.ok(battle.logs.some((entry) => entry.includes("Side Basshar assisted")));
  assert.ok(battle.logs.some((entry) => entry.includes("Dragreder assisted")));
  assert.deepEqual(battle.player.summons.map((summon) => summon.turns), [1, 1]);

  performAction(battle, { type: "transform", ownerId: "kamen-rider-diend" }, stableRng);
  const hpBeforeCrossAttack = battle.enemy.hp;
  performAction(
    battle,
    { type: "ride", moveId: "kamen-rider-diend-attack-cross-attack" },
    stableRng
  );
  const damageWithSummons = hpBeforeCrossAttack - battle.enemy.hp;

  const baseline = createBattle("player-2");
  baseline.player.ap = MAX_AP;
  performAction(baseline, { type: "transform", ownerId: "kamen-rider-diend" }, stableRng);
  const baselineHp = baseline.enemy.hp;
  performAction(
    baseline,
    { type: "ride", moveId: "kamen-rider-diend-attack-cross-attack" },
    stableRng
  );
  assert.ok(damageWithSummons > baselineHp - baseline.enemy.hp);

  performAction(battle, { type: "endTurn" }, stableRng);
  assert.equal(battle.player.summons.length, 0);
});

test("Rider Kick, Onibi, and Ongeki Shinpou are ordinary attacks without Counter reactions", () => {
  const riderKickBattle = createBattle("player-1");
  performAction(
    riderKickBattle,
    { type: "transform", ownerId: "kamen-rider-kabuto" },
    stableRng
  );
  const riderKickPlayerHp = riderKickBattle.player.hp;
  const riderKickEnemyHp = riderKickBattle.enemy.hp;
  performAction(
    riderKickBattle,
    { type: "ride", moveId: "kamen-rider-kabuto-attack-rider-kick" },
    stableRng
  );
  assert.ok(riderKickBattle.enemy.hp < riderKickEnemyHp);
  assert.equal(riderKickBattle.player.hp, riderKickPlayerHp);
  assert.ok(!("counterState" in riderKickBattle.player));
  assert.ok(!("counterState" in riderKickBattle.enemy));

  for (const [formId, moveId] of [
    ["kamen-rider-hibiki", "kamen-rider-hibiki-attack-onibi"],
    ["kamen-rider-ibuki", "kamen-rider-ibuki-attack-ongeki-shinpou"]
  ]) {
    const battle = createBattle("player-1");
    performAction(battle, { type: "transform", ownerId: formId }, stableRng);
    const enemyHp = battle.enemy.hp;
    const playerHp = battle.player.hp;
    performAction(battle, { type: "ride", moveId }, stableRng);
    assert.ok(battle.enemy.hp < enemyHp);
    assert.equal(battle.player.hp, playerHp);
  }
});

test("Scouting Charge resolves elemental weakness and a shield without a Counter reaction", () => {
  const battle = createBattle("player-1");
  battle.player.ap = MAX_AP;
  performAction(battle, { type: "transform", ownerId: "kamen-rider-ooo" }, stableRng);
  battle.enemy.element = "Dimension";
  battle.enemy.tags = ["Rider"];
  battle.enemy.atk = 125;
  battle.enemy.def = 78;
  battle.enemy.shieldLayers.push({
    id: "guard",
    name: "Guard",
    source: "Guard",
    hp: 280,
    turns: 1
  });
  const playerHp = battle.player.hp;

  performAction(
    battle,
    { type: "ride", moveId: "kamen-rider-ooo-attack-scanning-charge" },
    stableRng
  );

  assert.equal(battle.player.lastAttackElement, "Time");
  assert.equal(battle.enemy.hp, 1500 - 43);
  assert.equal(battle.enemy.shieldLayers.length, 0);
  assert.equal(battle.player.hp, playerHp);
});

test("Damage Reduction, multi-hit shield breaks, and shield bypass resolve independently", () => {
  const reductionBattle = createBattle("player-1");
  performAction(reductionBattle, { type: "transform", ownerId: "kamen-rider-ryuki" }, stableRng);
  performAction(
    reductionBattle,
    { type: "ride", moveId: "kamen-rider-ryuki-attack-guard-vent" },
    stableRng
  );
  const hpBeforeReduction = reductionBattle.player.hp;
  performAction(reductionBattle, { type: "endTurn" }, stableRng);
  assert.equal(hpBeforeReduction - reductionBattle.player.hp, 30);

  const shieldBattle = createBattle("player-1");
  shieldBattle.player.shieldLayers.push({
    id: "card-shield",
    name: "Card Shield",
    source: "Test",
    hp: 280,
    turns: 2
  });
  const playerHp = shieldBattle.player.hp;
  performAction(shieldBattle, { type: "endTurn" }, stableRng);
  assert.equal(shieldBattle.player.hp, playerHp);
  assert.ok(shieldBattle.logs.some((entry) => entry.includes("shield absorbed")));

  const blastBattle = createBattle("player-1");
  blastBattle.enemy.shieldLayers.push({
    id: "test-shield",
    name: "Test Shield",
    source: "Test",
    hp: 60,
    turns: 2
  });
  performAction(
    blastBattle,
    { type: "ride", moveId: "kamen-rider-decade-attack-blast" },
    stableRng
  );
  assert.equal(blastBattle.enemy.shieldLayers.length, 0);
  assert.ok(blastBattle.enemy.hp < blastBattle.enemy.maxHp);

  const bypassBattle = createBattle("player-1");
  bypassBattle.player.ap = MAX_AP;
  bypassBattle.enemy.shieldLayers.push({
    id: "test-shield",
    name: "Test Shield",
    source: "Test",
    hp: 1000,
    turns: 2
  });
  performAction(bypassBattle, { type: "transform", ownerId: "kamen-rider-faiz" }, stableRng);
  performAction(
    bypassBattle,
    { type: "ride", moveId: "kamen-rider-faiz-attack-crimson-smash" },
    stableRng
  );
  assert.equal(bypassBattle.enemy.shieldLayers[0].hp, 1000);
  assert.ok(bypassBattle.enemy.hp < bypassBattle.enemy.maxHp);
});

test("Decade Complete bypasses immunity, type blocks, stealth, and shields without consuming them", () => {
  const battle = createBattle("player-1");
  battle.player.ap = MAX_AP;
  battle.player.driverCharged = true;
  battle.enemy.invisibleTurns = 1;
  battle.enemy.immunities.push({ source: "Test", types: ["All"], turns: 2 });
  battle.enemy.typeBlocks.push({ name: "Dimension Guard", types: ["Dimension"], turns: 2 });
  battle.enemy.shieldLayers.push({
    id: "test-shield",
    name: "Test Shield",
    source: "Test",
    hp: 1000,
    turns: 2
  });
  const enemyHp = battle.enemy.hp;

  performAction(
    battle,
    { type: "ride", moveId: "kamen-rider-decade-final-decade-complete" },
    stableRng
  );

  assert.ok(battle.enemy.hp < enemyHp);
  assert.equal(battle.enemy.invisibleTurns, 1);
  assert.equal(battle.enemy.immunities.length, 1);
  assert.equal(battle.enemy.typeBlocks.length, 1);
  assert.equal(battle.enemy.shieldLayers[0].hp, 1000);
});

test("Jumbo Formation temporarily increases max HP and DEF", () => {
  const battle = createBattle("player-1");
  performAction(battle, { type: "transform", ownerId: "kamen-rider-j" }, stableRng);
  battle.player.ap = MAX_AP;
  const baseMaxHp = battle.player.maxHp;
  const baseDef = battle.player.def;

  performAction(
    battle,
    { type: "ride", moveId: "kamen-rider-j-attack-jumbo-formation" },
    stableRng
  );
  assert.equal(battle.player.maxHp, Math.round(baseMaxHp * 1.25));
  assert.equal(battle.player.defenseBuffPct, 0.25);

  performAction(battle, { type: "endTurn" }, stableRng);
  assert.equal(battle.player.maxHp, baseMaxHp);
  assert.equal(battle.player.def, baseDef);
  assert.equal(battle.player.defenseBuffPct, 0);
});

test("Attack Ride Mach enables Lightning Blast's conditional damage bonus", () => {
  function getLightningBlastDamage(useMach) {
    const battle = createBattle("player-1");
    performAction(battle, { type: "transform", ownerId: "kamen-rider-blade" }, stableRng);
    battle.player.ap = MAX_AP;
    if (useMach) {
      performAction(
        battle,
        { type: "ride", moveId: "kamen-rider-blade-attack-mach" },
        stableRng
      );
    }
    const hpBefore = battle.enemy.hp;
    performAction(
      battle,
      { type: "ride", moveId: "kamen-rider-blade-attack-lightning-blast" },
      stableRng
    );
    return hpBefore - battle.enemy.hp;
  }

  assert.ok(getLightningBlastDamage(true) > getLightningBlastDamage(false));
});

test("turn-delay effects can make Blade skip an action", () => {
  const battle = createBattle("player-1");
  performAction(battle, { type: "transform", ownerId: "kamen-rider-zi-o" }, stableRng);
  performAction(
    battle,
    { type: "ride", moveId: "kamen-rider-zi-o-attack-zikan-girade" },
    () => 0.1
  );
  assert.equal(battle.enemy.stunTurns, 1);
  const playerHp = battle.player.hp;

  performAction(battle, { type: "endTurn" }, stableRng);

  assert.equal(battle.player.hp, playerHp);
});

test("Kamen Ride changes base stats, preserves HP percentage, and clears Driver Charged", () => {
  const battle = createBattle("player-1");
  battle.player.hp = 700;
  battle.player.driverCharged = true;

  performAction(battle, { type: "transform", ownerId: "kamen-rider-kuuga" }, stableRng);

  assert.equal(battle.player.name, "Kamen Rider Kuuga");
  assert.equal(battle.player.maxHp, 1500);
  assert.equal(battle.player.hp, 750);
  assert.equal(battle.player.atk, 115);
  assert.equal(battle.player.driverCharged, false);
  assert.equal(battle.turn, "player");
  assert.equal(battle.turnNumber, 1);
  assert.throws(
    () => performAction(battle, { type: "transform", ownerId: "kamen-rider-agito" }, stableRng),
    /only be used once per turn/
  );
});

test("Kamen Ride has a two-turn cooldown after changing forms", () => {
  const battle = createBattle("player-1");

  performAction(battle, { type: "transform", ownerId: "kamen-rider-kuuga" }, stableRng);
  performAction(battle, { type: "endTurn" }, stableRng);
  performAction(battle, { type: "transform", ownerId: "kamen-rider-agito" }, stableRng);
  performAction(battle, { type: "endTurn" }, stableRng);

  assert.throws(
    () => performAction(battle, { type: "transform", ownerId: "kamen-rider-kuuga" }, stableRng),
    /on cooldown until turn 4/
  );

  performAction(battle, { type: "endTurn" }, stableRng);
  performAction(battle, { type: "transform", ownerId: "kamen-rider-kuuga" }, stableRng);
  assert.equal(battle.player.formId, "kamen-rider-kuuga");
});

test("Basic Attack restores 2 AP once per turn and reduces the last card cooldown", () => {
  const battle = createBattle("player-1");
  battle.player.cooldownReadyTurn[decadeSlash] = 3;
  battle.player.lastUsedMoveId = decadeSlash;

  performAction(battle, { type: "basicAttack" }, stableRng);

  assert.equal(battle.player.ap, 6);
  assert.equal(battle.player.cooldownReadyTurn[decadeSlash], 2);
  assert.throws(
    () => performAction(battle, { type: "basicAttack" }, stableRng),
    /only be used once per turn/
  );
});

test("Slash and Blast install persistent Ride Booker weapon modes for Basic Attack", () => {
  const baseline = createBattle("plain");
  performAction(baseline, { type: "basicAttack" }, stableRng);
  const unarmedDamage = baseline.enemy.maxHp - baseline.enemy.hp;

  const swordBattle = createBattle("sword");
  performAction(swordBattle, { type: "ride", moveId: decadeSlash }, stableRng);
  assert.equal(swordBattle.player.weaponMode.name, "Sword Mode");
  assert.equal(swordBattle.player.weaponMode.damageBonus, 0.5);
  const swordHpBeforeBasic = swordBattle.enemy.hp;
  performAction(swordBattle, { type: "basicAttack" }, stableRng);
  const swordDamage = swordHpBeforeBasic - swordBattle.enemy.hp;
  assert.equal(swordDamage, 159);
  assert.ok(swordDamage > unarmedDamage);
  assert.ok(swordBattle.logs.at(-1).includes("Melee Basic Attack"));

  const blasterBattle = createBattle("blaster");
  performAction(
    blasterBattle,
    { type: "ride", moveId: "kamen-rider-decade-attack-blast" },
    stableRng
  );
  assert.equal(blasterBattle.player.weaponMode.name, "Gun Mode");
  assert.equal(blasterBattle.player.weaponMode.damageBonus, 0.35);
  const blasterHpBeforeBasic = blasterBattle.enemy.hp;
  performAction(blasterBattle, { type: "basicAttack" }, stableRng);
  assert.equal(blasterHpBeforeBasic - blasterBattle.enemy.hp, 140);
  assert.ok(blasterBattle.logs.at(-1).includes("Ranged Basic Attack"));

  performAction(swordBattle, { type: "ride", moveId: "kamen-rider-decade-attack-blast" }, stableRng);
  assert.equal(swordBattle.player.weaponMode.name, "Gun Mode");
  assert.equal(swordBattle.player.weaponMode.damageType, "Ranged");
});

test("Evade costs 1 AP and has an exact 50% chance to dodge the next enemy attack", () => {
  const evadeBattle = createBattle("evade-success");
  performAction(evadeBattle, { type: "evade" }, () => 0.49);
  assert.equal(evadeBattle.player.ap, STARTING_AP - EVADE_AP_COST);
  assert.equal(evadeBattle.player.evadePrepared, true);
  assert.equal(evadeBattle.turn, "player");
  assert.throws(
    () => performAction(evadeBattle, { type: "evade" }, stableRng),
    /only be used once per turn/
  );
  const evadePlayerHp = evadeBattle.player.hp;
  performAction(evadeBattle, { type: "endTurn" }, () => 0.49);
  assert.equal(evadeBattle.player.hp, evadePlayerHp);
  assert.ok(evadeBattle.logs.some((entry) => entry.includes("successfully evaded")));
  assert.equal(evadeBattle.player.evadePrepared, false);

  const failedEvadeBattle = createBattle("evade-failure");
  performAction(failedEvadeBattle, { type: "evade" }, stableRng);
  const hpBeforeAttack = failedEvadeBattle.player.hp;
  performAction(failedEvadeBattle, { type: "endTurn" }, () => 0.5);
  assert.ok(failedEvadeBattle.player.hp < hpBeforeAttack);
  assert.ok(failedEvadeBattle.logs.some((entry) => entry.includes("Evade failed")));
});

test("standalone Guard and Counter actions are no longer available", () => {
  const battle = createBattle("player-1");
  assert.throws(() => performAction(battle, { type: "guard" }, stableRng), /Unknown battle action/);
  assert.throws(() => performAction(battle, { type: "counter" }, stableRng), /Unknown battle action/);
  assert.equal(battle.player.shieldLayers.length, 0);
});

test("ending a turn lets Blade act and regenerates up to 3 AP, capped at 8", () => {
  const battle = createBattle("player-1");

  performAction(battle, { type: "endTurn" }, stableRng);

  assert.equal(battle.turnNumber, 2);
  assert.equal(battle.player.ap, 7);
  assert.ok(battle.player.hp < battle.player.maxHp);

  battle.player.ap = 7;
  performAction(battle, { type: "endTurn" }, stableRng);
  assert.equal(battle.player.ap, MAX_AP);
});

test("every allowed Attack Ride and Final Attack Ride can be selected and used", () => {
  for (const move of rideCatalog.moves) {
    const battle = createBattle("player-1");
    const form = riderById[move.ownerId];
    battle.player.formId = form.id;
    battle.player.name = form.name;
    battle.player.baseMaxHp = form.stats.maxHp;
    battle.player.maxHp = form.stats.maxHp;
    battle.player.hp = form.stats.maxHp;
    battle.player.atk = form.stats.atk;
    battle.player.def = form.stats.def;
    battle.player.speed = form.stats.speed;
    battle.player.ap = MAX_AP;
    if (move.type === "final") battle.player.driverCharged = true;

    performAction(battle, { type: "ride", moveId: move.id }, stableRng);

    assert.ok(battle.logs.some((entry) => entry.includes(move.name)), move.id);
    assert.ok(battle.player.ap >= 0 && battle.player.ap <= MAX_AP, move.id);
  }
  assert.equal(Object.keys(moveById).length, 109);
});

test("Flee ends the battle", () => {
  const battle = createBattle("player-1");

  fleeBattle(battle);

  assert.equal(battle.over, true);
  assert.ok(battle.logs.at(-1).includes("fled from the battle"));
  assert.throws(() => fleeBattle(battle), /already over/);
});

test("battle image renders the player and Blade panels with AP", async () => {
  const image = await renderBattleImage(createBattle("player-1"));
  const metadata = await sharp(image).metadata();

  assert.equal(metadata.format, "jpeg");
  assert.equal(metadata.width, 1400);
  assert.equal(metadata.height, 960);
});
