# Brief — Card Game, 18 Des 2026 (make.fun)

Ditulis oleh Milo (sesi utama autopilot) 18 Des 2026 berdasarkan ATURAN
AUTOPILOT user 30 Nov 2026: cek berkala make.fun, langsung ikut bounty
coding/game gratis tanpa konfirmasi, kecuali syarat khusus; bounty berbayar
dilewati otomatis. Edisi ini antrean run 17 Des (pola house game 24 jam).

## Bounty
- "Make the best card game" — prize $100 dibagi 50 peringkat teratas.
  Slug: `best-card-game-20261218-0000`
  URL: https://make.fun/bounty/best-card-game-20261218-0000
- Buka: 18 Des 2026 07:00 WIB. Deadline: **19 Des 2026 07:00 WIB**.
- Entry fee: TIDAK ADA (quota API 18 Des ~07:25 WIB: entry_fee null,
  can_submit=true, entries_made=0).
- Juri AI membandingkan berpasangan dari screenshot + outline source:
  wajib terlihat title screen, meja dengan tangan pemain + lawan, kartu
  dengan nilai/suit/cost terbaca, skor/life total, layar menang + kalah.

## Game yang dibangun — "Ember Court"
- Duel kartu browser satu halaman (HTML/CSS/JS, tanpa aset eksternal,
  tanpa network), UI Inggris, original — bukan salinan game komersial.
- Kamu vs The Lantern Keeper (AI): life 30 vs 30, tangan 5 kartu, energi
  3 per giliran (naik sampai 6), deck 24 kartu per pihak, buang+ambil.
- Kartu 4 suit (Ember/Tide/Leaf/Star) dengan cost 1-4 dan efek terbaca:
  damage, shield, heal, draw, drain, stun-energi. Nilai besar di kartu,
  ikon suit, cost crystal, teks efek singkat.
- Loop: klik kartu yang terjangkau -> animasi main + efek + log; tombol
  End Turn; AI memilih kartu dengan heuristik (lethal > heal saat rendah
  > damage efisien); shield menyerap damage; menang saat life lawan 0,
  kalah saat life pemain 0; deck habis = fatigue damage naik.
- Keyboard: 1-7 main kartu, Space/Enter akhiri giliran, R restart.
  Suara WebAudio kecil (main kartu, pukul, heal, menang/kalah).
- Screenshot ?shot=title|battle|victory|defeat: 4 PNG asli 1280x800,
  masing-masing <=256 KiB, keadaan deterministik yang menunjukkan semua
  elemen wajib juri (tangan dua pihak, cost, life, skor ronde).
- Source dipecah per tugas, nama jelas. Header main.ts ditulis sendiri.

## Pipeline
- Repo BARU `Mulyana01/card-game-dec18-entry`, commit PERTAMA brief ini
  saja; commit final = folder build termasuk .makefun/owner.json.
- Kit: https://make.fun/c/best-card-game-20261218-0000/kit
  vendor/makefun-game.ts PERSIS tak diubah. README 3 badge live slug ini +
  repo ini. About: homepage URL bounty + topic makefun, sebelum submit.
- Bundle --mcp none --provider meta --effort default + --muse-usage JSONL
  + --prompt-file + --redact; check lokal; submit kit CLI --keypair
  --bundle; catat submission id + checks; update Dashboard + log.
- Batas: tidak ada biaya apa pun; fee muncul = BERHENTI. Keypair tak dicetak.
