// Ember Court — a one-page card duel against The Lantern Keeper.
// Rules, rendering, input, the Keeper's AI and deterministic screenshot
// scenes (?shot=title|battle|victory|defeat) all live here; the card
// pool is in cards.js and the synthesized sound in audio.js.

import { CARDS, SUITS, SUIT_ICON, buildDeck } from "./cards.js";
import { sfx, setMuted, isMuted } from "./audio.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const SHOT = params.get("shot");

// Seeded RNG (mulberry32) so ?seed=N replays the same shuffle.
function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const AVATAR = {
  hero: '<svg viewBox="0 0 48 48"><path d="M24 4l14 5v12c0 10-6 18-14 23C16 39 10 31 10 21V9z" fill="#2b93c4" stroke="#ffd76a" stroke-width="2.4"/><path d="M24 11v24M15 18h18" stroke="#ffe9b0" stroke-width="3.4" stroke-linecap="round"/></svg>',
  foe: '<svg viewBox="0 0 48 48"><path d="M14 44c0-12 3-20 10-20s10 8 10 20z" fill="#5b2f96"/><circle cx="24" cy="17" r="8" fill="#e8c39a"/><path d="M15 15a9 9 0 0 1 18 0l-3-1a7 7 0 0 0-12 0z" fill="#3d1e66"/><rect x="35" y="24" width="8" height="11" rx="2" fill="#ffb03a" stroke="#7a4d08" stroke-width="1.6"/><path d="M39 24v-4" stroke="#ffd76a" stroke-width="2"/></svg>',
};

let S = null; // game state

function newSide(name, role, deck) {
  return { name, role, life: 30, shield: 0, energy: 0, maxEnergy: 3, dim: 0,
           deck, hand: [], discard: [], fatigue: 0 };
}

function newGame(seed) {
  const rng = makeRng(seed);
  S = {
    rng, round: 1, turn: "hero", over: false, busy: false,
    hero: newSide("You", "Challenger of the court", buildDeck(rng)),
    foe: newSide("The Lantern Keeper", "Keeper of the last light", buildDeck(rng)),
    chainSuit: null, chainCount: 0, lastPlayed: null, discardUsed: false,
    discardMode: false, log: [], stats: { played: 0, damage: 0, healed: 0 },
  };
  drawCards(S.hero, 5, true);
  drawCards(S.foe, 5, true);
  beginTurn("hero", true);
  log("The court is seated. Your move, challenger.", "sys");
}

function maxEnergyFor(round) { return Math.min(6, 2 + round); }

function beginTurn(who, first = false) {
  const side = S[who];
  S.turn = who;
  S.chainSuit = null; S.chainCount = 0;
  side.shield = 0; // shield guards you through the foe's turn, then fades
  side.maxEnergy = maxEnergyFor(S.round);
  side.energy = Math.max(0, side.maxEnergy - side.dim);
  if (side.dim > 0) log(`${side.name} is dimmed: −${side.dim} energy this turn.`, "sys");
  side.dim = 0;
  if (!first && S.round > 1) drawCards(side, 1);
  if (who === "hero") { S.discardUsed = false; S.discardMode = false; }
}

function log(text, kind = "") {
  S.log.push({ text, kind });
  if (S.log.length > 30) S.log.shift();
}

function drawCards(side, n, silent = false) {
  for (let i = 0; i < n; i++) {
    if (S.over) return;
    if (side.deck.length === 0) {
      side.fatigue += 1;
      side.life -= side.fatigue;
      log(`${side.name}'s deck is empty — fatigue ${side.fatigue}!`, "bad");
      floatNum(side === S.hero ? "hero" : "foe", `−${side.fatigue}`, "#ff8a96");
      checkEnd();
      continue;
    }
    const card = side.deck.pop();
    if (side.hand.length >= 7) {
      side.discard.push(card);
      if (!silent) log(`${side.name}'s hand is full — ${card.name} burns away.`, "bad");
    } else {
      side.hand.push(card);
      if (!silent && side === S.hero) sfx.draw();
    }
  }
}

function dealDamage(target, amount, sourceName) {
  const absorbed = Math.min(target.shield, amount);
  target.shield -= absorbed;
  const through = amount - absorbed;
  target.life -= through;
  const who = target === S.hero ? "hero" : "foe";
  floatNum(who, absorbed && !through ? `🛡 −${absorbed}` : `−${through}`, through ? "#ff6b7a" : "#9fd8ff");
  $(who + "Plate").classList.remove("shake"); void $(who + "Plate").offsetWidth;
  $(who + "Plate").classList.add("shake");
  if (through > 0) sfx.hit(); else sfx.shield();
  return through;
}

// Play one card for a side. Returns false if it cannot be played.
function playCard(who, index) {
  const side = S[who], foe = S[who === "hero" ? "foe" : "hero"];
  const card = side.hand[index];
  if (!card || S.over || card.cost > side.energy) return false;
  side.hand.splice(index, 1);
  side.energy -= card.cost;
  side.discard.push(card);
  S.lastPlayed = { card, who };

  // Court Favor: chaining the same suit as your previous card adds +2.
  const chained = S.chainSuit === card.suit && S.chainCount >= 1;
  S.chainSuit = card.suit;
  S.chainCount = chained ? S.chainCount + 1 : 1;
  const bonus = chained ? 2 : 0;
  const fx = { ...card.fx };
  if (bonus) {
    if (fx.dmg) fx.dmg += bonus;
    else if (fx.drain) fx.drain += bonus;
    else if (fx.heal) fx.heal += bonus;
    else if (fx.shield) fx.shield += bonus;
  }

  const parts = [];
  if (fx.shield) { side.shield += fx.shield; parts.push(`+${fx.shield} shield`); floatNum(who, `🛡 +${fx.shield}`, "#9fd8ff"); sfx.shield(); }
  if (fx.heal) {
    const healed = Math.min(30 - side.life, fx.heal);
    side.life += healed; parts.push(`heals ${healed}`); floatNum(who, `+${healed}`, "#8fe388"); sfx.heal();
    if (who === "hero") S.stats.healed += healed;
  }
  if (fx.drain) {
    const through = dealDamage(foe, fx.drain, side.name);
    const healed = Math.min(30 - side.life, fx.drain);
    side.life += healed; parts.push(`drains ${fx.drain}`);
    floatNum(who, `+${healed}`, "#8fe388");
    if (who === "hero") { S.stats.damage += through; S.stats.healed += healed; }
  }
  if (fx.dmg) {
    const through = dealDamage(foe, fx.dmg, side.name);
    parts.push(`deals ${fx.dmg}`);
    if (who === "hero") S.stats.damage += through;
  }
  if (fx.stun) { foe.dim += fx.stun; parts.push(`dims foe −${fx.stun} energy`); }
  if (fx.draw) { drawCards(side, fx.draw); parts.push(`draws ${fx.draw}`); }
  if (who === "hero") S.stats.played += 1;
  sfx.play();
  log(`${who === "hero" ? "You play" : side.name + " plays"} ${card.name}${chained ? " (Court Favor +2!)" : ""} — ${parts.join(", ")}.`,
      who === "hero" ? "good" : "foe");
  checkEnd();
  render();
  return true;
}

function checkEnd() {
  if (S.over) return;
  if (S.foe.life <= 0 || S.hero.life <= 0) {
    S.over = true;
    S.foe.life = Math.max(0, S.foe.life);
    S.hero.life = Math.max(0, S.hero.life);
    const won = S.foe.life <= 0 && S.hero.life > 0;
    setTimeout(() => showEnd(won), SHOT ? 0 : 650);
    if (!SHOT) (won ? sfx.win : sfx.lose)();
  }
}

function score() {
  return Math.max(0, S.hero.life * 10 + Math.max(0, 24 - S.round) * 15 + S.stats.damage * 2);
}

function showEnd(won) {
  $("endTitle").textContent = won ? "VICTORY" : "DEFEAT";
  $("endTitle").className = won ? "win" : "lose";
  $("endKicker").textContent = won ? "The lantern bows to you" : "The lantern dims your seat";
  $("endText").innerHTML = won
    ? `The Lantern Keeper's light gutters out in round <b>${S.round}</b>. The warm seat by the fire is yours, challenger of the Ember Court.`
    : `Your light fades in round <b>${S.round}</b> and the Keeper keeps his seat — this time. Shuffle up and challenge him again.`;
  $("endStats").innerHTML = [
    [S.round, "Rounds"], [S.stats.played, "Cards played"],
    [S.stats.damage, "Damage dealt"], [won ? score() : S.stats.damage * 2, "Score"],
  ].map(([n, l]) => `<div class="stat"><div class="n">${n}</div><div class="l">${l}</div></div>`).join("");
  $("endOverlay").classList.add("show");
  render();
}

/* ---------------- The Lantern Keeper's brain ---------------- */

function aiCardScore(card) {
  const foe = S.foe, hero = S.hero, fx = card.fx;
  const chained = S.chainSuit === card.suit && S.chainCount >= 1;
  const hit = (fx.dmg || 0) + (fx.drain || 0) + (chained && (fx.dmg || fx.drain) ? 2 : 0);
  if (hit >= hero.life + hero.shield && hit > 0) return 1000; // lethal first
  let s = hit * 2.1 - card.cost * 0.35;
  if (fx.drain) s += 2.4;
  if (fx.heal) s += foe.life <= 12 ? fx.heal * 1.7 : foe.life <= 21 ? fx.heal * 0.9 : foe.life >= 29 ? -6 : fx.heal * 0.25;
  if (fx.shield) s += foe.shield === 0 ? fx.shield * 1.05 : fx.shield * 0.35;
  if (fx.draw) s += fx.draw * 2.3;
  if (fx.stun) s += fx.stun * 2.7;
  if (chained) s += 1.6;
  return s;
}

function aiTurn() {
  S.busy = true; render();
  const step = () => {
    if (S.over) { S.busy = false; render(); return; }
    let best = -1, bestScore = 0.6;
    S.foe.hand.forEach((card, i) => {
      if (card.cost > S.foe.energy) return;
      const s = aiCardScore(card);
      if (s > bestScore) { bestScore = s; best = i; }
    });
    if (best === -1) {
      log("The Lantern Keeper ends his turn.", "foe");
      S.round += 1;
      beginTurn("hero");
      S.busy = false;
      banner(`Round ${S.round} — your turn`);
      sfx.turn();
      render();
      return;
    }
    playCard("foe", best);
    setTimeout(step, SHOT ? 0 : 780);
  };
  setTimeout(step, SHOT ? 0 : 650);
}

function heroEndTurn() {
  if (S.over || S.busy || S.turn !== "hero") return;
  log("You end your turn.", "sys");
  beginTurn("foe");
  banner("The Lantern Keeper stirs…");
  render();
  aiTurn();
}

/* ---------------- Rendering ---------------- */

function cardEl(card, size, opts = {}) {
  const el = document.createElement("div");
  el.className = `card ${size} suit-${card.suit}` + (opts.extraClass ? " " + opts.extraClass : "");
  el.innerHTML =
    `<div class="cost"><b>${card.cost}</b></div>` +
    (opts.key ? `<div class="keyHint">${opts.key}</div>` : "") +
    `<div class="inner"><div class="cname">${card.name}</div>` +
    `<div class="art">${SUIT_ICON[card.suit]}</div>` +
    `<div class="value">${card.value}</div><div class="fx">${card.text}</div>` +
    `<div class="suitName">${SUITS[card.suit].label} · cost ${card.cost}</div></div>`;
  el.title = `${card.name} — ${card.text}`;
  return el;
}

function plateHTML(who) {
  const side = S[who];
  const pct = Math.max(0, Math.min(100, (side.life / 30) * 100));
  return `<div class="who"><div class="avatar">${AVATAR[who]}</div>
      <div><h2>${side.name}</h2><div class="role">${side.role}</div></div>
      <div class="turnFlag">${who === "hero" ? "YOUR TURN" : "HIS TURN"}</div></div>
    <div class="lifeWrap"><span class="heart">♥</span>
      <span class="lifeNum">${side.life}<small> / 30 life</small></span>
      <div class="bar ${who === "foe" ? "foe" : ""}"><i style="width:${pct}%"></i></div></div>
    <div class="badges">
      <span class="badge shield">🛡 Shield ${side.shield}</span>
      <span class="badge">◆ Energy ${side.energy}/${side.maxEnergy}</span>
      ${side.dim ? `<span class="badge dim">Dimmed −${side.dim}</span>` : ""}
      ${side.fatigue ? `<span class="badge dim">Fatigue ${side.fatigue}</span>` : ""}
    </div>`;
}

function deckPlateHTML(who) {
  const side = S[who];
  return `<div class="who"><div><h2 style="font-size:16px">${who === "hero" ? "Your deck" : "Keeper's deck"}</h2>
      <div class="role">Round ${S.round}${who === "hero" ? " · score " + score() : ""}</div></div></div>
    <div class="badges">
      <span class="badge deck">🂠 Deck ${side.deck.length}</span>
      <span class="badge deck">Discard ${side.discard.length}</span>
      <span class="badge deck">Hand ${side.hand.length}/7</span>
    </div>
    <div class="hint">${who === "hero"
      ? "Draw 1 each round; empty deck = fatigue."
      : "Face-up hand: plan around his costs."}</div>`;
}

function render() {
  if (!S) return;
  $("heroPlate").innerHTML = plateHTML("hero");
  $("foePlate").innerHTML = plateHTML("foe");
  $("heroPlate").classList.toggle("active", S.turn === "hero" && !S.over);
  $("foePlate").classList.toggle("active", S.turn === "foe" && !S.over);
  $("heroDeckPlate").innerHTML = deckPlateHTML("hero");
  $("foeDeckPlate").innerHTML = deckPlateHTML("foe");
  $("roundNum").textContent = S.round;

  const chain = $("chainBox");
  if (S.chainCount >= 1 && !S.over) {
    chain.innerHTML = `${SUITS[S.chainSuit].label} chain ×${S.chainCount}<br><span>another ${SUITS[S.chainSuit].label} card gains +2 Court Favor</span>`;
  } else chain.innerHTML = `<span>Chain one suit twice for +2 Court Favor</span>`;

  const lp = $("lastPlayed");
  lp.innerHTML = S.lastPlayed
    ? `<div class="lpLabel">${S.lastPlayed.who === "hero" ? "You played" : "Keeper played"}</div>`
    : `<div class="lpLabel">The table awaits</div>`;
  if (S.lastPlayed) lp.appendChild(cardEl(S.lastPlayed.card, "small"));

  // Opponent hand, face-up and readable.
  const foeHand = $("foeHand"); foeHand.innerHTML = "";
  if (!S.foe.hand.length) foeHand.innerHTML = '<div class="emptyHand">His hand is empty…</div>';
  S.foe.hand.forEach((card) => foeHand.appendChild(cardEl(card, "small")));
  $("foeHandNote").textContent = `${S.foe.hand.length} cards · energy ${S.foe.energy}/${S.foe.maxEnergy}`;

  // Player hand.
  const heroHand = $("heroHand"); heroHand.innerHTML = "";
  if (!S.hero.hand.length) heroHand.innerHTML = '<div class="emptyHand">No cards — end your turn to draw.</div>';
  S.hero.hand.forEach((card, i) => {
    const affordable = card.cost <= S.hero.energy;
    const canPlay = S.turn === "hero" && !S.busy && !S.over && (affordable || S.discardMode);
    const el = cardEl(card, "big", {
      key: i + 1,
      extraClass: (canPlay ? "playable" : "") + (!affordable && !S.discardMode ? " unaffordable" : "") +
        (S.chainCount >= 1 && S.chainSuit === card.suit && S.turn === "hero" ? " chainGlow" : ""),
    });
    el.tabIndex = canPlay ? 0 : -1;
    el.addEventListener("click", () => heroCardClick(i));
    el.addEventListener("keydown", (e) => { if (e.key === "Enter") heroCardClick(i); });
    heroHand.appendChild(el);
  });
  $("heroHandNote").textContent = S.discardMode
    ? "Discard mode: click a card to trade it"
    : `${S.hero.hand.length} cards · energy ${S.hero.energy}/${S.hero.maxEnergy}`;

  // Energy crystals.
  $("energyRow").innerHTML =
    Array.from({ length: S.hero.maxEnergy }, (_, i) =>
      `<div class="crystal${i < S.hero.energy ? "" : " spent"}"></div>`).join("") +
    `<span id="energyText">${S.hero.energy} / ${S.hero.maxEnergy}</span>`;

  $("log").innerHTML = S.log.slice(-7)
    .map((e) => `<div class="${e.kind}">${e.text}</div>`).join("");

  const myTurn = S.turn === "hero" && !S.busy && !S.over;
  $("endTurnBtn").disabled = !myTurn;
  const dBtn = $("discardBtn");
  dBtn.disabled = !myTurn || (S.discardUsed && !S.discardMode) || S.hero.hand.length === 0;
  dBtn.classList.toggle("armed", S.discardMode);
  dBtn.textContent = S.discardMode ? "✕ Cancel discard" : S.discardUsed ? "Discard → Draw (used)" : "Discard → Draw (once)";
  $("muteBtn").textContent = isMuted() ? "♪ Sound off (M)" : "♪ Sound on (M)";
}

function floatNum(who, text, color) {
  if (SHOT) return;
  const el = document.createElement("div");
  el.className = "floatNum"; el.textContent = text; el.style.color = color;
  el.style.left = who === "hero" ? "96px" : "96px";
  el.style.top = who === "hero" ? "560px" : "52px";
  $("fx").appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

let bannerTimer = null;
function banner(text) {
  if (SHOT) return;
  const b = $("banner");
  b.textContent = text; b.classList.add("show");
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => b.classList.remove("show"), 1500);
}

/* ---------------- Input ---------------- */

function heroCardClick(i) {
  if (!S || S.turn !== "hero" || S.busy || S.over) return;
  if (S.discardMode) {
    const [gone] = S.hero.hand.splice(i, 1);
    S.hero.discard.push(gone);
    S.discardMode = false; S.discardUsed = true;
    log(`You discard ${gone.name} and draw a fresh card.`, "sys");
    drawCards(S.hero, 1);
    render();
    return;
  }
  if (!playCard("hero", i)) {
    const card = S.hero.hand[i];
    if (card) log(`Not enough energy for ${card.name} (cost ${card.cost}, you have ${S.hero.energy}).`, "bad");
    render();
  }
}

function startMatch() {
  $("titleOverlay").classList.remove("show");
  $("endOverlay").classList.remove("show");
  const seedParam = params.get("seed");
  newGame(seedParam ? Number(seedParam) : (Date.now() % 2147483647));
  banner("Round 1 — your turn");
  render();
}

$("startBtn").addEventListener("click", () => { sfx.turn(); startMatch(); });
$("againBtn").addEventListener("click", startMatch);
$("restartBtn").addEventListener("click", startMatch);
$("endTurnBtn").addEventListener("click", heroEndTurn);
$("discardBtn").addEventListener("click", () => {
  if (S && !S.discardUsed) { S.discardMode = !S.discardMode; render(); }
});
$("muteBtn").addEventListener("click", () => { setMuted(!isMuted()); render(); });

window.addEventListener("keydown", (e) => {
  if (e.key >= "1" && e.key <= "7") heroCardClick(Number(e.key) - 1);
  else if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    if ($("titleOverlay").classList.contains("show") || $("endOverlay").classList.contains("show")) startMatch();
    else heroEndTurn();
  }
  else if (e.key === "r" || e.key === "R") startMatch();
  else if (e.key === "m" || e.key === "M") { setMuted(!isMuted()); render(); }
  else if (e.key === "d" || e.key === "D") { if (S && !S.discardUsed) { S.discardMode = !S.discardMode; render(); } }
});

// Scale the fixed 1280×800 stage to any window.
function fit() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  $("stage").style.transform = `scale(${scale})`;
}
window.addEventListener("resize", fit);
fit();

/* ---------------- Deterministic screenshot scenes ---------------- */

function shotState(kind) {
  newGame(7);
  const setHand = (side, ids) => { side.hand = ids.map((id) => CARDS[id]); };
  // A lively mid-duel table shared by every scene.
  S.round = 4; S.turn = "hero";
  S.hero.life = 22; S.hero.shield = 5; S.hero.maxEnergy = 6; S.hero.energy = 4;
  S.foe.life = 18; S.foe.shield = 3; S.foe.maxEnergy = 6; S.foe.energy = 2;
  setHand(S.hero, ["flameArc", "waveWall", "sapSiphon", "starBolt", "cinderJab"]);
  setHand(S.foe, ["pyreDecree", "tideMend", "thornFlick", "astralInsight", "brambleWard"]);
  S.hero.deck = S.hero.deck.slice(0, 13); S.hero.discard = S.hero.discard.concat(S.hero.deck.slice(0, 6));
  S.foe.deck = S.foe.deck.slice(0, 14); S.foe.discard = S.foe.discard.concat(S.foe.deck.slice(0, 5));
  S.chainSuit = "ember"; S.chainCount = 1;
  S.lastPlayed = { card: CARDS.kindledGuard, who: "hero" };
  S.stats = { played: 11, damage: 17, healed: 6 };
  S.log = [
    { text: "Round 4 — the court leans in.", kind: "sys" },
    { text: "The Lantern Keeper plays Star Bolt — deals 4, dims foe −1 energy.", kind: "foe" },
    { text: "You play Kindled Guard — +5 shield, deals 2.", kind: "good" },
    { text: "Ember chain live: another Ember card gains +2 Court Favor.", kind: "sys" },
  ];
  if (kind === "victory") {
    S.round = 7; S.foe.life = 0; S.hero.life = 14; S.hero.shield = 4; S.hero.energy = 1;
    setHand(S.hero, ["waveWall", "cinderJab"]);
    setHand(S.foe, ["tideMend", "thornFlick", "astralInsight"]);
    S.lastPlayed = { card: CARDS.pyreDecree, who: "hero" };
    S.stats = { played: 19, damage: 34, healed: 11 };
    S.log.push({ text: "You play Pyre Decree (Court Favor +2!) — deals 11.", kind: "good" });
    S.over = true; render(); showEnd(true);
  } else if (kind === "defeat") {
    S.round = 8; S.hero.life = 0; S.hero.shield = 0; S.foe.life = 11; S.foe.shield = 6;
    setHand(S.hero, ["tideMend", "astralInsight"]);
    setHand(S.foe, ["flameArc", "waveWall"]);
    S.turn = "foe";
    S.lastPlayed = { card: CARDS.novaVerdict, who: "foe" };
    S.stats = { played: 17, damage: 23, healed: 9 };
    S.log.push({ text: "The Lantern Keeper plays Nova Verdict — deals 7, heals 3.", kind: "foe" });
    S.over = true; render(); showEnd(false);
  } else {
    render();
    if (kind === "title") $("titleOverlay").classList.add("show");
  }
}

// Title fan: one proud card of each suit.
["pyreDecree", "riptide", "groveRenewal", "novaVerdict"].forEach((id, i) => {
  const el = cardEl(CARDS[id], "big");
  el.style.setProperty("--tilt", `${(i - 1.5) * 4}deg`);
  $("titleFan").appendChild(el);
});

if (SHOT) shotState(SHOT);
else { newGame(7); $("titleOverlay").classList.add("show"); render(); }
