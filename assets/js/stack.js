// Orthographic model. World coordinates are X, depth, elevation.
// A bounded yaw keeps the same two faces visible, so back-to-front order is stable.
export function paint(ctx, t, turn, tilt, spread, mode, light, quality) {
  const yaw = 0.74 + turn;
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    pitch = 0.48 + tilt;
  const project = (x, y, z) => [320 + x * c - y * s, 242 + (x * s + y * c) * Math.sin(pitch) - z * Math.cos(pitch)];
  ctx.clearRect(0, 0, 640, 492);
  ctx.lineJoin = 'round';
  function path(points, stroke, width = 1, fill) {
    ctx.beginPath();
    points.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.lineWidth = width;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }
  function gradient(x, y, X, Y, colors) {
    const g = ctx.createLinearGradient(x, y, X, Y);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  const line = light ? '#3b597824' : '#97c4ed21';
  for (let j = -8; j <= 8; j++) {
    const a = j * 29;
    for (const sign of [1, -1])
      path(
        [
          [320 + a, 258],
          [320 + a + sign * 280, 394]
        ],
        line,
        0.65
      );
  }
  const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 225);
  shadow.addColorStop(0, light ? '#11243d70' : '#02050b');
  shadow.addColorStop(1, '#03070f00');
  ctx.save();
  ctx.translate(320, 363);
  ctx.scale(1, 0.46);
  ctx.fillStyle = shadow;
  ctx.fillRect(-225, -225, 450, 450);
  ctx.restore();
  const cyan = '#66eeff',
    gold = '#ffdb83';
  const distance = 94 + spread;
  const active = [1, 2, 0][mode];
  for (let i = 0; i < 3; i++) {
    const z = (i - 1) * distance;
    const accent = i === active ? cyan : gold;
    const plane = (x, y, h = 0) => project(x, y, z + h);
    const plate = (w, h) =>
      [
        [-w, -w + 12],
        [-w + 12, -w],
        [w - 12, -w],
        [w, -w + 12],
        [w, w - 12],
        [w - 12, w],
        [-w + 12, w],
        [-w, w - 12]
      ].map(([x, y]) => plane(x, y, h));
    const w = 154 - i * 7;
    if (i) {
      for (const x of [-105, 105])
        for (const y of [-105, 105]) {
          const a = plane(x, y, -distance),
            b = plane(x, y, -14);
          path([a, b], '#00dcff22', 12);
          path([a, b], '#1ab9dc', 1.5);
          const phase = (t * 0.00036 + (x + y) * 0.003 + 2) % 1;
          path(
            [phase, Math.min(1, phase + 0.15)].map((u) => plane(x, y, -distance + u * (distance - 14))),
            '#cefcff',
            3
          );
        }
    }
    const rim = gradient(110, 0, 540, 0, ['#805d27', gold, '#906525', '#fff2bc', '#b17931', '#ffe3a0', '#85592d']);
    for (const [h, color] of [
      [-22, rim],
      [-20, '#101b2b'],
      [-15, '#020b19'],
      [-12, i === active ? cyan : rim],
      [-10, gradient(130, 0, 525, 0, ['#061323', '#3f5261', '#172539', '#546375', '#121b2a'])]
    ]) {
      path(plate(w, h), null, 0, color);
    }
    const face = gradient(132 + turn * 150, 135, 465, 325, ['#475969', '#152537', '#071323', '#24374a', '#091927']);
    path(plate(w, 0), rim, 2.3, face);
    path(plate(w - 6, 0), '#dceaff5e', 0.8, '#10203629');
    path(plate(w - 12, 0), i === active ? '#75ecff9c' : '#edcf863d', 1, '#03101c38');
    for (let dir = 0; dir < 4; dir++) {
      const rot = (x, y) =>
        [
          [x, y],
          [-y, x],
          [-x, -y],
          [y, -x]
        ][dir];
      const xy = (x, y) => plane(...rot(x, y));
      for (let j = -4; j <= 4; j++) {
        const x = j * 12;
        path(
          [xy(x, w - 20), xy(x, 103), xy(x + 9, 94), xy(x + 9, 74)],
          j % 3 ? '#7199b352' : accent + 'aa',
          j % 3 ? 0.8 : 1.4
        );
        path([xy(x - 2, w - 20), xy(x + 2, w - 20)], accent, 2);
      }
      for (let j = 0; j < 3; j++) path([xy(78 + j * 8, 110), xy(78 + j * 8, 98)], '#b0bed680', 2);
      const dot = xy(105, 105);
      ctx.beginPath();
      ctx.ellipse(...dot, 6, 3, 0, 0, Math.PI * 2);
      ctx.fillStyle = cyan;
      ctx.fill();
    }
    path(plate(75, 1), accent, 1.2, '#050e1c');
    path(plate(68, 4), '#a89062', 1, gradient(270, 125, 370, 215, ['#324359', '#091423']));
    if (quality) {
      ctx.shadowBlur = 10;
      ctx.shadowColor = accent + '84';
    }
    if (i === 2) {
      // Lettering follows the projected chip surface.
      ctx.save();
      ctx.transform(c, s * Math.sin(pitch), -s, c * Math.sin(pitch), ...plane(0, 0, 5));
      ctx.font = 'bold 94px Georgia';
      ctx.fillStyle = gold;
      ctx.fillText('A', -44, 34);
      ctx.font = 'bold 38px Arial';
      ctx.fillStyle = cyan;
      ctx.fillText('2', 19, -12);
      ctx.restore();
    }
    ctx.shadowBlur = 0;
    for (let j = -3; j <= 3; j++) path([plane(w, j * 7, -6), plane(w, j * 7 + 3, -6)], accent, 2.3);
  }
}
