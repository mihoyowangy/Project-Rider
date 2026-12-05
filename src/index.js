const {
  ActionRowBuilder,
  AttachmentBuilder,
  ButtonBuilder,
  ButtonStyle,
  Client,
  EmbedBuilder,
  Events,
  GatewayIntentBits,
  MessageFlags,
  REST,
  Routes,
  SlashCommandBuilder,
  StringSelectMenuBuilder
} = require("discord.js");
const {
  createBattle,
  EVADE_AP_COST,
  getAvailableMoves,
  moveById,
  performAction,
  riders
} = require("./game");
const { renderBattleImage } = require("./battle-image");

const OWNER_PAGE_SIZE = 25;
const requiredEnv = ["DISCORD_TOKEN", "DISCORD_CLIENT_ID"];
for (const name of requiredEnv) {
  if (!process.env[name]) {
    throw new Error(`Environment variable ${name} is missing from .env.`);
  }
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const battles = new Map();
const battleCommand = new SlashCommandBuilder()
  .setName("battle")
  .setDescription("Start a duel as Kamen Rider Decade.");

function shortText(value, maxLength = 100) {
  const text = String(value).replace(/\s+/g, " ").trim();
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

function buildBattleEmbed(battle) {
  const turnText = battle.over
    ? "Battle Over"
    : `Turn ${battle.turnNumber} · Player Turn`;
  const menuPrompt = battle.menuMode
    ? `Menu: ${battle.menuMode.replace("-", " ")}`
    : "Kamen Ride keeps your turn active. Use Ride Booker to choose a form or card.";
  const activeDefenses = [
    ...battle.player.shieldLayers.map((layer) => `${layer.name} ${layer.hp} HP`),
    ...battle.player.typeBlocks.map((block) => `${block.name} (${block.turns} turn)`),
    battle.player.invisibleTurns > 0 ? `Invisible (${battle.player.invisibleTurns} turn)` : undefined,
    battle.player.damageReductionPct > 0
      ? `${Math.round(battle.player.damageReductionPct * 100)}% Damage Reduction`
      : undefined
  ].filter(Boolean);
  const defenseText = activeDefenses.length > 0
    ? `Defense: **${activeDefenses.join(" · ")}**`
    : "Defense: **None**";
  const assistText = battle.player.summons.length > 0
    ? `Assist Slots: **${battle.player.summons.map(
      (summon) => `${summon.name} (${summon.turns} enemy phase${summon.turns === 1 ? "" : "s"})`
    ).join(", ")}**`
    : "Assist Slots: **Empty**";

  return new EmbedBuilder()
    .setColor(battle.over ? 0x7bd88f : 0xec368e)
    .setTitle("Turn-Based RPG")
    .setDescription([
      `**${turnText}**`,
      `Active Form: **${battle.player.name}**`,
      `Affinity: **${battle.player.element}** · Tags: **${battle.player.tags.join(", ")}**`,
      `Opponent: **${battle.enemy.name}** · **${battle.enemy.element}** · Tags: **${battle.enemy.tags.join(", ")}**`,
      `Action Points: **${battle.player.ap}/${battle.player.apMax} AP** · Driver Charged: **${battle.player.driverCharged ? "Yes" : "No"}** · Violent Emotion: **${battle.player.violentEmotion ? "On" : "Off"}**`,
      `Ride Booker: **${battle.player.weaponMode?.name || "Unarmed"}**${battle.player.weaponMode ? ` · Basic Attack +${Math.round(battle.player.weaponMode.damageBonus * 100)}% (${battle.player.weaponMode.damageType})` : ""}`,
      `Evade: **${battle.player.evadePrepared ? "Prepared (50%)" : "Not prepared"}**`,
      defenseText,
      assistText,
      menuPrompt
    ].join("\n"))
    .addFields({
      name: "Battle Log",
      value: battle.logs.slice(-5).join("\n").slice(0, 1000) || "No actions yet."
    })
    .setImage("attachment://battle.png")
    .setFooter({ text: `Battle started by ${battle.ownerTag || "Player"}` });
}

function buildBattleComponents(battle) {
  if (battle.over) return [];
  if (battle.menuMode === "booker") {
    return buildBookerMenu(battle);
  }
  if (battle.menuMode && battle.menuMode.endsWith("-owners")) {
    return buildOwnerMenu(battle);
  }
  if (battle.menuMode && battle.menuMode.endsWith("-moves")) {
    return buildMoveMenu(battle);
  }

  return [
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("rpg:basic")
        .setLabel("Basic Attack")
        .setStyle(ButtonStyle.Primary)
        .setDisabled(battle.player.basicAttackUsedThisTurn),
      new ButtonBuilder()
        .setCustomId("rpg:booker")
        .setLabel("Ride Booker")
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId("rpg:evade")
        .setLabel(`Evade (${EVADE_AP_COST} AP)`)
        .setStyle(ButtonStyle.Primary)
        .setDisabled(
          battle.player.evadeUsedThisTurn || battle.player.ap < EVADE_AP_COST
        ),
      new ButtonBuilder()
        .setCustomId("rpg:end-turn")
        .setLabel("End Turn")
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId("rpg:flee")
        .setLabel("Flee")
        .setStyle(ButtonStyle.Danger),
    )
  ];
}

function buildBookerMenu(battle) {
  const finalAvailable = battle.player.driverCharged
    && getAvailableMoves(battle, "final").length > 0;
  return [
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("rpg:booker:form")
        .setLabel("Kamen Ride")
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(battle.player.formChangeUsedThisTurn),
      new ButtonBuilder()
        .setCustomId("rpg:booker:attack")
        .setLabel("Attack Ride")
        .setStyle(ButtonStyle.Primary)
        .setDisabled(getAvailableMoves(battle, "attack").length === 0),
      new ButtonBuilder()
        .setCustomId("rpg:booker:final")
        .setLabel("Final Attack Ride")
        .setStyle(ButtonStyle.Danger)
        .setDisabled(!finalAvailable),
      new ButtonBuilder()
        .setCustomId("rpg:booker:violent")
        .setLabel(`Violent Emotion: ${battle.player.violentEmotion ? "ON" : "OFF"}`)
        .setStyle(battle.player.violentEmotion ? ButtonStyle.Danger : ButtonStyle.Secondary)
        .setDisabled(battle.player.formId !== "kamen-rider-decade"),
      new ButtonBuilder()
        .setCustomId("rpg:menu-cancel")
        .setLabel("Back to Battle")
        .setStyle(ButtonStyle.Secondary)
    ),
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("rpg:end-turn")
        .setLabel("End Turn")
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId("rpg:flee")
        .setLabel("Flee")
        .setStyle(ButtonStyle.Danger)
    )
  ];
}

function buildOwnerMenu(battle) {
  const type = battle.menuMode.replace("-owners", "");
  const availableMoves = type === "form" ? [] : getAvailableMoves(battle, type);
  const owners = type === "form"
    ? riders
    : riders.filter((rider) => availableMoves.some((move) => move.ownerId === rider.id));
  const pageCount = Math.ceil(owners.length / OWNER_PAGE_SIZE);
  const page = Math.min(battle.menuOwnerPage, pageCount - 1);
  const pageOwners = owners.slice(page * OWNER_PAGE_SIZE, (page + 1) * OWNER_PAGE_SIZE);
  const select = new StringSelectMenuBuilder()
    .setCustomId(`rpg:owners:${battle.messageId}:${type}`)
    .setPlaceholder(type === "form" ? "Choose a Rider form" : "Choose a Ride owner")
    .addOptions(pageOwners.map((rider) => {
      const moves = availableMoves.filter((move) => move.ownerId === rider.id);
      return {
        label: shortText(rider.name, 100),
        value: rider.id,
        description: type === "form"
          ? `Kamen Ride · HP ${rider.stats.maxHp} · ATK ${rider.stats.atk}`
          : `${moves.length} ${type === "attack" ? "Attack" : "Final Attack"} Ride${moves.length === 1 ? "" : "s"}`
      };
    }));
  const navigation = [];
  if (page > 0) {
    navigation.push(
      new ButtonBuilder()
        .setCustomId("rpg:owner-page:previous")
        .setLabel("Previous Riders")
        .setStyle(ButtonStyle.Secondary)
    );
  }
  if (page < pageCount - 1) {
    navigation.push(
      new ButtonBuilder()
        .setCustomId("rpg:owner-page:next")
        .setLabel("More Riders")
        .setStyle(ButtonStyle.Secondary)
    );
  }
  navigation.push(
    new ButtonBuilder()
      .setCustomId("rpg:booker-home")
      .setLabel("Ride Booker")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("rpg:menu-cancel")
      .setLabel("Back to Battle")
      .setStyle(ButtonStyle.Secondary)
  );
  return [
    new ActionRowBuilder().addComponents(select),
    new ActionRowBuilder().addComponents(navigation),
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("rpg:end-turn")
        .setLabel("End Turn")
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId("rpg:flee")
        .setLabel("Flee")
        .setStyle(ButtonStyle.Danger)
    )
  ];
}

function buildMoveMenu(battle) {
  const type = battle.menuMode.replace("-moves", "");
  const moves = getAvailableMoves(battle, type)
    .filter((move) => move.ownerId === battle.menuOwnerId);
  const select = new StringSelectMenuBuilder()
    .setCustomId(`rpg:moves:${battle.messageId}:${type}`)
    .setPlaceholder(`Choose a ${type === "attack" ? "Attack" : "Final Attack"} Ride`)
    .addOptions(moves.map((move) => ({
      label: shortText(move.name, 100),
      value: move.id,
      description: shortText(
        `${move.apCost} AP · ${move.damageText}${move.effect ? ` · ${move.effect}` : ""}`
      )
    })));
  return [
    new ActionRowBuilder().addComponents(select),
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("rpg:owner-back")
        .setLabel("Back to Riders")
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId("rpg:booker-home")
        .setLabel("Ride Booker")
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId("rpg:menu-cancel")
        .setLabel("Back to Battle")
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId("rpg:end-turn")
        .setLabel("End Turn")
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId("rpg:flee")
        .setLabel("Flee")
        .setStyle(ButtonStyle.Danger)
    )
  ];
}

async function buildBattlePayload(battle) {
  return {
    embeds: [buildBattleEmbed(battle)],
    components: buildBattleComponents(battle),
    files: [new AttachmentBuilder(await renderBattleImage(battle), { name: "battle.png" })]
  };
}

function getBattleForInteraction(interaction) {
  const battle = battles.get(interaction.channelId);
  if (!battle) return null;
  if (battle.ownerId !== interaction.user.id) return false;
  return battle;
}

async function replyEphemeral(interaction, content) {
  const response = {
    content,
    flags: MessageFlags.Ephemeral
  };
  if (interaction.deferred || interaction.replied) {
    await interaction.followUp(response);
  } else {
    await interaction.reply(response);
  }
}

function isUnknownInteraction(error) {
  return error && error.code === 10062;
}

async function editBattleMessage(interaction, battle) {
  await interaction.message.edit(await buildBattlePayload(battle));
}

async function startBattle(interaction) {
  const battle = createBattle(interaction.user.id);
  battle.ownerTag = interaction.user.username;
  await interaction.reply(await buildBattlePayload(battle));
  const message = await interaction.fetchReply();
  battle.messageId = message.id;
  battles.set(interaction.channelId, battle);
}

function clearMenu(battle) {
  battle.menuMode = undefined;
  battle.menuOwnerId = undefined;
  battle.menuOwnerPage = 0;
}

async function handleButton(interaction) {
  const battle = getBattleForInteraction(interaction);
  if (battle === null) {
    await replyEphemeral(interaction, "This battle is no longer active. Run `/battle` to start a new one.");
    return;
  }
  if (battle === false) {
    await replyEphemeral(interaction, "Only the player who started this battle can control it.");
    return;
  }
  if (interaction.message.id !== battle.messageId) {
    await replyEphemeral(interaction, "This control belongs to an old battle. Run `/battle` to use the latest one.");
    return;
  }
  if (battle.busy) {
    try {
      await interaction.deferUpdate();
    } catch (error) {
      if (isUnknownInteraction(error)) {
        console.warn("Ignored an expired battle button interaction.");
        return;
      }
      throw error;
    }
    return;
  }
  if (battle.over) {
    await replyEphemeral(interaction, "This battle is over. Run `/battle` to start a new one.");
    return;
  }

  const id = interaction.customId;
  if (id === "rpg:booker") {
    battle.busy = true;
    try {
      await interaction.deferUpdate();
      battle.menuMode = "booker";
      battle.menuOwnerPage = 0;
      battle.menuOwnerId = undefined;
      await editBattleMessage(interaction, battle);
    } finally {
      battle.busy = false;
    }
    return;
  }

  if (id.startsWith("rpg:booker:")) {
    const category = id.split(":")[2];
    if (category === "violent") {
      battle.busy = true;
      try {
        await interaction.deferUpdate();
        performAction(battle, { type: "violentEmotion" });
        await editBattleMessage(interaction, battle);
      } catch (error) {
        console.error("Failed to toggle Violent Emotion:", error);
        if (interaction.deferred || interaction.replied) {
          await interaction.followUp({
            content: error.message,
            flags: MessageFlags.Ephemeral
          });
        } else {
          await replyEphemeral(interaction, error.message);
        }
      } finally {
        battle.busy = false;
      }
      return;
    }

    if (category === "final" && !battle.player.driverCharged) {
      await replyEphemeral(interaction, "Driver Charged is empty. Use an Attack Ride before a Final Attack Ride.");
      return;
    }
    if (category === "final" && getAvailableMoves(battle, "final").length === 0) {
      await replyEphemeral(interaction, "Use Kamen Ride to a Rider form that has a Final Attack Ride.");
      return;
    }
    if (!["form", "attack", "final"].includes(category)) {
      await interaction.deferUpdate();
      return;
    }

    battle.busy = true;
    try {
      await interaction.deferUpdate();
      battle.menuMode = `${category}-owners`;
      battle.menuOwnerPage = 0;
      battle.menuOwnerId = undefined;
      await editBattleMessage(interaction, battle);
    } finally {
      battle.busy = false;
    }
    return;
  }

  if (id === "rpg:booker-home") {
    battle.busy = true;
    try {
      await interaction.deferUpdate();
      battle.menuMode = "booker";
      battle.menuOwnerId = undefined;
      battle.menuOwnerPage = 0;
      await editBattleMessage(interaction, battle);
    } finally {
      battle.busy = false;
    }
    return;
  }

  if (id === "rpg:owner-page:next" || id === "rpg:owner-page:previous") {
    battle.busy = true;
    try {
      await interaction.deferUpdate();
      battle.menuOwnerPage += id.endsWith("next") ? 1 : -1;
      await editBattleMessage(interaction, battle);
    } finally {
      battle.busy = false;
    }
    return;
  }

  if (id === "rpg:owner-back") {
    battle.busy = true;
    try {
      await interaction.deferUpdate();
      battle.menuMode = battle.menuMode.replace("-moves", "-owners");
      battle.menuOwnerId = undefined;
      await editBattleMessage(interaction, battle);
    } finally {
      battle.busy = false;
    }
    return;
  }

  if (id === "rpg:menu-cancel") {
    battle.busy = true;
    try {
      await interaction.deferUpdate();
      clearMenu(battle);
      await editBattleMessage(interaction, battle);
    } finally {
      battle.busy = false;
    }
    return;
  }

  if (
    id !== "rpg:basic"
    && id !== "rpg:evade"
    && id !== "rpg:end-turn"
    && id !== "rpg:flee"
  ) return;
  battle.busy = true;
  try {
    await interaction.deferUpdate();
    const action = id === "rpg:basic"
      ? { type: "basicAttack" }
      : id === "rpg:evade"
        ? { type: "evade" }
        : id === "rpg:end-turn"
        ? { type: "endTurn" }
        : { type: "flee" };
    performAction(battle, action);
    clearMenu(battle);
    await editBattleMessage(interaction, battle);
  } catch (error) {
    console.error("Failed to process battle action:", error);
    await interaction.followUp({
      content: error.message,
      flags: MessageFlags.Ephemeral
    });
  } finally {
    battle.busy = false;
  }
}

async function handleSelectMenu(interaction) {
  const battle = getBattleForInteraction(interaction);
  if (battle === null || battle === false) {
    await replyEphemeral(
      interaction,
      battle === null
        ? "This battle is no longer active. Run `/battle` to start a new one."
        : "Only the player who started this battle can control it."
    );
    return;
  }

  const parts = interaction.customId.split(":");
  if (interaction.message.id !== battle.messageId || parts[2] !== battle.messageId) {
    await replyEphemeral(interaction, "This menu belongs to an old battle. Run `/battle` to use the latest one.");
    return;
  }
  if (battle.busy || battle.over || battle.turn !== "player") {
    try {
      await interaction.deferUpdate();
    } catch (error) {
      if (isUnknownInteraction(error)) {
        console.warn("Ignored an expired battle menu interaction.");
        return;
      }
      throw error;
    }
    return;
  }

  const route = parts[1];
  const type = parts[3];
  const expectedMode = route === "owners"
    ? `${type}-owners`
    : route === "moves"
      ? `${type}-moves`
      : undefined;
  const validType = type === "attack" || type === "final" || (route === "owners" && type === "form");
  if (!expectedMode || !validType || battle.menuMode !== expectedMode) {
    await interaction.deferUpdate();
    return;
  }

  battle.busy = true;
  try {
    if (route === "owners") {
      const ownerId = interaction.values[0];
      if (type === "form") {
        await interaction.deferUpdate();
        performAction(battle, { type: "transform", ownerId });
        clearMenu(battle);
      } else {
        if (!getAvailableMoves(battle, type).some((move) => move.ownerId === ownerId)) {
          await replyEphemeral(interaction, "That Rider has no moves in this menu.");
          return;
        }
        battle.menuOwnerId = ownerId;
        battle.menuMode = `${type}-moves`;
        await interaction.deferUpdate();
      }
    } else if (route === "moves") {
      const moveId = interaction.values[0];
      const move = moveById[moveId];
      if (!move || move.type !== type || move.ownerId !== battle.menuOwnerId) {
        await replyEphemeral(interaction, "That Ride selection is invalid. Reopen the menu and try again.");
        return;
      }
      const readyTurn = battle.player.cooldownReadyTurn[move.id] || 0;
      if (readyTurn > battle.turnNumber) {
        await replyEphemeral(
          interaction,
          `${move.name} is on cooldown until turn ${readyTurn}.`
        );
        return;
      }
      await interaction.deferUpdate();
      performAction(battle, { type: "ride", moveId });
      clearMenu(battle);
    } else {
      await interaction.deferUpdate();
      return;
    }
    await editBattleMessage(interaction, battle);
  } catch (error) {
    console.error("Failed to process selected Ride:", error);
    if (interaction.deferred || interaction.replied) {
      await interaction.followUp({
        content: error.message,
        flags: MessageFlags.Ephemeral
      });
    } else {
      await replyEphemeral(interaction, error.message);
    }
  } finally {
    battle.busy = false;
  }
}

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (interaction.isChatInputCommand() && interaction.commandName === "battle") {
      await startBattle(interaction);
    } else if (interaction.isButton()) {
      await handleButton(interaction);
    } else if (interaction.isStringSelectMenu()) {
      await handleSelectMenu(interaction);
    }
  } catch (error) {
    if (isUnknownInteraction(error)) {
      console.warn("A battle interaction expired before it could be acknowledged.");
      return;
    }
    console.error("Failed to process Discord interaction:", error);
    await replyEphemeral(
      interaction,
      "An error occurred while processing that action. Check the bot logs."
    ).catch((replyError) => {
      if (isUnknownInteraction(replyError)) {
        console.warn("The battle interaction expired before its error could be sent.");
      } else {
        console.error("Failed to send interaction error message:", replyError);
      }
    });
  }
});

client.once(Events.ClientReady, async (readyClient) => {
  const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);
  const route = process.env.DISCORD_GUILD_ID
    ? Routes.applicationGuildCommands(process.env.DISCORD_CLIENT_ID, process.env.DISCORD_GUILD_ID)
    : Routes.applicationCommands(process.env.DISCORD_CLIENT_ID);

  try {
    await rest.put(route, { body: [battleCommand.toJSON()] });
    console.log(`Bot is online as ${readyClient.user.tag}. The /battle command is registered.`);
  } catch (error) {
    console.error("Failed to register the /battle command:", error);
    process.exitCode = 1;
    await client.destroy();
  }
});

client.login(process.env.DISCORD_TOKEN).catch((error) => {
  console.error("Failed to log in to Discord. Check DISCORD_TOKEN in .env.", error);
  process.exitCode = 1;
});
