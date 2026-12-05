const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const { getBattleStatus } = require("./game");

const assetsPath = path.join(__dirname, "..", "assets");
const decadeImage = fs.readFileSync(path.join(assetsPath, "hero.jpg")).toString("base64");
const bladeImage = fs.readFileSync(path.join(assetsPath, "enemy.jpg")).toString("base64");

const WIDTH = 1400;
const HEIGHT = 960;
const PANEL_WIDTH = 640;
const PANEL_HEIGHT = 770;
const PANEL_Y = 24;
const LEFT_X = 32;
const RIGHT_X = 728;

function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&apos;"
  })[character]);
}

function wrapText(value, maxLength = 47) {
  const words = String(value).split(/\s+/);
  const lines = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > maxLength && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

function renderCharacterPanel({ x, name, image, player, hp, maxHp, atk, def, speed, status }) {
  const barX = x + 28;
  const barWidth = PANEL_WIDTH - 56;
  const filledWidth = Math.round(barWidth * Math.max(0, Math.min(hp / maxHp, 1)));
  const imageX = x + 24;
  const imageY = PANEL_Y + 84;
  const imageWidth = PANEL_WIDTH - 48;
  const imageHeight = 450;
  const accent = player ? "#ec368e" : "#ffd866";
  const statusLines = wrapText(status);

  return `
    <rect x="${x}" y="${PANEL_Y}" width="${PANEL_WIDTH}" height="${PANEL_HEIGHT}" rx="22"
      fill="#192231" stroke="${accent}" stroke-width="4"/>
    <text x="${x + 28}" y="${PANEL_Y + 52}" class="name">${escapeXml(name)}</text>
    <rect x="${imageX}" y="${imageY}" width="${imageWidth}" height="${imageHeight}" rx="14" fill="#0b1017"/>
    <image href="data:image/jpeg;base64,${image}" x="${imageX}" y="${imageY}"
      width="${imageWidth}" height="${imageHeight}" preserveAspectRatio="xMidYMid meet"/>
    <text x="${barX}" y="${PANEL_Y + 574}" class="label">HP</text>
    <text x="${barX + barWidth}" y="${PANEL_Y + 574}" class="value" text-anchor="end">${hp}/${maxHp}</text>
    <rect x="${barX}" y="${PANEL_Y + 588}" width="${barWidth}" height="22" rx="11" fill="#313b4b"/>
    <rect x="${barX}" y="${PANEL_Y + 588}" width="${filledWidth}" height="22" rx="11" fill="#45d56c"/>
    <text x="${barX}" y="${PANEL_Y + 650}" class="value">ATK ${atk}  |  DEF ${def}  |  SPD ${speed}</text>
    <text x="${barX}" y="${PANEL_Y + 694}" class="label">STATUS</text>
    ${statusLines.map((line, index) => `<text x="${barX + 96}" y="${PANEL_Y + 694 + index * 24}" class="status">${escapeXml(line)}</text>`).join("")}
  `;
}

async function renderBattleImage(battle) {
  const status = getBattleStatus(battle);
  const apWidth = 1050;
  const apFill = Math.round(
    apWidth * Math.max(0, Math.min(battle.player.ap / battle.player.apMax, 1))
  );
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
      <defs>
        <linearGradient id="gold" x1="0" x2="1">
          <stop offset="0%" stop-color="#f0ad25"/>
          <stop offset="100%" stop-color="#ffe08a"/>
        </linearGradient>
        <style>
          .name { fill: #f4f6fb; font: 700 28px Arial, sans-serif; }
          .label { fill: #c4cede; font: 700 22px Arial, sans-serif; letter-spacing: 1px; }
          .value { fill: #f4f6fb; font: 600 23px Arial, sans-serif; }
          .status { fill: #c4cede; font: 18px Arial, sans-serif; }
          .ap { fill: #ffe08a; font: 700 25px Arial, sans-serif; }
        </style>
      </defs>
      <rect width="${WIDTH}" height="${HEIGHT}" fill="#101722"/>
      ${renderCharacterPanel({
        x: LEFT_X,
        name: battle.player.name,
        image: decadeImage,
        player: true,
        hp: battle.player.hp,
        maxHp: battle.player.maxHp,
        atk: battle.player.atk,
        def: battle.player.def,
        speed: battle.player.speed,
        status: status.player
      })}
      ${renderCharacterPanel({
        x: RIGHT_X,
        name: battle.enemy.name,
        image: bladeImage,
        player: false,
        hp: battle.enemy.hp,
        maxHp: battle.enemy.maxHp,
        atk: battle.enemy.atk,
        def: Math.round(battle.enemy.def),
        speed: battle.enemy.speed,
        status: status.enemy
      })}
      <circle cx="700" cy="390" r="24" fill="#101722" stroke="#66d9ef" stroke-width="4"/>
      <text x="700" y="397" text-anchor="middle" class="label">VS</text>
      <text x="42" y="866" class="ap">ACTION POINTS</text>
      <rect x="260" y="839" width="${apWidth}" height="34" rx="17" fill="#313b4b"/>
      <rect x="260" y="839" width="${apFill}" height="34" rx="17" fill="url(#gold)"/>
      <text x="1345" y="866" text-anchor="end" class="ap">${battle.player.ap}/${battle.player.apMax}</text>
    </svg>
  `;

  return sharp(Buffer.from(svg)).jpeg({ quality: 90 }).toBuffer();
}

module.exports = { renderBattleImage };
