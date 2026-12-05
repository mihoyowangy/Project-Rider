const rideCatalog = require("./ride-catalog.json");

const MAX_AP = 8;
const STARTING_AP = 4;
const AP_REGEN = 3;
const DECADE_FORM_ID = "kamen-rider-decade";
const EVADE_AP_COST = 1;
const WEAPON_MODES = {
  "kamen-rider-decade-attack-slash": {
    name: "Sword Mode",
    damageBonus: 0.5,
    damageType: "Melee"
  },
  "kamen-rider-decade-attack-blast": {
    name: "Gun Mode",
    damageBonus: 0.35,
    damageType: "Ranged"
  }
};
const ELEMENTS = [
  "Fire", "Wind", "Thunder", "Water", "Earth",
  "Light", "Dark", "Time", "Dimension", "Energy", "Sound", "Spirit"
];
const ELEMENT_ADVANTAGE = {
  Fire: "Wind",
  Wind: "Thunder",
  Thunder: "Water",
  Water: "Earth",
  Earth: "Fire",
  Light: "Dark",
  Dark: "Light",
  Time: "Dimension",
  Dimension: "Energy",
  Energy: "Sound",
  Sound: "Spirit",
  Spirit: "Time"
};
const riderElements = {
  "kamen-rider-decade": "Dimension",
  "shinken-red": "Fire",
  "kamen-rider-g4": "Energy",
  "kamen-rider-diend": "Dimension",
  "kamen-rider-kuuga": "Earth",
  "kamen-rider-agito": "Wind",
  "kamen-rider-ryuki": "Fire",
  "kamen-rider-faiz": "Energy",
  "kamen-rider-kaixa": "Energy",
  "kamen-rider-blade": "Water",
  "kamen-rider-hibiki": "Sound",
  "kamen-rider-ibuki": "Wind",
  "kamen-rider-todoroki": "Thunder",
  "kamen-rider-kabuto": "Time",
  "kamen-rider-den-o": "Time",
  "kamen-rider-kiva": "Dark",
  "kamen-rider-skull": "Dark",
  "kamen-rider-w": "Wind",
  "kamen-rider-ooo": "Earth",
  "kamen-rider-fourze": "Dimension",
  "kamen-rider-wizard": "Spirit",
  "kamen-rider-gaim": "Earth",
  "kamen-rider-drive": "Wind",
  "kamen-rider-ghost": "Spirit",
  "kamen-rider-ex-aid": "Energy",
  "kamen-rider-build": "Energy",
  "kamen-rider-zi-o": "Time",
  "kamen-rider-ichigo-nigo": "Wind",
  riderman: "Earth",
  "kamen-rider-v3": "Wind",
  "kamen-rider-v3-riderman": "Earth",
  "kamen-rider-x": "Water",
  "kamen-rider-amazon": "Earth",
  "kamen-rider-x-amazon": "Earth",
  "kamen-rider-stronger-skyrider": "Thunder",
  "kamen-rider-stronger": "Thunder",
  "kamen-rider-zx": "Wind",
  "kamen-rider-super-1": "Fire",
  "kamen-rider-super-1-zx": "Energy",
  "kamen-rider-black": "Dark",
  "kamen-rider-black-rx": "Light",
  "kamen-rider-black-black-rx": "Light",
  "kamen-rider-shin": "Dark",
  "kamen-rider-j": "Earth",
  "kamen-rider-shin-zo-j": "Spirit"
};
const riderTags = {
  "kamen-rider-g4": ["Heavy"],
  "kamen-rider-kuuga": ["Heavy"],
  "kamen-rider-ryuki": ["Monster"],
  "kamen-rider-blade": ["Heavy"],
  "kamen-rider-kiva": ["Dark", "Monster"],
  "kamen-rider-skull": ["Dark"],
  "kamen-rider-kabuto": ["Heavy"],
  "kamen-rider-gaim": ["Heavy"],
  "kamen-rider-amazon": ["Monster"],
  "kamen-rider-x-amazon": ["Monster"],
  "kamen-rider-black": ["Dark"],
  "kamen-rider-black-rx": ["Heavy"],
  "kamen-rider-shin": ["Dark", "Monster"],
  "kamen-rider-j": ["Heavy"]
};
const DECADE_BASE_ATTACK_MOVE_IDS = new Set([
  "kamen-rider-decade-attack-slash",
  "kamen-rider-decade-attack-blast",
  "kamen-rider-decade-attack-illusion",
  "kamen-rider-decade-attack-invisible",
  "kamen-rider-decade-attack-barrier",
  "kamen-rider-decade-attack-telekinesis"
]);
const DECADE_CROSSOVER_MOVE_IDS = new Set([
  "shinken-red-attack-rekka-daizantou",
  "kamen-rider-g4-attack-gigant"
]);
const DIEND_CROSS_ATTACK_ID = "kamen-rider-diend-attack-cross-attack";
const SUMMON_BY_MOVE_ID = {
  "kamen-rider-faiz-attack-auto-vajin": {
    id: "auto-vajin",
    name: "Auto Vajin",
    element: "Energy",
    damageType: "Ranged"
  },
  "kamen-rider-kaixa-attack-side-basshar": {
    id: "side-basshar",
    name: "Side Basshar",
    element: "Energy",
    damageType: "Ranged"
  },
  "kamen-rider-ryuki-attack-advent": {
    id: "dragreder",
    name: "Dragreder",
    element: "Fire",
    damageType: "Ranged"
  },
  "kamen-rider-kuuga-attack-gouram": {
    id: "gouram",
    name: "Gouram",
    element: "Earth",
    damageType: "Melee"
  }
};
const riderStats = {
  "kamen-rider-decade": { maxHp: 1400, atk: 125, def: 78, speed: 110 },
  "shinken-red": { maxHp: 1350, atk: 125, def: 80, speed: 100 },
  "kamen-rider-g4": { maxHp: 1400, atk: 130, def: 90, speed: 80 },
  "kamen-rider-diend": { maxHp: 1250, atk: 120, def: 70, speed: 115 },
  "kamen-rider-kuuga": { maxHp: 1500, atk: 115, def: 90, speed: 95 },
  "kamen-rider-agito": { maxHp: 1350, atk: 125, def: 78, speed: 105 },
  "kamen-rider-ryuki": { maxHp: 1350, atk: 120, def: 78, speed: 105 },
  "kamen-rider-faiz": { maxHp: 1250, atk: 130, def: 68, speed: 120 },
  "kamen-rider-kaixa": { maxHp: 1300, atk: 125, def: 75, speed: 110 },
  "kamen-rider-blade": { maxHp: 1500, atk: 125, def: 90, speed: 95 },
  "kamen-rider-hibiki": { maxHp: 1450, atk: 120, def: 88, speed: 90 },
  "kamen-rider-ibuki": { maxHp: 1250, atk: 120, def: 70, speed: 120 },
  "kamen-rider-todoroki": { maxHp: 1400, atk: 120, def: 85, speed: 100 },
  "kamen-rider-kabuto": { maxHp: 1250, atk: 130, def: 70, speed: 130 },
  "kamen-rider-den-o": { maxHp: 1400, atk: 120, def: 82, speed: 100 },
  "kamen-rider-kiva": { maxHp: 1350, atk: 125, def: 78, speed: 110 },
  "kamen-rider-skull": { maxHp: 1300, atk: 125, def: 80, speed: 105 },
  "kamen-rider-w": { maxHp: 1350, atk: 125, def: 78, speed: 108 },
  "kamen-rider-ooo": { maxHp: 1350, atk: 125, def: 78, speed: 110 },
  "kamen-rider-fourze": { maxHp: 1400, atk: 120, def: 82, speed: 100 },
  "kamen-rider-wizard": { maxHp: 1300, atk: 125, def: 70, speed: 115 },
  "kamen-rider-gaim": { maxHp: 1450, atk: 125, def: 88, speed: 105 },
  "kamen-rider-drive": { maxHp: 1350, atk: 125, def: 78, speed: 120 },
  "kamen-rider-ghost": { maxHp: 1300, atk: 120, def: 70, speed: 115 },
  "kamen-rider-ex-aid": { maxHp: 1300, atk: 130, def: 68, speed: 120 },
  "kamen-rider-build": { maxHp: 1400, atk: 125, def: 82, speed: 105 },
  "kamen-rider-zi-o": { maxHp: 1450, atk: 130, def: 88, speed: 105 },
  "kamen-rider-ichigo-nigo": { maxHp: 1500, atk: 125, def: 90, speed: 100 },
  riderman: { maxHp: 1300, atk: 125, def: 78, speed: 105 },
  "kamen-rider-v3": { maxHp: 1400, atk: 125, def: 82, speed: 110 },
  "kamen-rider-v3-riderman": { maxHp: 1450, atk: 125, def: 88, speed: 100 },
  "kamen-rider-x": { maxHp: 1350, atk: 125, def: 80, speed: 105 },
  "kamen-rider-amazon": { maxHp: 1450, atk: 130, def: 85, speed: 110 },
  "kamen-rider-x-amazon": { maxHp: 1400, atk: 130, def: 85, speed: 110 },
  "kamen-rider-stronger-skyrider": { maxHp: 1400, atk: 125, def: 82, speed: 115 },
  "kamen-rider-stronger": { maxHp: 1400, atk: 130, def: 85, speed: 105 },
  "kamen-rider-zx": { maxHp: 1300, atk: 130, def: 72, speed: 120 },
  "kamen-rider-super-1": { maxHp: 1350, atk: 125, def: 80, speed: 110 },
  "kamen-rider-super-1-zx": { maxHp: 1400, atk: 130, def: 82, speed: 110 },
  "kamen-rider-black": { maxHp: 1450, atk: 125, def: 88, speed: 100 },
  "kamen-rider-black-rx": { maxHp: 1500, atk: 130, def: 90, speed: 105 },
  "kamen-rider-black-black-rx": { maxHp: 1500, atk: 130, def: 90, speed: 100 },
  "kamen-rider-shin": { maxHp: 1450, atk: 130, def: 85, speed: 95 },
  "kamen-rider-j": { maxHp: 1550, atk: 125, def: 95, speed: 85 },
  "kamen-rider-shin-zo-j": { maxHp: 1500, atk: 130, def: 90, speed: 95 }
};

const riders = rideCatalog.owners.map((owner) => {
  const stats = riderStats[owner.id];
  if (!stats) throw new Error(`Missing base stats for ${owner.name}.`);
  const element = riderElements[owner.id];
  if (!element) throw new Error(`Missing element affinity for ${owner.name}.`);
  return {
    ...owner,
    stats,
    element,
    tags: ["Rider", ...(riderTags[owner.id] || [])]
  };
});

const riderById = Object.fromEntries(riders.map((rider) => [rider.id, rider]));
const moveById = Object.fromEntries(rideCatalog.moves.map((move) => [move.id, move]));
const moves = Object.values(moveById);

function isMoveAvailable(battle, move) {
  if (move.id === DIEND_CROSS_ATTACK_ID) {
    return battle.player.formId === "kamen-rider-diend";
  }
  if (move.type === "final") return move.ownerId === battle.player.formId;
  if (move.type !== "attack") return false;
  if (move.ownerId === DECADE_FORM_ID) return DECADE_BASE_ATTACK_MOVE_IDS.has(move.id);
  if (move.ownerId === battle.player.formId) return true;
  if (
    battle.player.formId === DECADE_FORM_ID
    && DECADE_CROSSOVER_MOVE_IDS.has(move.id)
  ) return true;
  return battle.player.formId === DECADE_FORM_ID && battle.player.violentEmotion;
}

function getAvailableMoves(battle, type) {
  return moves.filter((move) => (
    (!type || type === "all" || move.type === type) && isMoveAvailable(battle, move)
  ));
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getElementMultiplier(attackElement, targetElement) {
  if (!ELEMENTS.includes(attackElement) || !ELEMENTS.includes(targetElement)) return 1;
  if (ELEMENT_ADVANTAGE[attackElement] === targetElement) return 1.25;
  if (ELEMENT_ADVANTAGE[targetElement] === attackElement) return 0.8;
  return 1;
}

function getElementalDamageMultiplier(attackElements, target) {
  const elements = attackElements.filter((element) => ELEMENTS.includes(element));
  if (elements.length === 0) return 1;
  const affinityMultiplier = Math.max(
    ...elements.map((element) => getElementMultiplier(element, target.element))
  );
  return affinityMultiplier * (1 + (target.elementResDebuffPct || 0));
}

function getWeaknessElement(targetElement) {
  return ELEMENTS.find((element) => ELEMENT_ADVANTAGE[element] === targetElement)
    || targetElement;
}

function getMoveCombatTraits(move, attacker, target) {
  const effect = move.effect || "";
  const damageText = move.damageText || "";
  const explicitElements = ELEMENTS.filter((element) => (
    new RegExp(`\\b${element}\\b`, "i").test(damageText)
  ));
  const adaptiveElement = /automatically adapts to match the target'?s elemental weakness/i
    .test(effect);
  const elements = adaptiveElement
    ? [getWeaknessElement(target.element)]
    : explicitElements.length > 0 ? explicitElements : [attacker.element];
  const element = elements[0];
  const damageType = /\bRanged\b/i.test(damageText)
    ? "Ranged"
    : /\bMagic\b/i.test(damageText)
      ? "Magic"
      : "Melee";
  const attackTypes = [damageType];
  if (damageType === "Melee" || /\bPhysical\b/i.test(damageText)) {
    attackTypes.push("Physical");
  }
  attackTypes.push(...elements);
  return {
    element,
    elements,
    damageType,
    attackTypes,
    bypassShields: /bypass(?:es)?(?: all types of)? shields?|bypass(?:es)? enemy physical immunities and shields/i
      .test(effect),
    bypassAllImmunities: /bypass(?:es)? all types of shields and immunities/i.test(effect),
    bypassPhysicalImmunity: /bypass(?:es)? enemy physical immunities and shields/i.test(effect),
    shatterShield: /shatters?\b.*\bshields?/i.test(effect),
    trueDamage: /true damage|completely ignores physical DEF|bypasses physical armor/i
      .test(`${effect} ${move.description}`)
  };
}

function addLog(battle, message) {
  battle.logs.push(message);
  if (battle.logs.length > 10) battle.logs.shift();
}

function createBattle(ownerId) {
  const decade = riderById["kamen-rider-decade"];
  return {
    ownerId,
    turn: "player",
    turnNumber: 1,
    over: false,
    busy: false,
    menuMode: undefined,
    menuOwnerPage: 0,
    menuOwnerId: undefined,
    player: {
      name: decade.name,
      formId: decade.id,
      element: decade.element,
      tags: [...decade.tags],
      baseMaxHp: decade.stats.maxHp,
      maxHp: decade.stats.maxHp,
      hp: decade.stats.maxHp,
      atk: decade.stats.atk,
      def: decade.stats.def,
      speed: decade.stats.speed,
      ap: STARTING_AP,
      apMax: MAX_AP,
      lastAttackElement: undefined,
      weaponMode: null,
      evadePrepared: false,
      evadeUsedThisTurn: false,
      violentEmotion: false,
      defending: false,
      shieldLayers: [],
      typeBlocks: [],
      immunities: [],
      elementResDebuffPct: 0,
      elementResDebuffTurns: 0,
      damageReductionPct: 0,
      damageReductionTurns: 0,
      reflectPct: 0,
      reflectTurns: 0,
      invisibleTurns: 0,
      evasionPct: 0,
      evasionTurns: 0,
      attackBuffPct: 0,
      attackBuffTurns: 0,
      defenseBuffPct: 0,
      defenseBuffTurns: 0,
      speedBuffPct: 0,
      speedBuffTurns: 0,
      maxHpBuffPct: 0,
      maxHpBuffTurns: 0,
      critRateBonus: 0,
      critRateTurns: 0,
      clockUpTurns: 0,
      nextAttackDamageBonus: 1,
      nextCritDamageBonus: 0,
      atkDebuffPct: 0,
      atkDebuffTurns: 0,
      defDebuffPct: 0,
      defDebuffTurns: 0,
      speedDebuffPct: 0,
      speedDebuffTurns: 0,
      driverCharged: false,
      attackRideUsedThisTurn: false,
      resonantAttackRideUsedThisTurn: false,
      formChangeUsedThisTurn: false,
      basicAttackUsedThisTurn: false,
      summons: [],
      cooldownReadyTurn: {},
      formReadyTurn: {},
      lastUsedMoveId: undefined
    },
    enemy: {
      name: "Kamen Rider Blade - King Form",
      maxHp: 1500,
      hp: 1500,
      atk: 118,
      def: 82,
      speed: 95,
      element: riderById["kamen-rider-blade"].element,
      tags: [...riderById["kamen-rider-blade"].tags, "Boss"],
      defending: false,
      isBoss: true,
      evasionPct: 0.05,
      shieldLayers: [],
      typeBlocks: [],
      immunities: [],
      elementResDebuffPct: 0,
      elementResDebuffTurns: 0,
      damageReductionPct: 0,
      damageReductionTurns: 0,
      defenseBuffPct: 0,
      atkDebuffPct: 0,
      atkDebuffTurns: 0,
      defDebuffPct: 0,
      defDebuffTurns: 0,
      speedDebuffPct: 0,
      speedDebuffTurns: 0,
      accuracyDebuffPct: 0,
      accuracyDebuffTurns: 0,
      evasionDebuffPct: 0,
      evasionDebuffTurns: 0,
      stunTurns: 0,
      burnTurns: 0,
      burnDamage: 0,
      bleedTurns: 0,
      bleedDamage: 0,
      delayedDamage: 0,
      summons: []
    },
    logs: [
      `Battle started: ${decade.name} vs Kamen Rider Blade - King Form.`,
      `Turn 1 started with ${STARTING_AP}/${MAX_AP} AP.`
    ]
  };
}

function fleeBattle(battle) {
  if (battle.over) throw new Error("The battle is already over. Use /battle to start a new one.");
  battle.over = true;
  addLog(battle, `${battle.player.name} fled from the battle.`);
}

function getPercent(text, pattern) {
  const match = text.match(pattern);
  return match ? Number(match[1]) / 100 : 0;
}

function getDuration(text, fallback = 1) {
  const match = text.match(/(\d+)\s+turns?/i);
  return match ? Number(match[1]) : fallback;
}

function getMoveRules(move, battle, directChain) {
  const effect = move.effect || "";
  const combatTraits = getMoveCombatTraits(move, battle.player, battle.enemy);
  let ignoreDefPct = getPercent(
    effect,
    /(?:ignore|ignores)\s+(\d+)%\s*(?:of\s+(?:the\s+)?target'?s?\s+)?(?:physical\s+)?DEF/i
  );
  if (
    /true damage|completely ignores physical DEF|bypasses physical armor|pierce enemy defenses/i
      .test(`${effect} ${move.description}`)
    || combatTraits.trueDamage
  ) {
    ignoreDefPct = 1;
  }

  const conditionalBonus = effect.match(/\+?(\d+)% bonus damage (?:if|against) ([^.]+)/i);
  let damageBonus = 1;
  if (conditionalBonus) {
    const condition = conditionalBonus[2].toLowerCase();
    const conditionMet = (
      (condition.includes("stunned") && battle.enemy.stunTurns > 0)
      || (condition.includes("right after attack ride: mach")
        && battle.player.lastUsedMoveId === "kamen-rider-blade-attack-mach")
      || ((condition.includes("bleed") || condition.includes("paralyze"))
        && (battle.enemy.bleedTurns > 0 || battle.enemy.stunTurns > 0))
      || (condition.includes("boss") && battle.enemy.tags.includes("Boss"))
      || (condition.includes("heavy") && battle.enemy.tags.includes("Heavy"))
      || (condition.includes("dark") && battle.enemy.tags.includes("Dark"))
      || (condition.includes("monster") && battle.enemy.tags.includes("Monster"))
    );
    if (conditionMet) damageBonus += Number(conditionalBonus[1]) / 100;
  }
  const alwaysWeakness = /always counts as hitting an elemental weakness/i.test(effect);
  const weaknessDamageBonus = alwaysWeakness
    ? 1 + getPercent(effect, /\+(\d+)% bonus damage/i)
    : 1;
  const summonBonus = move.id === DIEND_CROSS_ATTACK_ID
    ? Math.min(battle.player.summons.length, 2) * 0.15
    : 0;
  damageBonus += summonBonus;
  if (/damage scales higher based on the speed difference/i.test(effect)) {
    const userSpeed = battle.player.speed * (1 + battle.player.speedBuffPct);
    const enemySpeed = battle.enemy.speed * (1 - battle.enemy.speedDebuffPct);
    damageBonus += clamp((userSpeed - enemySpeed) / 1000, 0, 0.25);
  }

  const guaranteedCritical = /guaranteed critical hit/i.test(effect);
  let forceCrit = guaranteedCritical;
  if (/if the target'?s remaining HP is below 50%/i.test(effect)) {
    forceCrit = battle.enemy.hp <= battle.enemy.maxHp * 0.5;
  } else if (/if the user is still under Clock Up/i.test(effect)) {
    forceCrit = battle.player.clockUpTurns > 0;
  }
  const critRateBonus = getPercent(effect, /\+(\d+)%\s*(?:bonus\s*)?Crit Rate/i);
  const critDamageBonus = getPercent(effect, /\+(\d+)%\s*(?:bonus\s*)?Crit Damage/i);
  const guaranteedHit = /guaranteed hit|cannot be dodged/i.test(effect);
  const accuracyBonus = getPercent(effect, /\+(\d+)%\s+Accuracy/i);
  const hitCountMatch = effect.match(/(?:strikes?|fires?|hits?)\s+(\d+)\s+(?:consecutive\s+)?(?:hits|times)/i)
    || effect.match(/(\d+)\s+consecutive\s+hits/i)
    || move.damageText.match(/Multi-Hit\s+(\d+)x/i);
  let hitMultipliers = move.damageMultipliers;
  if (hitMultipliers.length === 1 && hitCountMatch) {
    const hitCount = Number(hitCountMatch[1]);
    if (hitCount > 1) {
      hitMultipliers = Array(hitCount).fill(hitMultipliers[0] / hitCount);
    }
  }

  const preStrikeAtkBuff = /before the strike lands|before the strike/i.test(effect)
    ? getPercent(effect, /(?:increases?|boosts?)\s+(?:user'?s?\s+)?ATK\s+by\s+\+?(\d+)%/i)
    : 0;
  return {
    effect,
    baseCritChance: 0.1,
    ignoreDefPct,
    damageBonus,
    critRateBonus,
    critDamageBonus,
    forceCrit,
    guaranteedHit,
    accuracyBonus,
    element: combatTraits.element,
    elementMultiplier: alwaysWeakness
      ? weaknessDamageBonus
      : getElementalDamageMultiplier(combatTraits.elements, battle.enemy),
    elements: combatTraits.elements,
    damageType: combatTraits.damageType,
    attackTypes: combatTraits.attackTypes,
    bypassShields: combatTraits.bypassShields,
    bypassAllImmunities: combatTraits.bypassAllImmunities,
    bypassPhysicalImmunity: combatTraits.bypassPhysicalImmunity,
    shatterShield: combatTraits.shatterShield,
    trueDamage: combatTraits.trueDamage,
    directChain,
    hitMultipliers,
    preStrikeAtkBuff
  };
}

function damageIsImmune(target, rules) {
  if (rules.bypassAllImmunities) return false;
  return target.immunities.some((immunity) => {
    const types = immunity.types || ["All"];
    if (rules.bypassPhysicalImmunity && types.includes("Physical")) return false;
    return types.includes("All")
      || types.some((type) => rules.attackTypes.includes(type));
  });
}

function absorbShieldDamage(target, damage, bypassShields) {
  if (bypassShields || damage <= 0) return { damage, absorbed: 0 };
  let remainingDamage = damage;
  let absorbed = 0;
  for (const layer of target.shieldLayers) {
    if (remainingDamage <= 0) break;
    const amount = Math.min(layer.hp, remainingDamage);
    layer.hp -= amount;
    remainingDamage -= amount;
    absorbed += amount;
  }
  target.shieldLayers = target.shieldLayers.filter((layer) => layer.hp > 0);
  return { damage: remainingDamage, absorbed };
}

function resolveDamage(battle, attacker, target, multiplier, rules, hitCount, rng, nextAttackDamageBonus) {
  const evasionPct = target.evasionPct || 0;
  const hitChance = rules.guaranteedHit
    ? 1
    : clamp(
      1 - evasionPct * (1 - (target.evasionDebuffPct || 0)) + (rules.accuracyBonus || 0),
      0.05,
      1
    );
  if (rng() >= hitChance) {
    return { damage: 0, critical: false, missed: true, hits: 0, attempted: false };
  }

  if (target.invisibleTurns > 0 && !rules.bypassAllImmunities) {
    addLog(battle, `${attacker.name}'s attack could not target invisible ${target.name}.`);
    return { damage: 0, critical: false, blocked: true, hits: 0, attempted: false };
  }
  if (damageIsImmune(target, rules)) {
    addLog(battle, `${target.name}'s immunity blocked the attack.`);
    return { damage: 0, critical: false, blocked: true, hits: 0, attempted: true };
  }
  const blockMatches = (block) => block.types.some((type) => (
    rules.attackTypes.includes(type)
    && !(rules.bypassPhysicalImmunity && type === "Physical")
  ));
  const blockedByType = target.typeBlocks.some(blockMatches) && !rules.bypassAllImmunities;
  if (blockedByType) {
    addLog(battle, `${target.name}'s ${target.typeBlocks.find(blockMatches).name} blocked the attack type.`);
    return { damage: 0, critical: false, blocked: true, hits: 0, attempted: true };
  }

  if (rules.shatterShield && !rules.shieldShattered) {
    if (target.shieldLayers.length > 0) {
      target.shieldLayers = [];
      addLog(battle, `${attacker.name} shattered ${target.name}'s shield.`);
    }
    rules.shieldShattered = true;
  }

  const effectiveAtk = attacker.atk
    * (1 + (attacker.attackBuffPct || 0) - (attacker.atkDebuffPct || 0)
      + (rules.preStrikeAtkBuff || 0))
    * nextAttackDamageBonus;
  const effectiveDef = target.def
    * (1 + (target.defenseBuffPct || 0) - (target.defDebuffPct || 0))
    * (1 - rules.ignoreDefPct);
  const baseDamage = Math.max(
    1,
    Math.round(
      effectiveAtk * multiplier * (rules.damageBonus || 1) * (rules.elementMultiplier || 1)
      - (effectiveDef * (rules.defenseCoefficient || 0.35) / hitCount)
    )
  );
  const critChance = clamp(
    (rules.forceCrit ? 1 : (rules.baseCritChance === undefined ? 0.1 : rules.baseCritChance))
      + (rules.critRateBonus || 0)
      + (attacker.critRateTurns > 0 ? attacker.critRateBonus : 0)
      + (rules.directChain ? 0.2 : 0),
    0,
    1
  );
  const critical = rng() < critChance;
  const critMultiplier = 1.5
    + (rules.critDamageBonus || 0)
    + (attacker.nextCritDamageBonus || 0);
  const postCritDamage = critical ? Math.round(baseDamage * critMultiplier) : baseDamage;
  const postReductionDamage = (target.damageReductionPct || 0) >= 1
    ? 0
    : Math.max(
      0,
      Math.round(postCritDamage * (1 - (target.damageReductionPct || 0)))
    );
  const shieldResult = absorbShieldDamage(target, postReductionDamage, rules.bypassShields);
  if (shieldResult.absorbed > 0) {
    addLog(battle, `${target.name}'s shield absorbed ${shieldResult.absorbed} damage.`);
  }
  target.hp = clamp(target.hp - shieldResult.damage, 0, target.maxHp);
  return {
    damage: shieldResult.damage,
    critical,
    missed: false,
    blocked: false,
    hits: 1,
    attempted: true,
    shieldAbsorbed: shieldResult.absorbed
  };
}

function getDamage(battle, multiplier, rules, hitCount, rng, nextAttackDamageBonus) {
  return resolveDamage(
    battle,
    battle.player,
    battle.enemy,
    multiplier,
    rules,
    hitCount,
    rng,
    nextAttackDamageBonus
  );
}

function getBasicAttackRules(attacker, target) {
  const weaponMode = attacker.weaponMode;
  const damageType = weaponMode?.damageType || "Melee";
  return {
    damageBonus: 1 + (weaponMode?.damageBonus || 0),
    element: attacker.element,
    elements: [attacker.element],
    elementMultiplier: getElementalDamageMultiplier([attacker.element], target),
    damageType,
    attackTypes: [
      damageType,
      ...(damageType === "Melee" ? ["Physical"] : []),
      attacker.element
    ],
    baseCritChance: 0.1,
    critRateBonus: 0,
    critDamageBonus: 0,
    forceCrit: false,
    guaranteedHit: false,
    accuracyBonus: 0,
    directChain: false,
    ignoreDefPct: 0,
    preStrikeAtkBuff: 0,
    defenseCoefficient: 0.35,
    bypassShields: false,
    bypassAllImmunities: false,
    bypassPhysicalImmunity: false,
    shatterShield: false,
  };
}

function dealMoveDamage(battle, rules, { resonant = false } = {}, rng) {
  let totalDamage = 0;
  let criticalHits = 0;
  let misses = 0;
  let hits = 0;
  let attemptedHits = 0;
  if (resonant) rules.damageBonus *= 1.15;
  const nextAttackDamageBonus = battle.player.nextAttackDamageBonus;
  const multipliers = rules.hitMultipliers;
  if (multipliers.length > 0) battle.player.nextAttackDamageBonus = 1;

  for (const multiplier of multipliers) {
    const hit = getDamage(battle, multiplier, rules, multipliers.length, rng, nextAttackDamageBonus);
    if (hit.attempted) attemptedHits += 1;
    if (hit.missed) {
      misses += 1;
      continue;
    }
    if (hit.hits > 0) hits += 1;
    totalDamage += hit.damage;
    if (hit.critical) criticalHits += 1;
    if (battle.enemy.hp === 0) break;
  }

  if (multipliers.length > 0) battle.player.nextCritDamageBonus = 0;
  return { totalDamage, criticalHits, misses, hits, attemptedHits };
}

function getStatDebuff(effect, stat) {
  const expression = new RegExp(
    `(?:reduces?|lowers?|decreases?)\\s+(?:(?:the\\s+)?target'?s?\\s+|their\\s+|enemy'?s?\\s+)?[^.]*?\\b${stat}\\b[^.]*?by\\s+(\\d+)%`,
    "i"
  );
  return getPercent(effect, expression);
}

function setTimedEffect(target, percentKey, turnsKey, percent, turns) {
  if (!percent) return;
  target[percentKey] = Math.max(target[percentKey] || 0, percent);
  target[turnsKey] = Math.max(target[turnsKey] || 0, turns);
}

function healPlayer(battle, amount) {
  const player = battle.player;
  const previousHp = player.hp;
  player.hp = clamp(player.hp + Math.round(amount), 0, player.maxHp);
  return player.hp - previousHp;
}

function applyPlayerEffectsBeforeDamage(battle, move, rules) {
  const player = battle.player;
  const effect = rules.effect;
  const duration = getDuration(effect);
  const attackBuff = getPercent(
    effect,
    /(?:increases?|boosts?)\s+(?:the\s+)?user'?s?\s+ATK\s+by\s+\+?(\d+)%/i
  );
  if (attackBuff && !rules.preStrikeAtkBuff) {
    setTimedEffect(player, "attackBuffPct", "attackBuffTurns", attackBuff, duration);
  }

  const defenseBuff = getPercent(
    effect,
    /(?:increases?|boosts?)\s+(?:(?:the\s+)?user'?s?\s+)?DEF\s+by\s+\+?(\d+)%/i
  ) || getPercent(effect, /HP\/DEF\s+by\s+\+?(\d+)%/i);
  if (defenseBuff) {
    setTimedEffect(player, "defenseBuffPct", "defenseBuffTurns", defenseBuff, duration);
  }

  const maxHpBuff = getPercent(
    effect,
    /boosts?\s+(?:the\s+)?user'?s?\s+HP\/DEF\s+by\s+\+?(\d+)%/i
  );
  if (maxHpBuff) {
    const previousMaxHp = player.maxHp;
    setTimedEffect(player, "maxHpBuffPct", "maxHpBuffTurns", maxHpBuff, duration);
    player.maxHp = Math.round(player.baseMaxHp * (1 + player.maxHpBuffPct));
    player.hp = clamp(player.hp + player.maxHp - previousMaxHp, 0, player.maxHp);
  }

  const speedBuff = getPercent(effect, /\+(\d+)%\s+Speed/i);
  if (speedBuff && /user|user's|next attack|extra turn/i.test(effect)) {
    setTimedEffect(player, "speedBuffPct", "speedBuffTurns", speedBuff, duration);
  } else if (/immediate Extra Turn/i.test(effect)) {
    setTimedEffect(player, "speedBuffPct", "speedBuffTurns", 0.4, duration);
  }

  const evasionBuff = getPercent(effect, /Evasion\s+by\s+\+?(\d+)%/i);
  if (evasionBuff) {
    setTimedEffect(player, "evasionPct", "evasionTurns", evasionBuff, duration);
  }

  const critRateBuff = getPercent(effect, /\+(\d+)%\s*(?:bonus\s*)?Crit Rate/i);
  if (critRateBuff && !/for this attack/i.test(effect)) {
    setTimedEffect(player, "critRateBonus", "critRateTurns", critRateBuff, duration);
  }

  if (/Clock Up/i.test(move.name)) {
    player.clockUpTurns = Math.max(player.clockUpTurns, duration);
  }

  if (/Invisible/i.test(move.name)) {
    player.invisibleTurns = Math.max(player.invisibleTurns, 1);
    player.immunities = player.immunities.filter((immunity) => immunity.source !== "Invisible");
    player.immunities.push({
      source: "Invisible",
      types: ["All"],
      turns: 1
    });
    player.nextCritDamageBonus = Math.max(player.nextCritDamageBonus, 0.5);
  }

  const reduction = getPercent(effect, /reduces? incoming damage taken by\s+(\d+)%/i);
  if (reduction) {
    setTimedEffect(player, "damageReductionPct", "damageReductionTurns", reduction, duration);
  } else if (/Blocks 100% of Ranged and Magic Damage/i.test(effect)) {
    player.typeBlocks = player.typeBlocks.filter((block) => block.name !== "Barrier");
    player.typeBlocks.push({
      name: "Barrier",
      source: "Decade Barrier",
      types: ["Ranged", "Magic"],
      turns: duration
    });
  }

  const reflection = getPercent(effect, /reflects?\s+(\d+)%\s+of melee damage/i);
  if (reflection) {
    setTimedEffect(player, "reflectPct", "reflectTurns", reflection, duration);
  }

  if (/boosts? next attack'?s ATK by/i.test(effect)) {
    const bonus = getPercent(effect, /boosts? next attack'?s ATK by\s+\+?(\d+)%/i);
    player.nextAttackDamageBonus *= 1 + bonus;
  }

}

function applyTargetEffects(battle, move, totalDamage, rng) {
  const enemy = battle.enemy;
  const effect = move.effect || "";
  const duration = getDuration(effect);
  const chance = getPercent(effect, /(\d+)% chance/i) || 1;

  const defDebuff = getStatDebuff(effect, "DEF");
  setTimedEffect(enemy, "defDebuffPct", "defDebuffTurns", defDebuff, duration);
  const atkDebuff = getStatDebuff(effect, "ATK");
  setTimedEffect(enemy, "atkDebuffPct", "atkDebuffTurns", atkDebuff, duration);
  const speedDebuff = getStatDebuff(effect, "Speed");
  setTimedEffect(enemy, "speedDebuffPct", "speedDebuffTurns", speedDebuff, duration);
  const accuracyDebuff = getStatDebuff(effect, "Accuracy");
  setTimedEffect(enemy, "accuracyDebuffPct", "accuracyDebuffTurns", accuracyDebuff, duration);
  const evasionDebuff = getStatDebuff(effect, "Evasion");
  setTimedEffect(enemy, "evasionDebuffPct", "evasionDebuffTurns", evasionDebuff, duration);
  const elementResDebuff = getStatDebuff(effect, "Elemental RES");
  setTimedEffect(
    enemy,
    "elementResDebuffPct",
    "elementResDebuffTurns",
    elementResDebuff,
    duration
  );

  if (/Burn/i.test(effect) && rng() < chance) {
    const burnMultiplier = /2x normal burn damage/i.test(effect) ? 2 : 1;
    enemy.burnTurns = Math.max(enemy.burnTurns, duration);
    enemy.burnDamage = Math.max(
      enemy.burnDamage,
      Math.round(battle.player.atk * 0.1 * burnMultiplier)
    );
  }
  if (/Bleed/i.test(effect) && rng() < chance) {
    enemy.bleedTurns = Math.max(enemy.bleedTurns, duration);
    enemy.bleedDamage = Math.max(enemy.bleedDamage, Math.round(battle.player.atk * 0.1));
  }

  if (/Stun|Paralyz|Turn Delay|Turn Meter|delays?[^.]*turn|Knockback/i.test(effect)) {
    const delayPercent = getPercent(effect, /(?:Turn Delay|delays?[^.]*?by)\s+(\d+)%/i);
    const stunChance = /Stun|Paralyz/i.test(effect) ? chance : delayPercent || chance;
    if (rng() < stunChance) enemy.stunTurns = Math.max(enemy.stunTurns, duration);
  }

  if (/shatters?|dispels?.*buff|removes?.*buff/i.test(effect)) {
    enemy.defending = false;
  }

  const echo = getPercent(effect, /echoes?\s+(\d+)%\s+of total damage/i);
  if (echo && totalDamage > 0) {
    enemy.delayedDamage += Math.round(totalDamage * echo);
  }
}

function applyPlayerEffectsAfterDamage(battle, move, totalDamage, rng) {
  const player = battle.player;
  const effect = move.effect || "";
  const lifesteal = getPercent(effect, /(\d+)%\s+of damage dealt/i);
  let healing = 0;
  if (lifesteal && totalDamage > 0) {
    healing += healPlayer(battle, totalDamage * lifesteal);
  }

  const hpRestore = getPercent(effect, /restores?\s+(\d+)%\s+of (?:the )?user'?s HP/i)
    || getPercent(effect, /restores?\s+(\d+)%\s+of user's HP/i);
  if (hpRestore) healing += healPlayer(battle, player.maxHp * hpRestore);

  const apRefund = Number(effect.match(/refunds?\s+\+?(\d+)\s+AP/i)?.[1] || 0);
  if (apRefund) player.ap = clamp(player.ap + apRefund, 0, MAX_AP);

  const itemChance = getPercent(effect, /(\d+)% chance to spawn a recovery item/i);
  if (itemChance && rng() < itemChance) {
    if (rng() < 0.5) {
      healing += healPlayer(battle, player.maxHp * 0.1);
    } else {
      player.ap = clamp(player.ap + 1, 0, MAX_AP);
    }
  }

  if (/cleanses? all negative debuffs/i.test(effect)) {
    player.atkDebuffPct = 0;
    player.atkDebuffTurns = 0;
    player.defDebuffPct = 0;
    player.defDebuffTurns = 0;
    player.speedDebuffPct = 0;
    player.speedDebuffTurns = 0;
  }

  return healing;
}

function applyEffectDurations(entity, fields) {
  for (const [turnsKey, percentKey] of fields) {
    if (entity[turnsKey] > 0) {
      entity[turnsKey] -= 1;
      if (entity[turnsKey] === 0 && percentKey) entity[percentKey] = 0;
    }
  }
}

function checkBattleEnd(battle) {
  if (battle.enemy.hp <= 0) {
    battle.enemy.hp = 0;
    battle.over = true;
    addLog(battle, `${battle.enemy.name} was defeated. You win!`);
    return true;
  }
  if (battle.player.hp <= 0) {
    battle.player.hp = 0;
    battle.over = true;
    addLog(battle, `${battle.player.name} was defeated. Game over.`);
    return true;
  }
  return false;
}

function prepareEvade(battle) {
  const player = battle.player;
  if (player.evadeUsedThisTurn) throw new Error("Evade can only be used once per turn.");
  if (player.ap < EVADE_AP_COST) {
    throw new Error(`Not enough AP. Evade costs ${EVADE_AP_COST} AP; you have ${player.ap}.`);
  }
  player.ap -= EVADE_AP_COST;
  player.evadeUsedThisTurn = true;
  player.evadePrepared = true;
  addLog(battle, `${player.name} prepared Evade. The next enemy attack has a 50% chance to miss.`);
}

function addSummon(battle, move) {
  const definition = SUMMON_BY_MOVE_ID[move.id];
  if (!definition) return;
  const summons = battle.player.summons;
  if (summons.length >= 2) {
    const replaced = summons.shift();
    addLog(battle, `${replaced.name} left the Assist Slot to make room for ${definition.name}.`);
  }
  summons.push({
    ...definition,
    atk: battle.player.atk,
    turns: 2,
    sourceMoveId: move.id
  });
  addLog(battle, `${definition.name} joined the field in an Assist Slot.`);
}

function resolveSummonAssists(battle, rng) {
  const { player, enemy } = battle;
  for (const summon of player.summons) {
    const rules = getBasicAttackRules(player, enemy);
    rules.element = summon.element;
    rules.elements = [summon.element];
    rules.elementMultiplier = getElementalDamageMultiplier([summon.element], enemy);
    rules.damageType = summon.damageType;
    rules.attackTypes = [
      summon.damageType,
      ...(summon.damageType === "Melee" ? ["Physical"] : []),
      summon.element
    ];
    rules.baseCritChance = 0;
    rules.guaranteedHit = true;
    const result = resolveDamage(
      battle,
      { ...player, name: summon.name, atk: summon.atk, element: summon.element },
      enemy,
      0.2,
      rules,
      1,
      rng,
      1
    );
    addLog(
      battle,
      result.damage > 0
        ? `${summon.name} assisted for ${result.damage} damage.`
        : `${summon.name}'s assist was blocked.`
    );
  }
}

function tickSummons(player) {
  for (const summon of player.summons) summon.turns -= 1;
  player.summons = player.summons.filter((summon) => summon.turns > 0);
}

function tickDefensiveLayers(entity) {
  for (const layer of entity.shieldLayers) layer.turns -= 1;
  entity.shieldLayers = entity.shieldLayers.filter((layer) => layer.turns > 0 && layer.hp > 0);
  for (const block of entity.typeBlocks) block.turns -= 1;
  entity.typeBlocks = entity.typeBlocks.filter((block) => block.turns > 0);
  for (const immunity of entity.immunities) immunity.turns -= 1;
  entity.immunities = entity.immunities.filter((immunity) => immunity.turns > 0);
}

function beginPlayerTurn(battle) {
  battle.turnNumber += 1;
  battle.turn = "player";
  battle.player.ap = clamp(battle.player.ap + AP_REGEN, 0, MAX_AP);
  battle.player.defending = false;
  battle.player.attackRideUsedThisTurn = false;
  battle.player.resonantAttackRideUsedThisTurn = false;
  battle.player.formChangeUsedThisTurn = false;
  battle.player.basicAttackUsedThisTurn = false;
  battle.player.evadeUsedThisTurn = false;
  addLog(battle, `Turn ${battle.turnNumber} started. AP: ${battle.player.ap}/${MAX_AP} (+${AP_REGEN}).`);
}

function enemyTurn(battle, rng) {
  const { player, enemy } = battle;
  resolveSummonAssists(battle, rng);
  const damageOverTime = enemy.burnDamage + enemy.bleedDamage + enemy.delayedDamage;
  if (damageOverTime > 0) {
    enemy.hp = clamp(enemy.hp - damageOverTime, 0, enemy.maxHp);
    addLog(battle, `${enemy.name} took ${damageOverTime} damage from ongoing effects.`);
    enemy.delayedDamage = 0;
  }

  if (checkBattleEnd(battle)) return;

  const enemyAttackType = enemy.nextAttackType || "Melee";
  enemy.nextAttackType = undefined;
  const enemyAttackTypes = [enemyAttackType, enemy.element];
  if (enemyAttackType === "Melee") enemyAttackTypes.push("Physical");
  const enemyAttackRules = {
    ...getBasicAttackRules(enemy, player),
    elementMultiplier: getElementalDamageMultiplier([enemy.element], player),
    damageType: enemyAttackType,
    attackTypes: enemyAttackTypes,
    baseCritChance: 0,
    guaranteedHit: true,
    defenseCoefficient: 0.55
  };
  const attackPlayer = () => {
    const result = resolveDamage(battle, enemy, player, 1, enemyAttackRules, 1, rng, 1);
    if (result.damage > 0) {
      addLog(battle, `${enemy.name} attacked ${player.name} for ${result.damage} damage.`);
    }

    if (player.reflectTurns > 0 && player.reflectPct > 0 && result.damage > 0) {
      const reflected = Math.round(result.damage * player.reflectPct);
      enemy.hp = clamp(enemy.hp - reflected, 0, enemy.maxHp);
      if (reflected > 0) addLog(battle, `${player.name} reflected ${reflected} damage.`);
    }
  };
  if (enemy.stunTurns > 0) {
    addLog(battle, `${enemy.name} is stunned and loses the turn.`);
  } else if (player.invisibleTurns > 0) {
    addLog(battle, `${enemy.name}'s attack missed ${player.name}, who is invisible.`);
  } else if (player.evadePrepared) {
    if (rng() < 0.5) {
      addLog(battle, `${player.name} successfully evaded ${enemy.name}'s attack.`);
    } else {
      addLog(battle, `${player.name}'s Evade failed.`);
      attackPlayer();
    }
  } else {
    const playerSpeed = player.speed
      * (1 + player.speedBuffPct - player.speedDebuffPct);
    const enemyAccuracyPenalty = enemy.accuracyDebuffPct;
    const evadeChance = clamp(
      0.08 + (playerSpeed - enemy.speed * (1 - enemy.speedDebuffPct)) / 500
        + player.evasionPct + enemyAccuracyPenalty,
      0.03,
      0.85
    );
    if (rng() < evadeChance) {
      addLog(battle, `${player.name} evaded ${enemy.name}'s attack.`);
    } else {
      attackPlayer();
    }
  }

  if (enemy.burnTurns > 0) {
    enemy.burnTurns -= 1;
    if (!enemy.burnTurns) enemy.burnDamage = 0;
  }
  if (enemy.bleedTurns > 0) {
    enemy.bleedTurns -= 1;
    if (!enemy.bleedTurns) enemy.bleedDamage = 0;
  }
  if (enemy.stunTurns > 0) enemy.stunTurns -= 1;
  applyEffectDurations(player, [
    ["damageReductionTurns", "damageReductionPct"],
    ["reflectTurns", "reflectPct"],
    ["evasionTurns", "evasionPct"],
    ["attackBuffTurns", "attackBuffPct"],
    ["defenseBuffTurns", "defenseBuffPct"],
    ["speedBuffTurns", "speedBuffPct"],
    ["critRateTurns", "critRateBonus"],
    ["clockUpTurns"]
  ]);
  if (player.maxHpBuffTurns > 0) {
    player.maxHpBuffTurns -= 1;
    if (!player.maxHpBuffTurns) {
      player.maxHpBuffPct = 0;
      player.maxHp = player.baseMaxHp;
      player.hp = Math.min(player.hp, player.maxHp);
    }
  }
  applyEffectDurations(enemy, [
    ["atkDebuffTurns", "atkDebuffPct"],
    ["defDebuffTurns", "defDebuffPct"],
    ["speedDebuffTurns", "speedDebuffPct"],
    ["accuracyDebuffTurns", "accuracyDebuffPct"],
    ["evasionDebuffTurns", "evasionDebuffPct"],
    ["elementResDebuffTurns", "elementResDebuffPct"]
  ]);
  tickDefensiveLayers(player);
  tickDefensiveLayers(enemy);
  tickSummons(player);
  player.invisibleTurns = Math.max(0, player.invisibleTurns - 1);
  player.evadePrepared = false;
  player.defending = false;
  enemy.defending = false;

  if (!checkBattleEnd(battle)) beginPlayerTurn(battle);
}

function endTurn(battle, rng) {
  if (battle.over) throw new Error("The battle is already over.");
  if (battle.turn !== "player") throw new Error("It is not the player's turn.");
  addLog(battle, `${battle.player.name} ended turn ${battle.turnNumber}.`);
  battle.turn = "enemy";
  enemyTurn(battle, rng);
}

function performBasicAttack(battle, rng) {
  const player = battle.player;
  if (player.basicAttackUsedThisTurn) {
    throw new Error("Basic Attack can only be used once per turn.");
  }

  const attackRules = getBasicAttackRules(player, battle.enemy);
  player.lastAttackElement = attackRules.element;
  const result = getDamage(
    battle,
    1,
    attackRules,
    1,
    rng,
    player.nextAttackDamageBonus
  );
  player.nextAttackDamageBonus = 1;
  player.nextCritDamageBonus = 0;
  const previousAp = player.ap;
  player.ap = clamp(player.ap + 2, 0, MAX_AP);
  player.basicAttackUsedThisTurn = true;
  const apGained = player.ap - previousAp;

  let cooldownMessage = "";
  if (player.lastUsedMoveId && player.cooldownReadyTurn[player.lastUsedMoveId] > battle.turnNumber + 1) {
    player.cooldownReadyTurn[player.lastUsedMoveId] -= 1;
    cooldownMessage = " Its cooldown was reduced by 1 turn.";
  }
  addLog(
    battle,
    `${player.name} used ${attackRules.damageType} Basic Attack for ${result.damage} damage${result.missed ? " (MISS)" : result.blocked ? " (BLOCKED)" : result.critical ? " (CRIT!)" : ""}. AP +${apGained}.${cooldownMessage}`
  );
  checkBattleEnd(battle);
}

function useRide(battle, moveId, rng) {
  const move = moveById[moveId];
  if (!move) throw new Error("That Ride card does not exist.");
  if (!isMoveAvailable(battle, move)) {
    const reason = battle.player.formId === DECADE_FORM_ID && move.ownerId === DECADE_FORM_ID
      ? "is not available in Decade's Base Form."
      : "requires Kamen Ride to its owner form first.";
    throw new Error(`${move.name} ${reason}`);
  }
  if (move.type === "final" && !battle.player.driverCharged) {
    throw new Error("Driver Charged is required. Use an Attack Ride first.");
  }

  const player = battle.player;
  const readyTurn = player.cooldownReadyTurn[move.id] || 0;
  if (readyTurn > battle.turnNumber) {
    throw new Error(`${move.name} is on cooldown until turn ${readyTurn}.`);
  }

  const resonant = move.type === "attack" && player.formId === move.ownerId;
  const directChain = move.type === "final"
    && move.ownerId === player.formId
    && player.driverCharged
    && player.attackRideUsedThisTurn
    && player.resonantAttackRideUsedThisTurn;
  const apCost = move.type === "final" && directChain ? move.apCost - 1 : move.apCost;
  if (player.ap < apCost) {
    throw new Error(`Not enough AP. ${move.name} costs ${apCost} AP; you have ${player.ap}.`);
  }

  player.ap -= apCost;
  const rules = getMoveRules(move, battle, directChain);
  player.lastAttackElement = rules.element;
  const weaponMode = WEAPON_MODES[move.id];
  if (weaponMode) {
    player.weaponMode = { ...weaponMode };
    addLog(battle, `${player.name} switched the Ride Booker to ${weaponMode.name}. Basic Attack is empowered until the weapon changes.`);
  }
  applyPlayerEffectsBeforeDamage(battle, move, rules);
  const result = dealMoveDamage(battle, rules, { resonant }, rng);
  if (rules.hitMultipliers.length === 0 || result.hits > 0) {
    applyTargetEffects(battle, move, result.totalDamage, rng);
  }
  const healing = applyPlayerEffectsAfterDamage(battle, move, result.totalDamage, rng);
  addSummon(battle, move);
  player.cooldownReadyTurn[move.id] = battle.turnNumber + (move.type === "final" ? 3 : 2);
  player.lastUsedMoveId = move.id;

  if (move.type === "attack") {
    player.driverCharged = true;
    player.attackRideUsedThisTurn = true;
    if (resonant) {
      player.resonantAttackRideUsedThisTurn = true;
      player.ap = clamp(player.ap + 1, 0, MAX_AP);
    }
  } else {
    player.driverCharged = false;
  }

  const modeText = resonant
    ? " Form Resonance."
    : player.violentEmotion && move.ownerId !== player.formId
      ? " Violent Emotion."
      : "";
  const damageText = result.totalDamage
    ? ` for ${result.totalDamage} damage${result.criticalHits ? ` (${result.criticalHits} CRIT)` : ""}`
    : result.misses ? " (MISS)" : "";
  const chainText = directChain ? " Direct Chain: -1 AP, +20% Crit Rate." : "";
  const refundText = move.type === "attack" && resonant ? " AP +1 refund." : "";
  const healingText = healing ? ` Restored ${healing} HP.` : "";
  const elementNames = rules.elements.join("/");
  const elementText = rules.elementMultiplier > 1
    ? ` ${elementNames} hit an elemental weakness.`
    : rules.elementMultiplier < 1 ? ` ${elementNames} was resisted.` : "";
  addLog(
    battle,
    `${player.name} used ${move.type === "final" ? "Final Attack Ride" : "Attack Ride"}: ${move.name}${damageText}.${elementText}${modeText}${refundText}${chainText}${healingText}`
  );
  checkBattleEnd(battle);
}

function transform(battle, ownerId) {
  const target = riderById[ownerId];
  if (!target) throw new Error("That Rider form does not exist.");
  const player = battle.player;
  if (player.formId === ownerId) throw new Error(`${target.name} is already active.`);
  if (player.formChangeUsedThisTurn) throw new Error("Kamen Ride can only be used once per turn.");

  const readyTurn = player.formReadyTurn[ownerId] || 0;
  if (readyTurn > battle.turnNumber) {
    throw new Error(`${target.name} is on cooldown until turn ${readyTurn}.`);
  }

  const previousName = player.name;
  const hpRatio = player.hp / player.maxHp;
  player.formId = target.id;
  player.name = target.name;
  player.element = target.element;
  player.tags = [...target.tags];
  player.baseMaxHp = target.stats.maxHp;
  player.maxHp = Math.round(player.baseMaxHp * (1 + player.maxHpBuffPct));
  player.hp = clamp(Math.round(player.maxHp * hpRatio), 1, player.maxHp);
  player.atk = target.stats.atk;
  player.def = target.stats.def;
  player.speed = target.stats.speed;
  player.formReadyTurn[ownerId] = battle.turnNumber + 3;
  player.formChangeUsedThisTurn = true;
  player.violentEmotion = false;
  player.driverCharged = false;
  player.attackRideUsedThisTurn = false;
  player.resonantAttackRideUsedThisTurn = false;
  addLog(battle, `${previousName} used Kamen Ride: ${target.name}. The player turn continues; Driver Charged was reset.`);
}

function toggleViolentEmotion(battle) {
  const player = battle.player;
  if (player.formId !== DECADE_FORM_ID) {
    throw new Error("Violent Emotion is only available in Decade's Base Form.");
  }
  player.violentEmotion = !player.violentEmotion;
  addLog(
    battle,
    `Violent Emotion ${player.violentEmotion ? "activated" : "deactivated"}.`
  );
}

function performAction(battle, action, rng = Math.random) {
  if (battle.over) throw new Error("The battle is already over. Use /battle to start a new one.");
  if (battle.turn !== "player") throw new Error("It is not the player's turn.");

  if (action.type === "basicAttack") {
    performBasicAttack(battle, rng);
    return;
  }
  if (action.type === "ride") {
    useRide(battle, action.moveId, rng);
    return;
  }
  if (action.type === "transform") {
    transform(battle, action.ownerId);
    return;
  }
  if (action.type === "violentEmotion") {
    toggleViolentEmotion(battle);
    return;
  }
  if (action.type === "evade") {
    prepareEvade(battle);
    return;
  }
  if (action.type === "endTurn") {
    endTurn(battle, rng);
    return;
  }
  if (action.type === "flee") {
    fleeBattle(battle);
    return;
  }
  throw new Error("Unknown battle action.");
}

function getBattleStatus(battle) {
  const playerStatus = [
    battle.player.driverCharged ? "Driver Charged" : "Driver Empty",
    battle.player.formChangeUsedThisTurn ? "Kamen Ride Used" : "Kamen Ride Ready",
    battle.player.weaponMode ? battle.player.weaponMode.name : "Unarmed",
    battle.player.evadePrepared ? "Evade Prepared" : undefined,
    battle.player.violentEmotion ? "Violent Emotion"
      : battle.player.formId === DECADE_FORM_ID ? "Base Form" : undefined
  ];

  return {
    player: playerStatus.filter(Boolean).join(", "),
    enemy: battle.enemy.stunTurns > 0
      ? "Stunned"
      : battle.enemy.defending ? "Defending" : "Ready"
  };
}

module.exports = {
  AP_REGEN,
  MAX_AP,
  EVADE_AP_COST,
  STARTING_AP,
  createBattle,
  fleeBattle,
  getAvailableMoves,
  getBattleStatus,
  isMoveAvailable,
  moveById,
  performAction,
  riders,
  riderById
};
