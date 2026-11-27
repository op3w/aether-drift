// The HUD overlay: a 2D canvas drawn on top of the 3D view showing
// airspeed, altitude, heading, score, rings collected, fuel, health,
// and an artificial horizon. Designed to look like real flight instruments.

import { PALETTE, FONT } from './config.js';

/** Create the HUD renderer that draws on the #hud canvas. */
export function createHud(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /** Draw a labeled instrument block. */
  function drawBlock(x, y, w, h, label, value, unit, color) {
    ctx.fillStyle = PALETTE.hudBg;
    roundRect(x, y, w, h, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hudBorder;
    ctx.lineWidth = 1;
    roundRect(x, y, w, h, 6);
    ctx.stroke();

    ctx.fillStyle = PALETTE.hudAccent;
    ctx.font = 'bold 11px ' + FONT;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(label, x + 8, y + 6);

    ctx.fillStyle = color || PALETTE.hudPrimary;
    ctx.font = 'bold 26px ' + FONT;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 3;
    ctx.fillText(value, x + 8, y + h - 6);
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    ctx.fillStyle = PALETTE.hudAccent;
    ctx.font = 'bold 11px ' + FONT;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(unit, x + w - 8, y + h - 8);
  }

  /** Draw a horizontal bar (fuel, health). */
  function drawBar(x, y, w, h, value, max, label, color) {
    ctx.fillStyle = PALETTE.hudBg;
    roundRect(x, y, w, h, 4);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hudBorder;
    ctx.lineWidth = 1;
    roundRect(x, y, w, h, 4);
    ctx.stroke();

    const fillW = (w - 6) * Math.max(0, Math.min(1, value / max));
    ctx.fillStyle = color;
    roundRect(x + 3, y + 3, fillW, h - 6, 3);
    ctx.fill();

    ctx.fillStyle = PALETTE.hudAccent;
    ctx.font = '10px ' + FONT;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 6, y + h / 2);
  }

  /** Draw the compass/heading strip at the top. */
  function drawCompass(heading, screenW) {
    const compassY = 12;
    const compassH = 28;
    const compassW = 260;
    const compassX = (screenW - compassW) / 2;

    ctx.fillStyle = PALETTE.hudBg;
    roundRect(compassX, compassY, compassW, compassH, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hudBorder;
    ctx.lineWidth = 1;
    roundRect(compassX, compassY, compassW, compassH, 6);
    ctx.stroke();

    // Draw heading ticks.
    ctx.save();
    ctx.beginPath();
    roundRect(compassX, compassY, compassW, compassH, 6);
    ctx.clip();

    const headingDeg = (heading * 180 / Math.PI) % 360;
    const pixelsPerDegree = 2;
    const centerX = compassX + compassW / 2;

    for (let d = -90; d <= 90; d += 10) {
      const hd = (headingDeg + d + 360) % 360;
      const x = centerX + d * pixelsPerDegree;
      if (x < compassX || x > compassX + compassW) continue;

      const isMajor = d % 30 === 0;
      ctx.strokeStyle = isMajor ? PALETTE.hudPrimary : PALETTE.hudAccent;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, compassY + (isMajor ? 6 : 12));
      ctx.lineTo(x, compassY + compassH - 14);
      ctx.stroke();

      if (isMajor) {
        const dir = hd < 22.5 || hd >= 337.5 ? 'N' : hd < 67.5 ? 'NE' : hd < 112.5 ? 'E' : hd < 157.5 ? 'SE' : hd < 202.5 ? 'S' : hd < 247.5 ? 'SW' : hd < 292.5 ? 'W' : 'NW';
        ctx.fillStyle = PALETTE.hudPrimary;
        ctx.font = 'bold 12px ' + FONT;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = 2;
        ctx.fillText(dir, x, compassY + 14);
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
      }
    }
    ctx.restore();

    // Center indicator.
    ctx.fillStyle = PALETTE.hudAccent;
    ctx.beginPath();
    ctx.moveTo(centerX, compassY + 2);
    ctx.lineTo(centerX - 5, compassY - 2);
    ctx.lineTo(centerX + 5, compassY - 2);
    ctx.closePath();
    ctx.fill();

    // Heading degrees text.
    ctx.fillStyle = PALETTE.hudAccent;
    ctx.font = '10px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(Math.round(headingDeg).toString().padStart(3, '0') + '°', centerX, compassY);
  }

  /** Draw the crosshair / flight path indicator. */
  function drawCrosshair(screenW, screenH, pitch, roll) {
    const cx = screenW / 2;
    const cy = screenH / 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-roll);

    // Artificial horizon lines.
    ctx.strokeStyle = PALETTE.hudGreen;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1;
    const pitchOffset = pitch * 80; // pixels per radian
    for (let i = -4; i <= 4; i++) {
      const y = -pitchOffset + i * 30;
      if (Math.abs(y) > 100) continue;
      const w = i === 0 ? 60 : 30;
      ctx.beginPath();
      ctx.moveTo(-w, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Center crosshair.
    ctx.strokeStyle = PALETTE.hudPrimary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-25, 0); ctx.lineTo(-8, 0);
    ctx.moveTo(8, 0); ctx.lineTo(25, 0);
    ctx.moveTo(0, -25); ctx.lineTo(0, -8);
    ctx.moveTo(0, 8); ctx.lineTo(0, 25);
    ctx.stroke();

    // Center dot.
    ctx.fillStyle = PALETTE.hudAccent;
    ctx.beginPath();
    ctx.arc(0, 0, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /** Main draw: instruments, compass, crosshair, and messages. */
  function draw(state, screen, best, ringsCollected, totalRings, messages) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    if (screen !== 'play' && screen !== 'paused') return;

    // Left instruments: speed and altitude.
    drawBlock(16, 50, 120, 56, 'AIRSPEED', Math.round(state.speed), 'kts', PALETTE.hudPrimary);
    drawBlock(16, 116, 120, 56, 'ALTITUDE', Math.round(state.position.y), 'ft', PALETTE.hudPrimary);

    // Right instruments: score and rings.
    drawBlock(w - 136, 50, 120, 56, 'SCORE', String(ringsCollected * 100), 'pts', PALETTE.hudGreen);
    drawBlock(w - 136, 116, 120, 56, 'RINGS', ringsCollected + '/' + totalRings, '', PALETTE.hudAccent);

    // Heading compass.
    drawCompass(state.rotation.yaw, w);

    // Crosshair / artificial horizon.
    drawCrosshair(w, h, state.rotation.pitch, state.rotation.roll);

    // Fuel and health bars.
    drawBar(16, h - 50, 140, 18, state.fuel, 100, 'FUEL', state.fuel > 30 ? PALETTE.hudGreen : PALETTE.hudRed);
    drawBar(w - 156, h - 50, 140, 18, state.health, 100, 'HULL', state.health > 30 ? PALETTE.hudPrimary : PALETTE.hudRed);

    // Pause overlay.
    if (screen === 'paused') {
      ctx.fillStyle = 'rgba(10,14,23,0.7)';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = PALETTE.hudPrimary;
      ctx.font = 'bold 48px ' + FONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PAUSED', w / 2, h / 2);
      ctx.font = '18px ' + FONT;
      ctx.fillStyle = PALETTE.hudAccent;
      ctx.fillText('Press P to resume', w / 2, h / 2 + 40);
    }
  }

  /** Draw the title screen. */
  function drawTitle(w, h, best) {
    ctx.clearRect(0, 0, w, h);

    // Subtle dark overlay for text readability.
    ctx.fillStyle = 'rgba(10,14,23,0.45)';
    ctx.fillRect(0, 0, w, h);

    // Title at the top.
    ctx.fillStyle = PALETTE.hudPrimary;
    ctx.font = 'bold 56px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 6;
    ctx.fillText('AETHER DRIFT', w / 2, 50);
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    // Subtitle.
    ctx.fillStyle = PALETTE.hudAccent;
    ctx.font = '20px ' + FONT;
    ctx.textBaseline = 'top';
    ctx.fillText('Canyon Flight', w / 2, 108);

    // Instructions packed under the subtitle at the top.
    ctx.fillStyle = PALETTE.hudPrimary;
    ctx.font = '15px ' + FONT;
    ctx.textBaseline = 'top';
    const lines = [
      'W / S — Pitch up / down',
      'A / D — Roll left / right',
      'Shift / Ctrl — Throttle up / down',
      'P or Esc — Pause',
    ];
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], w / 2, 148 + i * 22);
    }

    // Objective line at the bottom.
    ctx.fillStyle = PALETTE.hudAccent;
    ctx.font = '15px ' + FONT;
    ctx.textBaseline = 'bottom';
    ctx.fillText('Fly through golden rings. Land on the runway for bonus points.', w / 2, h - 90);

    if (best > 0) {
      ctx.fillStyle = PALETTE.hudGreen;
      ctx.font = 'bold 18px ' + FONT;
      ctx.fillText('Best: ' + best, w / 2, h - 110);
    }

    // Start prompt.
    ctx.fillStyle = PALETTE.hudAccent;
    ctx.font = 'bold 18px ' + FONT;
    ctx.textBaseline = 'bottom';
    ctx.fillText('Press Space or click to take off', w / 2, h - 50);
  }

  /** Draw the game-over screen. */
  function drawGameOver(w, h, score, best, ringsCollected, totalRings) {
    ctx.fillStyle = 'rgba(10,14,23,0.7)';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = PALETTE.hudRed;
    ctx.font = 'bold 48px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('FLIGHT ENDED', w / 2, h / 2 - 80);

    ctx.fillStyle = PALETTE.hudPrimary;
    ctx.font = '24px ' + FONT;
    ctx.fillText('Score: ' + score, w / 2, h / 2 - 20);
    ctx.fillText('Rings: ' + ringsCollected + ' / ' + totalRings, w / 2, h / 2 + 14);
    ctx.fillStyle = PALETTE.hudGreen;
    ctx.fillText('Best: ' + best, w / 2, h / 2 + 48);

    ctx.fillStyle = PALETTE.hudAccent;
    ctx.font = 'bold 18px ' + FONT;
    ctx.fillText('Press Space or click to fly again', w / 2, h - 60);
  }

  resize();
  window.addEventListener('resize', resize);

  return { draw, drawTitle, drawGameOver, resize };
}
