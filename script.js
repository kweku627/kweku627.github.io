// Hero chart: a rolling-median anomaly detector the visitor can poke at.
(() => {
  const canvas = document.getElementById("chart");
  const status = document.getElementById("chart-status");
  const slider = document.getElementById("sensitivity");
  const ctx = canvas.getContext("2d");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = getComputedStyle(document.documentElement);
  const color = (name) => css.getPropertyValue(name).trim();
  const AQUA = color("--aqua");
  const MARIGOLD = color("--marigold");
  const MIST = color("--mist");

  const COUNT = 140;
  const HALF_WINDOW = 5;
  let series = [];
  let bands = [];
  let selected = -1;
  let progress = reduceMotion ? 1 : 0;

  // Seeded so every visitor starts from the same line.
  function makeSeries() {
    let seed = 627;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    let drift = 0;
    const out = [];
    for (let i = 0; i < COUNT; i++) {
      drift = drift * 0.93 + (random() - 0.5) * 0.05;
      const value = 0.5 + Math.sin(i / 17) * 0.1 + Math.sin(i / 41) * 0.07 + drift + (random() - 0.5) * 0.03;
      out.push(Math.min(0.85, Math.max(0.15, value)));
    }
    out[46] += 0.3;
    out[103] -= 0.27;
    return out;
  }

  const median = (values) => {
    const s = [...values].sort((a, b) => a - b);
    const mid = s.length >> 1;
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  };

  // Expected range: the median of each point's neighbours, plus or minus a
  // tolerance based on how far points normally sit from that median.
  function detect() {
    const mids = series.map((_, i) => {
      const near = [];
      for (let j = Math.max(0, i - HALF_WINDOW); j <= Math.min(COUNT - 1, i + HALF_WINDOW); j++) {
        if (j !== i) near.push(series[j]);
      }
      return median(near);
    });
    const spread = 1.4826 * median(series.map((v, i) => Math.abs(v - mids[i])));
    const reach = spread * (9.5 - Number(slider.value) * 0.75);
    bands = mids.map((mid, i) => ({
      low: mid - reach,
      high: mid + reach,
      flagged: Math.abs(series[i] - mid) > reach,
    }));
    const total = bands.filter((b) => b.flagged).length;
    const text = total === 0 ? "Nothing unusual" : `${total} unusual point${total === 1 ? "" : "s"} found`;
    if (status.textContent !== text) status.textContent = text;
  }

  const xOf = (i) => (i / (COUNT - 1)) * canvas.clientWidth;
  const yOf = (v) => (1 - v) * canvas.clientHeight;

  function draw() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const ratio = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w * progress, h);
    ctx.clip();

    ctx.beginPath();
    bands.forEach((b, i) => ctx.lineTo(xOf(i), yOf(b.high)));
    for (let i = COUNT - 1; i >= 0; i--) ctx.lineTo(xOf(i), yOf(bands[i].low));
    ctx.closePath();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = AQUA;
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.beginPath();
    series.forEach((v, i) => ctx.lineTo(xOf(i), yOf(v)));
    ctx.strokeStyle = AQUA;
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.stroke();

    bands.forEach((b, i) => {
      if (!b.flagged) return;
      const edge = series[i] > b.high ? b.high : b.low;
      ctx.strokeStyle = MARIGOLD;
      ctx.beginPath();
      ctx.moveTo(xOf(i), yOf(edge));
      ctx.lineTo(xOf(i), yOf(series[i]));
      ctx.stroke();
      ctx.fillStyle = MARIGOLD;
      ctx.beginPath();
      ctx.arc(xOf(i), yOf(series[i]), 5.5, 0, Math.PI * 2);
      ctx.fill();
    });

    if (selected >= 0) {
      ctx.strokeStyle = MIST;
      ctx.beginPath();
      ctx.arc(xOf(selected), yOf(series[selected]), 9, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  const update = () => { detect(); draw(); };
  const clamp = (v) => Math.min(0.96, Math.max(0.04, v));

  function pointAt(event) {
    const box = canvas.getBoundingClientRect();
    const i = Math.round(((event.clientX - box.left) / box.width) * (COUNT - 1));
    return {
      i: Math.min(COUNT - 1, Math.max(0, i)),
      value: clamp(1 - (event.clientY - box.top) / box.height),
    };
  }

  // Mouse and pen drag one point. Touch taps, so swiping still scrolls the page.
  let dragging = -1;
  canvas.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch" || event.button !== 0) return;
    const p = pointAt(event);
    dragging = p.i;
    series[dragging] = p.value;
    progress = 1;
    canvas.setPointerCapture(event.pointerId);
    update();
  });
  canvas.addEventListener("pointermove", (event) => {
    if (dragging < 0) return;
    series[dragging] = pointAt(event).value;
    update();
  });
  const stop = () => { dragging = -1; };
  canvas.addEventListener("pointerup", stop);
  canvas.addEventListener("pointercancel", stop);
  canvas.addEventListener("click", (event) => {
    if (event.pointerType !== "touch") return;
    const p = pointAt(event);
    series[p.i] = p.value;
    progress = 1;
    update();
  });

  canvas.addEventListener("keydown", (event) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    const lift = { ArrowUp: 0.04, ArrowDown: -0.04 }[event.key];
    if (!move && !lift) return;
    event.preventDefault();
    if (selected < 0) selected = COUNT >> 1;
    else if (move) selected = Math.min(COUNT - 1, Math.max(0, selected + move));
    if (lift) series[selected] = clamp(series[selected] + lift);
    progress = 1;
    update();
  });
  canvas.addEventListener("blur", () => { selected = -1; draw(); });

  slider.addEventListener("input", update);
  document.getElementById("reset").addEventListener("click", () => {
    series = makeSeries();
    slider.value = slider.defaultValue;
    update();
  });
  new ResizeObserver(draw).observe(canvas);

  series = makeSeries();
  update();

  if (!reduceMotion) {
    let start;
    const step = (now) => {
      start ??= now;
      if (progress < 1) {
        progress = Math.min(1, (now - start) / 1400);
        draw();
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  }
})();

// Diagram rails: join the first and last node of any column that has several.
(() => {
  const place = () => {
    document.querySelectorAll(".diagram").forEach((diagram) => {
      const gap = parseFloat(getComputedStyle(diagram).columnGap);
      const cols = diagram.querySelectorAll(".col");
      [cols[0], cols[2]].forEach((col, side) => {
        const nodes = col.querySelectorAll(".node");
        let rail = col.querySelector(".rail");
        if (nodes.length < 2) return;
        if (!rail) {
          rail = document.createElement("i");
          rail.className = "rail";
          col.append(rail);
        }
        const centre = (n) => n.offsetTop + n.offsetHeight / 2;
        const top = centre(nodes[0]);
        rail.style.top = `${top}px`;
        rail.style.height = `${centre(nodes[nodes.length - 1]) - top + 1}px`;
        rail.style[side === 0 ? "right" : "left"] = `${-gap / 2}px`;
      });
    });
  };
  place();
  addEventListener("resize", place);
  document.fonts?.ready.then(place);
})();

// Copy the email address.
document.getElementById("copy").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText("realkweku627@gmail.com");
    button.textContent = "Email copied";
  } catch {
    button.textContent = "Couldn’t copy, select it instead";
  }
  setTimeout(() => { button.textContent = "Copy email"; }, 2500);
});
