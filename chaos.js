// Two double pendulums that start almost the same way, and how far apart they drift.
// Both have two 1 m arms, equal weights at the joint and the tip, and no friction.

const GRAVITY = 9.81;
const STEP = 0.001; // seconds
const RUN_SECONDS = 30;
const TRAIL_SECONDS = 1.6;
const START = [120, -20]; // angles of the two arms, in degrees from hanging straight down
const RADIANS = Math.PI / 180;

const $ = (id) => document.getElementById(id);
const canvas = $('pendulums');
const pen = canvas.getContext('2d');

// The physics. A state is [angle 1, angle 2, speed 1, speed 2].

/** How fast each part of the state is changing: the equations of motion. */
function change([a, b, va, vb]) {
  const d = a - b;
  const shared = 3 - Math.cos(2 * d);
  return [
    va,
    vb,
    (-3 * GRAVITY * Math.sin(a) -
      GRAVITY * Math.sin(a - 2 * b) -
      2 * Math.sin(d) * (vb * vb + va * va * Math.cos(d))) /
      shared,
    (2 * Math.sin(d) * (2 * va * va + 2 * GRAVITY * Math.cos(a) + vb * vb * Math.cos(d))) / shared,
  ];
}

/** Move a state forward by one STEP, with the fourth-order Runge–Kutta method. */
function advance(state) {
  const ahead = (slope, time) => state.map((value, i) => value + time * slope[i]);
  const k1 = change(state);
  const k2 = change(ahead(k1, STEP / 2));
  const k3 = change(ahead(k2, STEP / 2));
  const k4 = change(ahead(k3, STEP));
  return state.map((value, i) => value + (STEP / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}

/** Where the joint and the tip are, in metres from the pivot. Down is positive. */
function positions([a, b]) {
  const joint = [Math.sin(a), Math.cos(a)];
  return { joint, tip: [joint[0] + Math.sin(b), joint[1] + Math.cos(b)] };
}

// The simulation.

let pendulums, trails, gaps, steps;
let running = true;
let timeDue = 0;
let lastTime;

const seconds = () => steps * STEP;
const isDone = () => seconds() >= RUN_SECONDS;

function simulate(count) {
  for (let i = 0; i < count && !isDone(); i++) {
    pendulums = pendulums.map(advance);
    steps++;
    if (steps % 10 === 0) record();
  }
}

/** Remember the tips for the trails, and the distance between them for the chart. */
function record() {
  const tips = pendulums.map((state) => positions(state).tip);
  tips.forEach((tip, i) => {
    trails[i].push(tip);
    if (trails[i].length > TRAIL_SECONDS / (10 * STEP)) trails[i].shift();
  });
  gaps.push({ time: seconds(), metres: Math.hypot(tips[0][0] - tips[1][0], tips[0][1] - tips[1][1]) });
}

// Drawing.

const SCALE = canvas.width / 4.2; // the arms reach 2 m each way
const toCanvas = ([x, y]) => [canvas.width / 2 + x * SCALE, canvas.height - (2.08 - y) * SCALE];

function drawPendulums() {
  pen.clearRect(0, 0, canvas.width, canvas.height);
  const style = getComputedStyle(canvas);

  pendulums.forEach((state, i) => {
    const colour = style.getPropertyValue(i === 0 ? '--ink' : '--other').trim();
    // The first is drawn wider, so it still shows while the second is on top of it.
    const width = i === 0 ? 9 : 4;
    pen.strokeStyle = colour;
    pen.fillStyle = colour;

    const trail = trails[i].map(toCanvas);
    pen.lineCap = 'butt';
    pen.lineWidth = width / 2;
    for (let j = 1; j < trail.length; j++) {
      pen.globalAlpha = (j / trail.length) ** 2 * 0.7;
      pen.beginPath();
      pen.moveTo(...trail[j - 1]);
      pen.lineTo(...trail[j]);
      pen.stroke();
    }
    pen.globalAlpha = 1;

    const { joint, tip } = positions(state);
    pen.lineCap = 'round';
    pen.lineWidth = width;
    pen.beginPath();
    for (const point of [[0, 0], joint, tip]) pen.lineTo(...toCanvas(point));
    pen.stroke();
    for (const point of [joint, tip]) {
      pen.beginPath();
      pen.arc(...toCanvas(point), 11 + width, 0, 2 * Math.PI);
      pen.fill();
    }
  });
}

// The chart: time across, distance between the tips up, on a log scale from 1 µm to 10 m.

const CHART_WIDTH = 535; // the rest of the 600 is for the labels
const chartX = (time) => (time / RUN_SECONDS) * CHART_WIDTH;
const chartY = (metres) => 20 * (1 - Math.log10(Math.max(metres, 1e-9)));

function drawChartFrame() {
  const text = (x, y, anchor, words) => `<text x="${x}" y="${y}" text-anchor="${anchor}">${words}</text>`;
  const across = [0, 10, 20, 30].map((time) =>
    text(chartX(time), 166, time === 0 ? 'start' : time === 30 ? 'end' : 'middle', `${time} s`),
  );
  const up = [[1e-6, '1 µm'], [1e-3, '1 mm'], [1, '1 m']].map(
    ([metres, words]) =>
      `<line x2="${CHART_WIDTH}" y1="${chartY(metres)}" y2="${chartY(metres)}" />` + text(600, chartY(metres) + 5, 'end', words),
  );
  $('axes').innerHTML = [...across, ...up].join('');
}

function formatDistance(metres) {
  if (metres >= 1) return `${metres.toFixed(2)} m`;
  if (metres >= 0.01) return `${(metres * 100).toFixed(1)} cm`;
  if (metres >= 0.0001) return `${(metres * 1000).toFixed(2)} mm`;
  return `${(metres * 1e6).toFixed(1)} µm`;
}

function show() {
  drawPendulums();
  $('time').textContent = `${seconds().toFixed(1)} s`;
  $('gap').textContent = formatDistance(gaps.at(-1).metres);
  $('line').setAttribute(
    'points',
    gaps.map(({ time, metres }) => `${chartX(time).toFixed(1)},${chartY(metres).toFixed(1)}`).join(' '),
  );
  $('toggle').disabled = isDone();
  $('toggle').textContent = isDone() ? 'Done' : running ? 'Pause' : 'Continue';
}

/** One animation frame, in real time: a second on screen is a second for the pendulums. */
function frame(time) {
  if (running && !isDone()) {
    timeDue += Math.min(0.1, (time - (lastTime ?? time)) / 1000);
    const count = Math.floor(timeDue / STEP);
    timeDue -= count * STEP;
    simulate(count);
    show();
  }
  lastTime = time;
  requestAnimationFrame(frame);
}

function restart() {
  const difference = Number($('difference').value);
  pendulums = [0, difference].map((extra) => [(START[0] + extra) * RADIANS, START[1] * RADIANS, 0, 0]);
  trails = [[], []];
  gaps = [];
  steps = 0;
  timeDue = 0;
  running = true;
  record();
  // For people who have animations turned off, go straight to the end.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) simulate(RUN_SECONDS / STEP);
  show();
}

$('restart').addEventListener('click', restart);
$('difference').addEventListener('change', restart);
$('toggle').addEventListener('click', () => {
  running = !running;
  show();
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', drawPendulums);

drawChartFrame();
restart();
requestAnimationFrame(frame);
