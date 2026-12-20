/**
 * Orthographic 3D Renderer for the A² Stacked Architecture Assembly
 * and interactive system scenario views (Web Platform, AI Agent, CRM).
 */
export function paint(ctx, t, turn, tilt, spread, mode, light, quality) {
  const yaw = 0.74 + turn;
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const pitch = 0.48 + tilt;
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

  function gradient(x, y, x2, y2, colors) {
    const g = ctx.createLinearGradient(x, y, x2, y2);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }

  const gridLine = light ? 'rgba(59, 89, 120, 0.14)' : 'rgba(151, 196, 237, 0.13)';
  for (let j = -8; j <= 8; j++) {
    const a = j * 29;
    for (const sign of [1, -1]) {
      path(
        [
          [320 + a, 258],
          [320 + a + sign * 280, 394]
        ],
        gridLine,
        0.65
      );
    }
  }

  const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 225);
  shadow.addColorStop(0, light ? 'rgba(17, 36, 61, 0.35)' : 'rgba(2, 5, 11, 0.92)');
  shadow.addColorStop(1, 'rgba(3, 7, 15, 0)');
  ctx.save();
  ctx.translate(320, 363);
  ctx.scale(1, 0.46);
  ctx.fillStyle = shadow;
  ctx.fillRect(-225, -225, 450, 450);
  ctx.restore();

  const cyan = '#5ec2e6';
  const gold = '#e5c16c';

  // Scenario views (0 = Web Platform, 1 = AI Agent, 2 = CRM Workflow)
  if (mode >= 0) {
    const point = (x, y, z) => project(x, y, z + Math.sin(t / 1500) * 3);
    if (mode === 0) {
      const windowFace = (depth, fill) =>
        path(
          [point(-190, depth, 125), point(190, depth, 125), point(190, depth, -125), point(-190, depth, -125)],
          gold,
          2,
          fill
        );
      windowFace(12, '#263950');
      windowFace(0, '#121e30');
      const panel = (left, top, right, bottom, fill) =>
        path(
          [point(left, -2, top), point(right, -2, top), point(right, -2, bottom), point(left, -2, bottom)],
          null,
          0,
          fill
        );
      panel(-189, 124, 189, 98, '#34465d');
      for (let i = 0; i < 3; i++) panel(-174 + i * 16, 115, -166 + i * 16, 107, gold);
      panel(-165, 72, 24, 56, gold);
      panel(-165, 38, -14, 29, '#7e96a9');
      panel(-165, 15, -48, 7, '#7e96a9');
      panel(-165, -30, -63, -56, cyan);
      panel(54, 71, 161, -84, '#294c5e');
    } else if (mode === 1) {
      const nodes = Array.from({ length: 12 }, (_, i) => {
        const angle = (i * Math.PI) / 6 + t / 8000;
        return point(170 * Math.cos(angle), 140 * Math.sin(angle), i % 2 ? 75 : -75);
      });
      const center = point(0, 0, 0);
      nodes.forEach((node, i) => {
        path([node, nodes[(i + 1) % 12], center, node], i % 2 ? gold : cyan, 1.5);
      });
      for (const [i, node] of [...nodes, center].entries()) {
        const radius = i === 12 ? 32 : 11;
        ctx.beginPath();
        ctx.arc(...node, radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient(node[0] - radius, node[1] - radius, node[0] + radius, node[1] + radius, [
          cyan,
          '#1a5262',
          '#102134'
        ]);
        ctx.fill();
        ctx.strokeStyle = gold;
        ctx.stroke();
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const left = -200 + i * 140;
        const right = left + 110;
        const top = -35 + i * 57;
        const bottom = -140;
        const face = (corners, color) =>
          path(
            corners.map((v) => point(...v)),
            gold,
            1.4,
            color
          );
        face(
          [
            [left, -48, top],
            [right, -48, top],
            [right, 48, top],
            [left, 48, top]
          ],
          '#446c7c'
        );
        face(
          [
            [right, -48, top],
            [right, 48, top],
            [right, 48, bottom],
            [right, -48, bottom]
          ],
          '#132234'
        );
        face(
          [
            [left, 48, top],
            [right, 48, top],
            [right, 48, bottom],
            [left, 48, bottom]
          ],
          '#1e374a'
        );
        for (let row = 0; row <= i; row++) {
          path([point(left + 16, 49, top - 18 - row * 22), point(right - 16, 49, top - 18 - row * 22)], cyan, 3);
        }
      }
    }
    return;
  }

  // Primary A² 3-Layer Orthographic Stack Assembly
  const distance = 94 + spread;
  const active = 1;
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
      for (const x of [-105, 105]) {
        for (const y of [-105, 105]) {
          const a = plane(x, y, -distance);
          const b = plane(x, y, -14);
          path([a, b], 'rgba(94, 194, 230, 0.14)', 12);
          path([a, b], '#24b4d8', 1.5);
          const phase = (t * 0.00036 + (x + y) * 0.003 + 2) % 1;
          path(
            [phase, Math.min(1, phase + 0.15)].map((u) => plane(x, y, -distance + u * (distance - 14))),
            '#cefcff',
            3
          );
        }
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

    const face = gradient(132 + turn * 150, 135, 465, 325, ['#394a5b', '#152537', '#071323', '#24374a', '#091927']);
    path(plate(w, 0), rim, 2.3, face);
    path(plate(w - 6, 0), 'rgba(220, 234, 255, 0.36)', 0.8, 'rgba(16, 32, 54, 0.16)');
    path(
      plate(w - 12, 0),
      i === active ? 'rgba(117, 236, 255, 0.58)' : 'rgba(237, 207, 134, 0.25)',
      1,
      'rgba(3, 16, 28, 0.22)'
    );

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
          j % 3 ? 'rgba(113, 153, 179, 0.32)' : accent + 'aa',
          j % 3 ? 0.8 : 1.4
        );
        path([xy(x - 2, w - 20), xy(x + 2, w - 20)], accent, 2);
      }
      for (let j = 0; j < 3; j++) path([xy(78 + j * 8, 110), xy(78 + j * 8, 98)], 'rgba(176, 190, 214, 0.5)', 2);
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
