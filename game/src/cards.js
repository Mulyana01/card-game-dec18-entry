// Ember Court card pool: four suits, readable costs and effects.
// Every card is an original design for this duel. `value` is the big
// printed number; `fx` lists the machine-readable effects it applies.

export const SUITS = {
  ember: { label: "Ember", color: "#e06a2c" },
  tide:  { label: "Tide",  color: "#2b93c4" },
  leaf:  { label: "Leaf",  color: "#55a24a" },
  star:  { label: "Star",  color: "#9a63d6" },
};

// Inline SVG suit marks (no external art files).
export const SUIT_ICON = {
  ember: '<svg viewBox="0 0 48 48"><path d="M24 4c3 9-8 13-8 22a8 8 0 0 0 16 0c0-4-2-6-4-9 6 3 9 8 9 14a13 13 0 0 1-26 0C11 18 21 12 24 4z" fill="#c93a12"/><path d="M24 24c2 4-3 6-3 9a4.5 4.5 0 0 0 9 0c0-4-4-5-6-9z" fill="#ffb03a"/></svg>',
  tide:  '<svg viewBox="0 0 48 48"><path d="M24 4c6 10 13 16 13 25a13 13 0 0 1-26 0C11 20 18 14 24 4z" fill="#1d7fb8"/><path d="M17 30a7 7 0 0 0 7 7" stroke="#cfeaff" stroke-width="3.4" fill="none" stroke-linecap="round"/></svg>',
  leaf:  '<svg viewBox="0 0 48 48"><path d="M40 6C22 8 10 18 9 36c0 2 1 3 3 3 18-1 28-13 30-31 0-2-1-3-2-2z" fill="#3d8a37"/><path d="M13 38C20 27 29 18 38 11" stroke="#dff3d8" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
  star:  '<svg viewBox="0 0 48 48"><path d="M24 3l5.6 13.6L44 18l-10.8 9.4L36.4 42 24 34.4 11.6 42l3.2-14.6L4 18l14.4-1.4z" fill="#7c46c4" stroke="#e6d4ff" stroke-width="2" stroke-linejoin="round"/></svg>',
};

export const CARDS = {
  cinderJab:    { id: "cinderJab",    name: "Cinder Jab",     suit: "ember", cost: 1, value: 3, fx: { dmg: 3 },                text: "Deal 3 damage." },
  flameArc:     { id: "flameArc",     name: "Flame Arc",      suit: "ember", cost: 2, value: 5, fx: { dmg: 5 },                text: "Deal 5 damage." },
  kindledGuard: { id: "kindledGuard", name: "Kindled Guard",  suit: "ember", cost: 2, value: 5, fx: { shield: 5, dmg: 2 },     text: "Gain 5 shield. Deal 2." },
  pyreDecree:   { id: "pyreDecree",   name: "Pyre Decree",    suit: "ember", cost: 4, value: 9, fx: { dmg: 9 },                text: "Deal 9 damage." },
  tideMend:     { id: "tideMend",     name: "Tide Mend",      suit: "tide",  cost: 1, value: 4, fx: { heal: 4 },               text: "Heal 4 life." },
  waveWall:     { id: "waveWall",     name: "Wave Wall",      suit: "tide",  cost: 2, value: 7, fx: { shield: 7 },             text: "Gain 7 shield." },
  deepCurrent:  { id: "deepCurrent",  name: "Deep Current",   suit: "tide",  cost: 2, value: 2, fx: { draw: 2, heal: 2 },      text: "Draw 2. Heal 2." },
  riptide:      { id: "riptide",      name: "Riptide",        suit: "tide",  cost: 3, value: 6, fx: { dmg: 6, draw: 1 },       text: "Deal 6. Draw 1." },
  thornFlick:   { id: "thornFlick",   name: "Thorn Flick",    suit: "leaf",  cost: 1, value: 3, fx: { dmg: 2, shield: 3 },     text: "Deal 2. Gain 3 shield." },
  sapSiphon:    { id: "sapSiphon",    name: "Sap Siphon",     suit: "leaf",  cost: 2, value: 4, fx: { drain: 4 },              text: "Drain 4: deal 4, heal 4." },
  brambleWard:  { id: "brambleWard",  name: "Bramble Ward",   suit: "leaf",  cost: 3, value: 9, fx: { shield: 9 },             text: "Gain 9 shield." },
  groveRenewal: { id: "groveRenewal", name: "Grove Renewal",  suit: "leaf",  cost: 3, value: 8, fx: { heal: 8 },               text: "Heal 8 life." },
  dimLantern:   { id: "dimLantern",   name: "Dim the Lantern", suit: "star", cost: 1, value: 2, fx: { dmg: 1, stun: 2 },       text: "Deal 1. Foe −2 energy next turn." },
  astralInsight:{ id: "astralInsight",name: "Astral Insight", suit: "star",  cost: 1, value: 2, fx: { draw: 2 },               text: "Draw 2 cards." },
  starBolt:     { id: "starBolt",     name: "Star Bolt",      suit: "star",  cost: 2, value: 4, fx: { dmg: 4, stun: 1 },       text: "Deal 4. Foe −1 energy next turn." },
  novaVerdict:  { id: "novaVerdict",  name: "Nova Verdict",   suit: "star",  cost: 4, value: 7, fx: { dmg: 7, heal: 3 },       text: "Deal 7. Heal 3." },
};

// A 24-card court deck, the same fair pool for both duelists.
const DECK_RECIPE = [
  ["cinderJab", 3], ["flameArc", 2], ["kindledGuard", 1], ["pyreDecree", 1],
  ["tideMend", 2], ["waveWall", 2], ["deepCurrent", 1], ["riptide", 1],
  ["thornFlick", 2], ["sapSiphon", 2], ["brambleWard", 1], ["groveRenewal", 1],
  ["dimLantern", 1], ["astralInsight", 1], ["starBolt", 2], ["novaVerdict", 1],
];

export function buildDeck(rng) {
  const deck = [];
  for (const [id, n] of DECK_RECIPE) for (let i = 0; i < n; i++) deck.push(CARDS[id]);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
