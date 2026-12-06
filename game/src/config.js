// Warung Senja — The Last Order: shared constants, palette and item definitions.
// A point-and-click adventure in three painted scenes. All art is drawn in code;
// there are no image, font or sound files, so the game plays fully offline.
export const VIEW_W = 1280;
export const VIEW_H = 720;
// The dialogue box sits above the inventory strip; the walkable floor band per scene
// is defined in world.js. Inventory strip height and dialogue height are shared so
// render.js and input.js agree on hit areas.
export const INV_H = 64;
export const DLG_H = 118;
export const FLOOR_TOP = 470;

export const PALETTE = {
  duskSkyTop: '#2b2350',
  duskSkyMid: '#7a4a6e',
  duskSkyLow: '#e08a4e',
  nightSkyTop: '#0e1330',
  nightSkyLow: '#274060',
  woodDark: '#5a3a22',
  wood: '#7d5230',
  woodLight: '#a9743f',
  awningRed: '#b8452f',
  awningCream: '#f2e3c6',
  lanternGlow: '#ffc46b',
  leafDark: '#1e4d2b',
  leaf: '#2f7a3e',
  leafLight: '#57a85a',
  cream: '#f7ead0',
  ink: '#241a12',
  gold: '#e8b64c',
};

// Items the player can carry. The player starts with exactly two: the copper coin
// her grandmother left in the till, and grandmother's handkerchief.
export const ITEMS = {
  coin: { id: 'coin', name: 'Koin Tembaga', blurb: 'Koin terakhir dari laci kasir.', color: '#d99a3d', glyph: 'coin' },
  cloth: { id: 'cloth', name: 'Saputangan Nenek', blurb: 'Bau melati. Nenek selalu menyimpannya di saku.', color: '#e8dcc8', glyph: 'cloth' },
  fish: { id: 'fish', name: 'Ikan Asin', blurb: 'Mochi pasti suka ini.', color: '#c9a06a', glyph: 'fish' },
  key: { id: 'key', name: 'Kunci Kuningan', blurb: 'Kunci laci resep Nenek.', color: '#e8b64c', glyph: 'key' },
  pandan: { id: 'pandan', name: 'Daun Pandan', blurb: 'Harum. Dipetik dari kebun belakang.', color: '#3f9e4d', glyph: 'leaf' },
  coconut: { id: 'coconut', name: 'Kelapa Muda', blurb: 'Masih berat. Santannya untuk Nasi Senja.', color: '#8a6b45', glyph: 'nut' },
  nasi: { id: 'nasi', name: 'Nasi Senja', blurb: 'Resep Nenek, akhirnya jadi.', color: '#f2d38a', glyph: 'bowl' },
};

export const SCENE_NAMES = {
  warung: 'Warung Senja — depan',
  dapur: 'Dapur — belakang warung',
  kebun: 'Kebun belakang — malam',
};

// The objective line shown at the top of the screen; it changes as the story moves.
export function objectiveFor(flags) {
  if (flags.served) return 'Pesanan terakhir sudah diantar. Nikmati malam ini.';
  if (flags.cooked) return 'Antar Nasi Senja ke Pak Darmo di warung.';
  if (flags.hasRecipe) return 'Masak Nasi Senja di kompor: pandan + kelapa + nasi.';
  if (flags.hasKey) return 'Buka laci resep dengan Kunci Kuningan.';
  if (flags.fedCat) return 'Mochi minggir — ada sesuatu di bawah bantalnya.';
  if (flags.metDarmo) return 'Cari Ikan Asin di dapur untuk Mochi.';
  return 'Sapa Pak Darmo, pelanggan terakhir malam ini.';
}
