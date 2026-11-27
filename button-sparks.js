const motion = matchMedia('(prefers-reduced-motion: reduce)');
const ns = 'http://www.w3.org/2000/svg';
const sparkDesigns = [
  { x: '-10px', y: '-12px', size: 19, color: '#E9C77E', delay: 0, duration: 1200 },
  { x: '13px', y: '-9px', size: 3, color: '#FFF8E7', delay: 230, duration: 800 },
  { x: 'calc(100% - 10px)', y: '-15px', size: 23, color: '#FFE8B5', delay: 450, duration: 1400 },
  { x: 'calc(100% + 5px)', y: '10px', size: 5, color: '#E9C77E', delay: 720, duration: 900 },
  { x: 'calc(100% - 23px)', y: 'calc(100% - 5px)', size: 15, color: '#FFF8E7', delay: 930, duration: 1100 },
  { x: '8px', y: 'calc(100% + 3px)', size: 4, color: '#FFE8B5', delay: 1190, duration: 850 },
];

function makeSpark({ x, y, size, color }) {
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.classList.add('spark');
  for (const [name, value] of Object.entries({ x, y, size: size + 'px', gold: color })) {
    svg.style.setProperty('--' + name, value);
  }

  const shape = document.createElementNS(ns, size < 6 ? 'circle' : 'path');
  if (size < 6) {
    shape.setAttribute('cx', '8');
    shape.setAttribute('cy', '8');
    shape.setAttribute('r', '6.5');
  } else {
    shape.setAttribute('d', 'M8 0 Q9 7 16 8 Q9 9 8 16 Q7 9 0 8 Q7 7 8 0Z');
  }
  svg.append(shape);
  return svg;
}

const buttonAccents = {
  "sparks": {
    "classes": "accent",
    "paths": [
      "M9 3c.6 4 2 5.4 6 6-4 .6-5.4 2-6 6-.6-4-2-5.4-6-6 4-.6 5.4-2 6-6Z",
      "M17.5 12.5c.3 2.2 1.3 3.2 3.5 3.5-2.2.3-3.2 1.3-3.5 3.5-.3-2.2-1.3-3.2-3.5-3.5 2.2-.3 3.2-1.3 3.5-3.5ZM18 4v3m-1.5-1.5h3"
    ]
  },
  "sprig": {
    "classes": "accent sprig",
    "paths": [
      "m4 20 15-15M8 16l-3-5m3 5 6 1m-3-4-2-6m2 6 6 1m-3-4-1-6m1 6 6 1m-3-4 .3-4m-.3 4h4"
    ]
  },
  "snow": {
    "classes": "accent snow",
    "paths": [
      "M9 3v16M2 7l14 8M2 15l14-8M6.5 4.5 9 7l2.5-2.5m-5 13L9 15l2.5 2.5M3 10l3-1-.5-3m7 10-.5-3 3-1M5.5 16l.5-3-3-1m12-2-3-1 .5-3M19 14v7m-3-5.25 6 3.5m-6 0 6-3.5"
    ]
  },
  "bells": {
    "classes": "accent",
    "paths": [
      "M14 7c0-1.7 1.2-3 3-3s3 1.3 3 3v2.5c0 1.2.5 2 1.5 2.5h-6m3 2c-.4.4-.9.6-1.5.6M7 7.5l.3-1.2M3 17c1.1-.8 1.8-1.7 2-3.2l.4-2.4a4 4 0 0 1 7.9 1.3l-.4 2.4c-.2 1.4.1 2.6 1 3.7L3 17Zm4 2.6a1.8 1.8 0 0 0 2.6.4"
    ]
  }
};

function addButtonAccent(button, variant, index = 0) {
  const { classes, paths } = buttonAccents[variant];
  const icon = document.createElementNS(ns, 'svg');
  icon.setAttribute('class', classes);
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  for (const data of paths) {
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', data);
    icon.append(path);
  }
  button.prepend(icon);
  const ambient = document.createElement('span');
  const hover = document.createElement('span');
  for (const layer of [ambient, hover]) {
    layer.className = 'spark-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.append(...sparkDesigns.map(makeSpark));
  }
  button.append(ambient, hover);

  function flash(layer, indices, delayScale = 1) {
    if (motion.matches || document.hidden) return;
    for (const index of indices) {
      const spark = layer.children[index];
      const { delay, duration, color } = sparkDesigns[index];
      const highlighted = layer === hover;
      spark.style.setProperty('--gold', highlighted ? '#B97813' : color);
      const glow = highlighted ? 'drop-shadow(0 0 5px #E9C77E)' : `drop-shadow(0 0 3px ${color})`;
      spark.getAnimations().forEach(animation => animation.cancel());
      spark.animate([
        { opacity: 0, transform: 'scale(.65)', filter: 'drop-shadow(0 0 0 transparent)' },
        { opacity: 1, transform: highlighted ? 'scale(1.2)' : 'scale(1.1)', filter: glow, offset: .43 },
        { opacity: 0, transform: 'scale(.92)', filter: 'drop-shadow(0 0 0 transparent)' },
      ], { duration, delay: delay * delayScale, easing: 'ease-in-out' });
    }
  }

  button.addEventListener('pointerenter', () => flash(hover, [0, 2, 4], .32));
  button.addEventListener('focus', () => {
    if (button.matches(':focus-visible')) flash(hover, [0, 2, 4], .32);
  });

  let timer;
  function cycle() {
    flash(ambient, [0, 1, 2, 3, 4, 5]);
    timer = setTimeout(cycle, 6040 + index * 300);
  }

  function stop() {
    clearTimeout(timer);
    for (const layer of [ambient, hover]) {
      layer.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    }
  }

  function updateMotion() {
    stop();
    if (!motion.matches && !document.hidden) {
      timer = setTimeout(cycle, 350 + index * 480);
    }
  }

  motion.addEventListener('change', updateMotion);
  document.addEventListener('visibilitychange', updateMotion);
  updateMotion();

  return () => {
    stop();
    motion.removeEventListener('change', updateMotion);
    document.removeEventListener('visibilitychange', updateMotion);
  };
}

document.querySelectorAll('.post-toggle[data-decoration]').forEach((button, index) => {
  addButtonAccent(button, button.dataset.decoration, index);
});
