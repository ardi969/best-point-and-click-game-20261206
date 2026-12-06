// Screenshot autopilot: deterministic setups for the maker's screenshots.
// Each shot is a real render of the game's own code, with the state (scene,
// inventory, dialogue) arranged so the frame shows what the bounty asks for:
// a painted scene with a character, three hotspots that look usable, a dialogue
// line, and an inventory strip with two objects in it.
import { startDialogue } from './world.js';

export function applyShot(game, name) {
  const s = game.state;
  // Laras starts every shot with the same two objects in her inventory.
  s.inv = ['coin', 'cloth'];
  s.selected = null;
  s.dialogue = null;
  s.toast = '';
  s.ending = false;

  if (name === 'cover') {
    // The warung at dusk: Laras by the stall, Darmo at his table, Mochi asleep,
    // a dialogue line open, hotspots glowing.
    s.scene = 'warung';
    s.px = 640; s.py = 560; s.tx = 640; s.ty = 560;
    s.facing = 1;
    s.flags.metDarmo = true;
    startDialogue(s, [
      { who: 'Pak Darmo', text: 'Satu pesanan terakhir, Laras. Masakkan aku Nasi Senja.' },
      { who: 'Laras', text: 'Nasi Senja? Resepnya sudah lama hilang…' },
      { who: 'Pak Darmo', text: 'Tidak hilang, Nak. Nenekmu menyimpannya di tempat yang hanya orang sabar bisa buka.' },
    ]);
  } else if (name === 'kitchen') {
    // The kitchen: Laras at the stove, recipe found, brass key in the strip.
    s.scene = 'dapur';
    s.px = 600; s.py = 560; s.tx = 600; s.ty = 560;
    s.facing = 1;
    s.flags.metDarmo = true;
    s.flags.fedCat = true;
    s.flags.hasKey = true;
    s.flags.hasRecipe = true;
    s.inv = ['coin', 'cloth', 'pandan', 'coconut'];
    startDialogue(s, [
      { who: 'Laras', text: '"Nasi Senja: satu helai pandan, satu kelapa muda, nasi yang tidak terburu-buru."' },
      { who: 'Laras', text: 'Pandan dari kebun, kelapa dari pohon. Sekarang masak di kompor arang.' },
    ]);
  } else if (name === 'garden') {
    // The moonlit garden: fireflies, pandan, coconut tree, well.
    s.scene = 'kebun';
    s.px = 560; s.py = 560; s.tx = 560; s.ty = 560;
    s.facing = 1;
    s.flags.metDarmo = true;
    s.flags.fedCat = true;
    s.flags.hasKey = true;
    s.flags.hasRecipe = true;
    s.inv = ['coin', 'cloth', 'pandan'];
    startDialogue(s, [
      { who: 'Laras', text: 'Kunang-kunang itu… seperti mengikuti langkahku.' },
      { who: 'Laras', text: 'Kelapa muda di pohon itu. Satu lagi, lalu kembali ke dapur.' },
    ]);
  } else if (name === 'finale') {
    // The finale: lanterns lit, the dish served, the ending line on screen.
    s.scene = 'warung';
    s.px = 820; s.py = 560; s.tx = 820; s.ty = 560;
    s.facing = -1;
    s.flags.metDarmo = true;
    s.flags.fedCat = true;
    s.flags.hasKey = true;
    s.flags.hasRecipe = true;
    s.flags.cooked = true;
    s.flags.served = true;
    s.flags.lanternsLit = true;
    s.inv = ['coin', 'cloth'];
    startDialogue(s, [
      { who: 'Pak Darmo', text: 'Nasi Senja… rasanya persis seperti buatan Nenekmu, Laras.' },
      { who: 'Laras', text: 'Jadi Bapak memang kenal Nenek dari dulu?' },
      { who: 'Pak Darmo', text: 'Kami tumbuh di gang ini. Ia yang mengajariku makan dengan sabar.' },
    ]);
  } else {
    // Unknown shot name: plain warung, no dialogue.
    s.scene = 'warung';
    s.px = 640; s.py = 560; s.tx = 640; s.ty = 560;
  }
}
