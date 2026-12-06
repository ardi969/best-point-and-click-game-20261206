// Warung Senja — the world: three scenes, their hotspots, the dialogue trees and
// the puzzle chain. State is a plain object so it can be saved to localStorage and
// so the screenshot autopilot can set it up deterministically.
//
// The story: Laras, 17, runs her late grandmother's night warung on its last night
// before the old street is torn down. Pak Darmo, the last customer, orders Nasi
// Senja — grandmother's secret dish. Laras must remember what grandmother taught:
// feed the cat, find the key, read the recipe, pick pandan, crack a coconut, cook,
// serve. Pak Darmo remembers what Laras did, and says so.
import { ITEMS } from './config.js';

export function freshState() {
  return {
    scene: 'warung',
    // Laras's walk target / position, in scene coordinates.
    px: 640,
    py: 560,
    tx: 640,
    ty: 560,
    facing: 1,
    walking: false,
    // Inventory: item ids in strip order. Laras starts with two objects.
    inv: ['coin', 'cloth'],
    selected: null,
    // Story flags. Each puzzle step sets one.
    flags: {
      metDarmo: false,
      fedCat: false,
      hasKey: false,
      hasRecipe: false,
      cooked: false,
      served: false,
      askedRecipe: false,
      clothShown: false,
    },
    // Dialogue: { speaker, lines: [ {who, text} ], choices, onDone } or null.
    dialogue: null,
    dlgIndex: 0,
    // Transient narration line (one-liners when a hotspot has nothing more to say).
    toast: '',
    toastUntil: 0,
    // Ending overlay once the dish is served.
    ending: false,
    // Lanterns lit after the finale (visual reward).
    lanternsLit: false,
    // Save slot marker.
    startedAt: Date.now(),
  };
}

export const SAVE_KEY = 'warung-senja-save-v1';

export function saveGame(state) {
  try {
    const { dialogue, ...rest } = state;
    void dialogue;
    localStorage.setItem(SAVE_KEY, JSON.stringify(rest));
    return true;
  } catch {
    return false;
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    const state = freshState();
    Object.assign(state, data);
    state.dialogue = null;
    state.dlgIndex = 0;
    return state;
  } catch {
    return null;
  }
}

export function hasItem(state, id) {
  return state.inv.includes(id);
}

export function giveItem(state, id) {
  if (!state.inv.includes(id)) state.inv.push(id);
}

export function takeItem(state, id) {
  state.inv = state.inv.filter((x) => x !== id);
  if (state.selected === id) state.selected = null;
}

// ---- Dialogue ------------------------------------------------------------
// A dialogue is a list of { who, text } lines plus optional choices at the end.
// Choices are { label, lines, apply } — apply runs when the player picks it.

export function startDialogue(state, lines, choices = null, onDone = null) {
  state.dialogue = { lines, choices, onDone, picked: null };
  state.dlgIndex = 0;
}

export function advanceDialogue(state) {
  if (!state.dialogue) return;
  if (state.dlgIndex < state.dialogue.lines.length - 1) {
    state.dlgIndex++;
    return;
  }
  // At the last line: if there are unpicked choices, stay; else close.
  if (state.dialogue.choices && state.dialogue.picked === null) return;
  const done = state.dialogue.onDone;
  state.dialogue = null;
  state.dlgIndex = 0;
  if (done) done(state);
}

export function pickChoice(state, index) {
  const d = state.dialogue;
  if (!d || !d.choices || d.picked !== null) return;
  const choice = d.choices[index];
  if (!choice) return;
  d.picked = index;
  if (choice.apply) choice.apply(state);
  // Append the choice's follow-up lines after the current ones.
  d.lines = d.lines.concat(choice.lines);
  d.choices = null;
  state.dlgIndex++;
}

// ---- Hotspots ------------------------------------------------------------
// Each hotspot: { id, x, y, w, h, label, look, use, needs? }.
// `look` is the examine line; `use` runs the interaction (may open dialogue,
// give an item, or just narrate). Hotspots are drawn as glowing rings by render.js.

function hotspot(id, x, y, w, h, label, look, use) {
  return { id, x, y, w, h, label, look, use };
}

export function hotspotsFor(state) {
  const f = state.flags;
  if (state.scene === 'warung') {
    return [
      hotspot('darmo', 880, 380, 130, 170, 'Pak Darmo',
        'Pak Darmo, pelanggan paling setia. Ia duduk di meja yang sama sejak Nenek masih ada.',
        (s) => talkToDarmo(s)),
      hotspot('mochi', 300, 478, 120, 70, 'Mochi si kucing',
        'Mochi, kucing warung. Ia tidur di atas bantal lusuh — dan tidak mau minggir.',
        (s) => pokeCat(s)),
      hotspot('radio', 120, 330, 110, 90, 'Radio tua',
        'Radio Nenek. Kadang masih menyala sendiri, memutar lagu keroncong yang sama.',
        (s) => {
          s.toast = '♪ …keroncong mengalun pelan dari radio tua itu… ♪';
          s.toastUntil = Date.now() + 3500;
        }),
      hotspot('lantern', 620, 150, 90, 110, 'Lampion warung',
        'Lampion kertas merah. Nenek bilang, selama lampion menyala, warung tidak pernah sepi.',
        (s) => {
          if (s.flags.lanternsLit) {
            s.toast = 'Lampion menyala hangat. Malam ini terasa seperti dulu.';
          } else {
            s.toast = 'Lampion itu padam. Nanti, kalau pesanan terakhir selesai…';
          }
          s.toastUntil = Date.now() + 3500;
        }),
      hotspot('menu', 480, 260, 150, 90, 'Papan menu',
        'Tulisan kapur Nenek: "Nasi Senja — habis". Sudah bertahun-tahun tidak pernah dihapus.',
        (s) => {
          s.toast = 'Nasi Senja — habis. Kecuali malam ini, untuk satu orang.';
          s.toastUntil = Date.now() + 3500;
        }),
      hotspot('to-dapur', 60, 430, 80, 130, 'Ke dapur →',
        'Pintu ke dapur belakang.',
        (s) => { s.scene = 'dapur'; s.px = 180; s.tx = 180; s.py = 560; s.ty = 560; }),
      hotspot('to-kebun', 1150, 430, 80, 130, 'Ke kebun →',
        'Jalan kecil ke kebun belakang, tempat pandan tumbuh.',
        (s) => { s.scene = 'kebun'; s.px = 180; s.tx = 180; s.py = 560; s.ty = 560; }),
    ];
  }
  if (state.scene === 'dapur') {
    const list = [
      hotspot('kompor', 520, 380, 200, 150, 'Kompor',
        'Kompor arang Nenek. Masih hangat, seolah menunggu.',
        (s) => cookAtStove(s)),
      hotspot('rak', 180, 250, 160, 140, 'Rak bumbu',
        'Toples-toples bumbu: kunyit, ketumbar, garam. Dan satu toples garam Nenek yang selalu penuh.',
        (s) => {
          if (!hasItem(s, 'fish') && !s.flags.fedCat) {
            giveItem(s, 'fish');
            s.toast = 'Dapat Ikan Asin! Mochi pasti suka.';
            s.toastUntil = Date.now() + 3500;
          } else {
            s.toast = 'Bumbu-bumbu Nenek, tersusun rapi seperti dulu.';
            s.toastUntil = Date.now() + 3000;
          }
        }),
      hotspot('laci', 900, 400, 150, 120, 'Laci resep',
        'Laci kayu yang selalu terkunci. Di depannya terukir: "Untuk yang sabar".',
        (s) => openDrawer(s)),
      hotspot('nasi', 700, 300, 120, 90, 'Dandang nasi',
        'Nasi hangat mengepul. Nenek selalu bilang: nasi yang baik tidak pernah terburu-buru.',
        (s) => {
          s.toast = 'Nasi sudah matang. Tinggal lauknya — Nasi Senja.';
          s.toastUntil = Date.now() + 3000;
        }),
      hotspot('to-warung', 60, 430, 80, 130, 'Ke warung →',
        'Kembali ke depan warung.',
        (s) => { s.scene = 'warung'; s.px = 180; s.tx = 180; s.py = 560; s.ty = 560; }),
    ];
    return list;
  }
  // kebun
  return [
    hotspot('pandan', 300, 430, 160, 110, 'Rumpun pandan',
      'Pandan tumbuh liar di sini. Nenek memetiknya setiap sore.',
      (s) => {
        if (!hasItem(s, 'pandan')) {
          giveItem(s, 'pandan');
          s.toast = 'Dapat Daun Pandan — harumnya langsung tercium.';
          s.toastUntil = Date.now() + 3500;
        } else {
          s.toast = 'Pandan masih tumbuh. Cukup satu helai untuk malam ini.';
          s.toastUntil = Date.now() + 3000;
        }
      }),
    hotspot('kelapa', 880, 220, 180, 260, 'Pohon kelapa',
      'Kelapa muda bergelantungan. Nenek memanjatnya dengan tangga bambu — Laras tidak berani.',
      (s) => {
        if (!hasItem(s, 'coconut')) {
          giveItem(s, 'coconut');
          s.toast = 'Kelapa muda jatuh tepat di tangan. Santannya untuk Nasi Senja.';
          s.toastUntil = Date.now() + 3500;
        } else {
          s.toast = 'Satu kelapa cukup. Yang lain biar untuk besok — kalau masih ada besok.';
          s.toastUntil = Date.now() + 3000;
        }
      }),
    hotspot('sumur', 1100, 450, 120, 110, 'Sumur tua',
      'Airnya dingin dan jernih. Dulu Nenek mengambil air di sini sebelum memasak.',
      (s) => {
        s.toast = 'Air sumur berkilau diterpa cahaya bulan.';
        s.toastUntil = Date.now() + 3000;
      }),
    hotspot('kunang', 550, 300, 200, 120, 'Kunang-kunang',
      'Kunang-kunang menari di atas rumput. Nenek bilang mereka lampu-lampu kecil untuk arwah yang pulang.',
      (s) => {
        s.toast = 'Kunang-kunang itu… seperti mengikuti langkah Laras.';
        s.toastUntil = Date.now() + 3500;
      }),
    hotspot('to-warung', 60, 430, 80, 130, 'Ke warung →',
      'Kembali ke depan warung.',
      (s) => { s.scene = 'warung'; s.px = 1150; s.tx = 1150; s.py = 560; s.ty = 560; }),
  ];
}

// ---- The story beats -----------------------------------------------------

function talkToDarmo(s) {
  const f = s.flags;
  if (f.served) {
    startDialogue(s, [
      { who: 'Pak Darmo', text: 'Nasi Senja… rasanya persis seperti buatan Nenekmu, Laras.' },
      { who: 'Laras', text: 'Jadi Bapak memang kenal Nenek dari dulu?' },
      { who: 'Pak Darmo', text: 'Kami tumbuh di gang ini. Ia yang mengajariku makan dengan sabar.' },
      { who: 'Laras', text: 'Kalau begitu, warung ini tidak benar-benar tutup malam ini.' },
    ]);
    return;
  }
  if (f.cooked) {
    startDialogue(s, [
      { who: 'Pak Darmo', text: '…Bau itu. Bau Nasi Senja. Kau berhasil, Laras.' },
      { who: 'Laras', text: 'Satu porsi terakhir, Pak. Untuk Bapak.' },
    ], null, (st) => {
      takeItem(st, 'nasi');
      st.flags.served = true;
      st.flags.lanternsLit = true;
      st.ending = true;
    });
    return;
  }
  if (f.hasRecipe) {
    startDialogue(s, [
      { who: 'Pak Darmo', text: 'Resepnya ketemu? Nenekmu menulisnya dengan tinta yang hampir pudar.' },
      { who: 'Laras', text: 'Pandan dari kebun, kelapa muda, dan nasi yang tidak terburu-buru.' },
      { who: 'Pak Darmo', text: 'Persis. Masaklah di kompor arang itu. Aku menunggu.' },
    ]);
    return;
  }
  if (f.fedCat) {
    startDialogue(s, [
      { who: 'Pak Darmo', text: 'Mochi sudah makan, ya? Kucing itu hanya mau ikan asin.' },
      { who: 'Laras', text: 'Bapak tahu banyak soal warung ini…' },
      { who: 'Pak Darmo', text: 'Aku makan di sini sejak sebelum kau lahir, Nak.' },
    ]);
    return;
  }
  if (!f.metDarmo) {
    f.metDarmo = true;
    startDialogue(s, [
      { who: 'Pak Darmo', text: 'Laras. Malam terakhir, ya?' },
      { who: 'Laras', text: 'Besok pagi gang ini dirobohkan, Pak. Warung Nenek ikut hilang.' },
      { who: 'Pak Darmo', text: 'Kalau begitu, satu pesanan terakhir. Masakkan aku Nasi Senja.' },
      { who: 'Laras', text: 'Nasi Senja? Resepnya sudah lama hilang…' },
      { who: 'Pak Darmo', text: 'Tidak hilang, Nak. Nenekmu menyimpannya di tempat yang hanya orang sabar bisa buka.' },
    ], [
      {
        label: '"Aku akan cari resepnya."',
        lines: [
          { who: 'Laras', text: 'Aku akan cari resepnya, Pak. Tunggu di sini.' },
          { who: 'Pak Darmo', text: 'Bagus. Dan Laras — beri Mochi makan dulu. Ia menjaga laci itu.' },
        ],
        apply: (st) => { st.flags.askedRecipe = true; },
      },
      {
        label: '"Kenapa harus malam ini?"',
        lines: [
          { who: 'Laras', text: 'Kenapa harus malam ini, Pak?' },
          { who: 'Pak Darmo', text: 'Karena rasa yang baik tidak bisa ditunda, Nak. Sama seperti kenangan.' },
          { who: 'Laras', text: '…Baik. Aku cari resepnya. Mochi dulu, katanya?' },
          { who: 'Pak Darmo', text: 'Mochi dulu. Kucing itu penjaga laci resep.' },
        ],
        apply: (st) => { st.flags.askedRecipe = true; },
      },
    ]);
    return;
  }
  startDialogue(s, [
    { who: 'Pak Darmo', text: 'Mochi dulu, Laras. Kucing itu penjaga laci resep Nenek.' },
    { who: 'Laras', text: 'Ikan asin… pasti ada di dapur.' },
  ]);
}

function pokeCat(s) {
  const f = s.flags;
  if (f.hasKey) {
    startDialogue(s, [
      { who: 'Mochi', text: '…meong. (Mochi mengibaskan ekor, puas.)' },
      { who: 'Laras', text: 'Terima kasih sudah menjaga laci Nenek, ya.' },
    ]);
    return;
  }
  if (hasItem(s, 'fish')) {
    takeItem(s, 'fish');
    f.fedCat = true;
    startDialogue(s, [
      { who: 'Laras', text: 'Nih, Mochi. Ikan asin kesukaanmu.' },
      { who: 'Mochi', text: '…meong! (Mochi melahapnya, lalu minggir dari bantal.)' },
      { who: 'Laras', text: 'Di bawah bantal… ada kunci kuningan!' },
    ], null, (st) => {
      giveItem(st, 'key');
      st.flags.hasKey = true;
    });
    return;
  }
  if (f.metDarmo) {
    startDialogue(s, [
      { who: 'Laras', text: 'Mochi, minggir dong. Ada apa di bawah bantalmu?' },
      { who: 'Mochi', text: '…meong. (Ia menatap Laras, lalu perutnya berbunyi.)' },
      { who: 'Laras', text: 'Kau lapar, ya? Tunggu, aku ambilkan ikan asin dari dapur.' },
    ]);
    return;
  }
  startDialogue(s, [
    { who: 'Mochi', text: '…meong. (Mochi tidur di atas bantal lusuh, tidak mau minggir.)' },
  ]);
}

function openDrawer(s) {
  const f = s.flags;
  if (f.hasRecipe) {
    startDialogue(s, [
      { who: 'Laras', text: 'Resep Nasi Senja: pandan, kelapa muda, nasi hangat — dan satu sendok sabar.' },
    ]);
    return;
  }
  if (hasItem(s, 'key')) {
    takeItem(s, 'key');
    f.hasRecipe = true;
    startDialogue(s, [
      { who: 'Laras', text: 'Kunci kuningan itu pas! Laci terbuka…' },
      { who: 'Laras', text: '"Nasi Senja: satu helai pandan, satu kelapa muda, nasi yang tidak terburu-buru."' },
      { who: 'Laras', text: 'Pandan di kebun, kelapa di pohon. Ayo.' },
    ]);
    return;
  }
  startDialogue(s, [
    { who: 'Laras', text: 'Terkunci. Ada ukiran di depannya: "Untuk yang sabar".' },
    { who: 'Laras', text: 'Mochi menjaga laci ini… mungkin kuncinya ada di dekatnya.' },
  ]);
}

function cookAtStove(s) {
  const f = s.flags;
  if (f.cooked) {
    s.toast = 'Nasi Senja sudah jadi. Antar ke Pak Darmo.';
    s.toastUntil = Date.now() + 3000;
    return;
  }
  if (!f.hasRecipe) {
    s.toast = 'Kompor arang masih hangat. Tapi masak apa? Resepnya belum ketemu.';
    s.toastUntil = Date.now() + 3500;
    return;
  }
  const missing = [];
  if (!hasItem(s, 'pandan')) missing.push('Daun Pandan');
  if (!hasItem(s, 'coconut')) missing.push('Kelapa Muda');
  if (missing.length > 0) {
    startDialogue(s, [
      { who: 'Laras', text: `Resepnya butuh ${missing.join(' dan ')}. Kebun belakang, cepat.` },
    ]);
    return;
  }
  takeItem(s, 'pandan');
  takeItem(s, 'coconut');
  f.cooked = true;
  startDialogue(s, [
    { who: 'Laras', text: 'Pandan… kelapa… nasi hangat. Aduk pelan, seperti Nenek mengajariku.' },
    { who: 'Laras', text: '…Harumnya. Ini dia. Nasi Senja, akhirnya jadi.' },
  ], null, (st) => { giveItem(st, 'nasi'); });
}

// Using an inventory item on a hotspot (click item, then click hotspot).
export function useItemOn(state, itemId, hotspotId) {
  if (itemId === 'fish' && hotspotId === 'mochi') {
    pokeCat(state);
    return true;
  }
  if (itemId === 'key' && hotspotId === 'laci') {
    openDrawer(state);
    return true;
  }
  if (itemId === 'cloth' && hotspotId === 'darmo') {
    state.flags.clothShown = true;
    startDialogue(state, [
      { who: 'Laras', text: 'Saputangan Nenek… Bapak ingat ini?' },
      { who: 'Pak Darmo', text: '…Melati. Nenekmu selalu membawa saputangan itu ke pasar.' },
      { who: 'Pak Darmo', text: 'Kau mirip sekali dengannya, Laras. Terutama caramu tersenyum.' },
    ]);
    return true;
  }
  if (itemId === 'coin' && hotspotId === 'darmo') {
    startDialogue(state, [
      { who: 'Pak Darmo', text: 'Koin tembaga? Simpan, Nak. Itu koin pertama warung ini.' },
      { who: 'Laras', text: 'Nenek menyimpannya di laci kasir sejak dulu.' },
    ]);
    return true;
  }
  return false;
}

export { ITEMS };
