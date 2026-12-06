// Pointer + keyboard input: hover labels, click-to-walk, hotspot use, inventory
// selection, dialogue advance, and scene-exit buttons. All coordinates are in the
// game's 1280x720 logical space; main.js scales the canvas to fit the window.
import { VIEW_W, VIEW_H, INV_H, DLG_H } from './config.js';
import { hotspotsFor, useItemOn } from './world.js';

export function createInput(canvas, game) {
  const input = {
    mouse: { x: 0, y: 0, inside: false },
    hover: null, // hotspot currently under the cursor
    hoverInv: null, // inventory item index under the cursor
  };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
    const ox = (rect.width - VIEW_W * scale) / 2;
    const oy = (rect.height - VIEW_H * scale) / 2;
    return {
      x: (event.clientX - rect.left - ox) / scale,
      y: (event.clientY - rect.top - oy) / scale,
    };
  }

  function hitHotspot(state, x, y) {
    for (const h of hotspotsFor(state)) {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  function hitInventory(state, x, y) {
    if (y < VIEW_H - INV_H) return -1;
    const slotW = 76;
    const startX = 140;
    const idx = Math.floor((x - startX) / slotW);
    if (idx >= 0 && idx < state.inv.length && x >= startX && y >= VIEW_H - INV_H + 8 && y <= VIEW_H - 8) return idx;
    return -1;
  }

  function dialogueHit(state, x, y) {
    if (!state.dialogue) return false;
    return y >= VIEW_H - INV_H - DLG_H && y < VIEW_H - INV_H;
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    input.mouse = { x: p.x, y: p.y, inside: true };
    const state = game.state;
    if (!state || game.screen !== 'play') {
      input.hover = null;
      input.hoverInv = null;
      return;
    }
    input.hover = state.dialogue ? null : hitHotspot(state, p.x, p.y);
    input.hoverInv = hitInventory(state, p.x, p.y);
    canvas.style.cursor = input.hover || input.hoverInv >= 0 ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerleave', () => {
    input.mouse.inside = false;
    input.hover = null;
    input.hoverInv = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    game.onUserGesture();
    const state = game.state;
    if (!state) return;
    if (game.screen === 'title') {
      game.startPlay();
      return;
    }
    if (game.screen === 'ending') {
      if (p.x > 540 && p.x < 740 && p.y > 560 && p.y < 610) game.toTitle();
      return;
    }
    // Dialogue open: a choice button picks it; any other click on the box advances.
    if (state.dialogue) {
      const d = state.dialogue;
      if (d.choices && d.picked === null && state.dlgIndex >= d.lines.length - 1) {
        const baseY = VIEW_H - INV_H - DLG_H + 78;
        for (let i = 0; i < d.choices.length; i++) {
          const y = baseY + i * 34;
          if (p.x >= 90 && p.x <= 1190 && p.y >= y && p.y <= y + 28) {
            game.pickChoice(i);
            return;
          }
        }
      }
      if (dialogueHit(state, p.x, p.y)) {
        game.advanceDialogue();
        return;
      }
      return; // dialogue blocks the rest of the scene while open
    }
    // Inventory click selects / deselects an item.
    const invIdx = hitInventory(state, p.x, p.y);
    if (invIdx >= 0) {
      const id = state.inv[invIdx];
      state.selected = state.selected === id ? null : id;
      game.onInventoryClick();
      return;
    }
    // Hotspot click: walk there, then use it.
    const h = hitHotspot(state, p.x, p.y);
    if (h) {
      if (state.selected && useItemOn(state, state.selected, h.id)) {
        state.selected = null;
        game.onHotspotUse(h);
        return;
      }
      state.selected = null;
      const destX = Math.max(60, Math.min(VIEW_W - 60, h.x + h.w / 2));
      const destY = Math.max(500, Math.min(640, h.y + h.h));
      game.walkTo(destX, destY, () => {
        h.use(state);
        game.onHotspotUse(h);
      });
      return;
    }
    // Empty floor: just walk there.
    if (p.y > 440 && p.y < VIEW_H - INV_H) {
      state.selected = null;
      game.walkTo(p.x, Math.min(p.y, 650), null);
    }
  });

  window.addEventListener('keydown', (event) => {
    const state = game.state;
    if (!state) return;
    if (event.key === ' ' || event.key === 'Enter') {
      if (game.screen === 'title') game.startPlay();
      else if (state.dialogue) game.advanceDialogue();
      event.preventDefault();
    } else if (event.key.toLowerCase() === 'm') {
      game.toggleMute();
    } else if (event.key === 'Escape') {
      state.selected = null;
      if (state.dialogue) game.advanceDialogue();
    }
  });

  return input;
}
