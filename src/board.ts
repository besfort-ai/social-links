// The board of dots behind the name. At rest it is a still halftone pattern. The dots make room
// for the pointer, and when you point at a link they gather into its icon. It draws only while
// something moves, and it does nothing on its own for people who prefer less motion.

type Shape = Uint8ClampedArray; // how much of each cell the icon covers, 0 to 255

const ICON_CELLS = 28; // an icon is this many dots wide
const STEP = 1 / 120; // seconds per simulation step
const REST_AFTER = 2.6; // seconds until the pattern stands still again

/** Turns an inline 24 x 24 icon into one value per dot. */
function readShape(icon: SVGSVGElement): Shape {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = ICON_CELLS;
  const pen = canvas.getContext('2d')!;
  pen.scale(ICON_CELLS / 24, ICON_CELLS / 24);
  pen.lineWidth = Number(icon.getAttribute('stroke-width') ?? 0);
  for (const { attributes } of icon.querySelectorAll('path')) {
    const path = new Path2D(attributes.getNamedItem('d')!.value);
    if (pen.lineWidth && icon.hasAttribute('stroke')) pen.stroke(path);
    else pen.fill(path);
  }
  const { data } = pen.getImageData(0, 0, ICON_CELLS, ICON_CELLS);
  return data.filter((_, i) => i % 4 === 3);
}

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

export function startBoard(canvas: HTMLCanvasElement, text: HTMLElement, links: HTMLAnchorElement[]) {
  const panel = canvas.parentElement!;
  const pen = canvas.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const shapes = new Map(links.map((link) => [link, readShape(link.querySelector('svg')!)]));

  let cell = 10;
  let columns = 0;
  let rows = 0;
  let iconColumn = 0;
  let iconRow = 0;
  let quiet = new Float32Array(); // 1 where dots may show, 0 behind the text
  // Per dot: size and its speed, distance from home and its speed.
  let size = new Float32Array();
  let sizeSpeed = new Float32Array();
  let x = new Float32Array();
  let y = new Float32Array();
  let xSpeed = new Float32Array();
  let ySpeed = new Float32Array();

  let shape: Shape | undefined;
  let before: Shape | undefined; // what a dot shows until the change reaches it
  let shapeAge = 9; // seconds since the shape changed, so that the change can travel over the board
  let origin = { x: 0, y: 0 }; // where the change starts
  let pointer: { x: number; y: number } | undefined;
  const rings: { x: number; y: number; age: number }[] = [];
  let phase = 0; // position of the wave pattern
  let energy = 0; // 1 right after something happened, 0 at rest
  let frame = 0;
  let last = 0;

  function layout() {
    const box = panel.getBoundingClientRect();
    const { width, height } = box;
    const words = text.getBoundingClientRect();
    const textTop = words.top - box.top;
    const textRight = words.right - box.left;
    const nameTop = text.querySelector('h1')!.getBoundingClientRect().top - box.top;

    // The icon is as big as it can be without touching the text or the edges. Above the logo it stands
    // in the middle. Where it is bigger beside the logo, it moves to the right, but stays above the name.
    const wide = height > 480;
    const logo = text.querySelector('svg')!.getBoundingClientRect();
    const logoRight = logo.right - box.left;
    const gap = wide ? 28 : 16;
    /** The first column or row of the icon between two edges, near the wanted place. */
    const fit = (from: number, to: number, wanted: number) => {
      const first = Math.ceil(from / cell + 0.5);
      const latest = Math.floor(to / cell - ICON_CELLS + 0.5);
      return first <= latest ? Math.min(latest, Math.max(first, Math.round(wanted / cell + 0.5))) : undefined;
    };
    const place = () => {
      const iconSize = ICON_CELLS * cell;
      const middle = (width - iconSize) / 2;
      const above = fit(gap, textTop - gap, (textTop - iconSize) / 2);
      const center = fit(gap, width - gap, middle);
      if (wide && above !== undefined && center !== undefined) return { column: center, row: above };
      const beside = fit(gap, nameTop - gap / 2, (nameTop - iconSize) / 2);
      const right = fit(logoRight + gap, width - gap, wide ? middle : width);
      if (beside !== undefined && right !== undefined) return { column: right, row: beside };
      return undefined;
    };
    cell = wide ? Math.max(9, Math.min(width, height) / 48) : 5;
    let spot = place();
    for (; !spot && cell > 3; spot = place()) cell -= 0.1;
    iconColumn = spot?.column ?? -ICON_CELLS; // no room at all: the dots only rest
    iconRow = spot?.row ?? -ICON_CELLS;
    columns = Math.ceil(width / cell) + 1;
    rows = Math.ceil(height / cell) + 1;

    const count = columns * rows;
    quiet = new Float32Array(count);
    size = new Float32Array(count);
    sizeSpeed = new Float32Array(count);
    x = new Float32Array(count);
    y = new Float32Array(count);
    xSpeed = new Float32Array(count);
    ySpeed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const px = (i % columns) * cell;
      const py = Math.floor(i / columns) * cell;
      const above = smooth(textTop - cell, textTop - cell * 7, py);
      const beside = wide ? 0 : smooth(textRight + cell, textRight + cell * 7, px);
      quiet[i] = Math.max(above, beside);
    }
    const scale = Math.min(2, devicePixelRatio);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    pen.fillStyle = getComputedStyle(canvas).color;
    for (let i = 0; i < count; i++) size[i] = target(i);
    draw();
  }

  /** The size a dot wants to have, as a share of half a cell. */
  function target(i: number): number {
    const column = i % columns;
    const row = Math.floor(i / columns);
    const visible = quiet[i]!;
    const arrived = shapeAge * 1500 > Math.hypot(column * cell - origin.x, row * cell - origin.y);
    const icon = arrived ? shape : before;
    if (icon) {
      const inside = column - iconColumn;
      const below = row - iconRow;
      const covered =
        inside >= 0 && inside < ICON_CELLS && below >= 0 && below < ICON_CELLS
          ? icon[below * ICON_CELLS + inside]! / 255
          : 0;
      return Math.max(0.13 * visible, Math.sqrt(covered) * 0.98);
    }
    const u = column / 11;
    const v = row / 11;
    const wave = Math.sin(u * 1.3 + Math.sin(v * 1.1 + phase) * 1.5 + phase * 0.7) + Math.sin(v * 1.7 - u * 0.6 - phase);
    return visible * (0.13 + 0.72 * smooth(-0.5, 2, wave));
  }

  function step() {
    shapeAge += STEP;
    energy = Math.max(0, energy - STEP / REST_AFTER);
    phase += STEP * 1.5 * smooth(0, 0.6, energy);
    for (const ring of rings) ring.age += STEP;
    while (rings[0] && rings[0].age > 1.2) rings.shift();

    let moving = energy > 0 || rings.length > 0 || shapeAge < 1;
    for (let i = 0; i < size.length; i++) {
      const px = (i % columns) * cell;
      const py = Math.floor(i / columns) * cell;
      let pushX = 0;
      let pushY = 0;
      let grow = 0;
      if (pointer && !shape) {
        const dx = px - pointer.x;
        const dy = py - pointer.y;
        const far = Math.hypot(dx, dy) || 1;
        const reach = cell * 9;
        if (far < reach) {
          const force = (1 - far / reach) ** 2;
          pushX = (dx / far) * force * cell * 2.4;
          pushY = (dy / far) * force * cell * 2.4;
          grow = force * 0.5 * quiet[i]!;
        }
      }
      for (const ring of rings) {
        const dx = px - ring.x;
        const dy = py - ring.y;
        const far = Math.hypot(dx, dy) || 1;
        const force = Math.exp(-(((far - ring.age * 620) / (cell * 3)) ** 2)) * (1 - ring.age / 1.2);
        pushX += (dx / far) * force * cell * 1.6;
        pushY += (dy / far) * force * cell * 1.6;
        grow += force * 0.35 * quiet[i]!;
      }
      sizeSpeed[i]! += ((target(i) + grow - size[i]!) * 260 - sizeSpeed[i]! * 21) * STEP;
      xSpeed[i]! += ((pushX - x[i]!) * 200 - xSpeed[i]! * 17) * STEP;
      ySpeed[i]! += ((pushY - y[i]!) * 200 - ySpeed[i]! * 17) * STEP;
      size[i]! += sizeSpeed[i]! * STEP;
      x[i]! += xSpeed[i]! * STEP;
      y[i]! += ySpeed[i]! * STEP;
      moving ||= Math.abs(sizeSpeed[i]!) > 0.02 || Math.abs(xSpeed[i]!) + Math.abs(ySpeed[i]!) > 0.5;
    }
    return moving;
  }

  function draw() {
    pen.clearRect(0, 0, columns * cell, rows * cell);
    pen.beginPath();
    for (let i = 0; i < size.length; i++) {
      const radius = Math.min(1.15, size[i]!) * cell * 0.5;
      if (radius < 0.2) continue;
      const px = (i % columns) * cell + x[i]!;
      const py = Math.floor(i / columns) * cell + y[i]!;
      pen.moveTo(px + radius, py);
      pen.arc(px, py, radius, 0, 7);
    }
    pen.fill();
  }

  function tick(now: number) {
    let time = Math.min(0.05, (now - last) / 1000);
    last = now;
    let moving = true;
    for (; time > 0; time -= STEP) moving = step();
    draw();
    frame = moving ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (calm.matches) {
      shapeAge = 9;
      for (let i = 0; i < size.length; i++) size[i] = target(i);
      draw();
      return;
    }
    energy = 1;
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function show(link?: HTMLAnchorElement) {
    const next = link && shapes.get(link);
    if (next === shape) return;
    before = shape;
    shape = next;
    shapeAge = 0;
    if (link) {
      const from = link.getBoundingClientRect();
      const box = panel.getBoundingClientRect();
      origin = {
        x: Math.min(box.width, Math.max(0, from.left - box.left)),
        y: Math.min(box.height, Math.max(0, from.top + from.height / 2 - box.top)),
      };
    }
    wake();
  }

  function ring(at: { x: number; y: number }) {
    if (!calm.matches) rings.push({ ...at, age: 0 });
    wake();
  }

  const inPanel = (event: PointerEvent) => {
    const box = panel.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  panel.addEventListener('pointermove', (event) => {
    if (calm.matches) return;
    pointer = inPanel(event);
    wake();
  });
  panel.addEventListener('pointerdown', (event) => ring(inPanel(event)));
  for (const type of ['pointerleave', 'pointerup', 'pointercancel'] as const)
    panel.addEventListener(type, (event) => {
      if (type === 'pointerleave' || event.pointerType !== 'mouse') pointer = undefined;
    });

  // Another theme, other dots.
  const recolor = () => {
    pen.fillStyle = getComputedStyle(canvas).color;
    draw();
  };
  new MutationObserver(recolor).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', recolor);

  new ResizeObserver(layout).observe(panel);
  layout();

  return { show, ring, calm: () => calm.matches };
}
