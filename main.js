/* ═══════════════════════════════════════
   DATA
═══════════════════════════════════════ */
const DATA = {
  months: [
    "T1",
    "T2",
    "T3",
    "T4",
    "T5",
    "T6",
    "T7",
    "T8",
    "T9",
    "T10",
    "T11",
    "T12",
  ],

  b2c: [120, 180, 145, 210, 260, 230, 300, 270, 310, 285, 340, 420],
  done: [30, 45, 38, 52, 60, 55, 70, 65, 72, 68, 80, 95],

  stats: [
    { label: "Tổng số đơn hàng", value: 1284, delta: "+12.4%", dir: "up" },
    { label: "Đang xử lý", value: 238, delta: "+5.1%", dir: "up" },
    { label: "Sẵn sàng giao", value: 412, delta: "−2.3%", dir: "down" },
    { label: "Đã giao hàng", value: 589, delta: "+18.7%", dir: "up" },
    { label: "Tỷ lệ FHR", value: 96, delta: "+3.2%", dir: "up", suffix: "%" },
  ],

  issues: {
    total: 47,
    rows: [
      { label: "Hết hàng", color: "var(--yellow)", pct: 38 },
      { label: "Đã hủy", color: "var(--blue)", pct: 29 },
      { label: "Phát thành công", color: "var(--red)", pct: 33 },
    ],
  },

  costs: [
    { name: "Lưu kho", value: 42.5, max: 100 },
    { name: "Đóng gói", value: 31.2, max: 100 },
    { name: "Vận chuyển", value: 87.4, max: 100 },
    { name: "Hoàn trả", value: 18.9, max: 100 },
    { name: "Phụ phí khác", value: 11.3, max: 100 },
  ],
};

/* ═══════════════════════════════════════
   STATE
═══════════════════════════════════════ */
let currentSeg = "both";

/* ═══════════════════════════════════════
   STAT CARDS
═══════════════════════════════════════ */
function renderStats() {
  const row = document.getElementById("statsRow");
  row.innerHTML = DATA.stats
    .map(
      (s) => `
    <div class="stat-card">
      <div class="stat-label">${s.label}</div>
      <div class="stat-value" data-target="${s.value}" data-suffix="${s.suffix || ""}">0</div>
      <div class="stat-delta ${s.dir}">
        <span class="arrow">${s.dir === "up" ? "↑" : "↓"}</span> ${s.delta}
      </div>
    </div>
  `,
    )
    .join("");
}

/* ═══════════════════════════════════════
   BAR CHART  (với gridlines + tooltip)
═══════════════════════════════════════ */
const COLOR_B2C = "#4f6ef7";
const COLOR_DONE = "#6b7280";

function renderBars() {
  const isBoth = currentSeg === "both";
  const allMax = isBoth
    ? Math.max(...DATA.b2c, ...DATA.done)
    : Math.max(...(currentSeg === "b2c" ? DATA.b2c : DATA.done));

  const step = Math.ceil(allMax / 4 / 10) * 10 || 10;
  const lines = [step * 4, step * 3, step * 2, step];

  const chart = document.getElementById("barChart");

  const gridHTML = `
    <div class="gridlines">
      ${lines.map((v) => `<div class="gridline"><span>${v}</span></div>`).join("")}
      <div class="gridline"><span>0</span></div>
    </div>`;

  const barsHTML = DATA.months
    .map((m, i) => {
      if (isBoth) {
        const hB = ((DATA.b2c[i] / allMax) * 100).toFixed(1);
        const hD = ((DATA.done[i] / allMax) * 100).toFixed(1);
        return `
        <div class="bar-group">
          <div class="bar-wrap">
            <div class="bar bar-b2c"  style="height:0" data-h="${hB}">
              <div class="bar-tooltip">B2C: ${DATA.b2c[i]}</div>
            </div>
            <div class="bar bar-done" style="height:0" data-h="${hD}">
              <div class="bar-tooltip">Hoàn: ${DATA.done[i]}</div>
            </div>
          </div>
          <div class="bar-label">${m}</div>
        </div>`;
      } else {
        const activeData = currentSeg === "b2c" ? DATA.b2c : DATA.done;
        const activeLabel = currentSeg === "b2c" ? "B2C" : "Hoàn";
        const cls = currentSeg === "b2c" ? "bar-b2c" : "bar-done";
        const h = ((activeData[i] / allMax) * 100).toFixed(1);
        return `
        <div class="bar-group">
          <div class="bar-wrap">
            <div class="bar ${cls}" style="height:0;width:60%" data-h="${h}">
              <div class="bar-tooltip">${activeLabel}: ${activeData[i]}</div>
            </div>
          </div>
          <div class="bar-label">${m}</div>
        </div>`;
      }
    })
    .join("");

  chart.innerHTML = gridHTML + barsHTML;

  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      chart.querySelectorAll(".bar").forEach((b) => {
        b.style.transition = "height .6s cubic-bezier(.34,1.56,.64,1)";
        b.style.height = b.dataset.h + "%";
      });
    }),
  );
}

function setSeg(btn, seg) {
  document
    .querySelectorAll(".seg-btn")
    .forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  currentSeg = seg;
  renderBars();
}

/* ═══════════════════════════════════════
   COST BARS
═══════════════════════════════════════ */
function renderCosts() {
  const maxVal = Math.max(...DATA.costs.map((c) => c.value));
  const el = document.getElementById("costBars");
  el.innerHTML = DATA.costs
    .map(
      (c) => `
    <div class="cost-row">
      <div class="cost-name">${c.name}</div>
      <div class="cost-track">
        <div class="cost-fill" style="width:0" data-w="${((c.value / maxVal) * 100).toFixed(1)}%"></div>
      </div>
      <div class="cost-val">${c.value}M</div>
    </div>
  `,
    )
    .join("");

  requestAnimationFrame(() => {
    el.querySelectorAll(".cost-fill").forEach((f) => {
      f.style.transition = "width .9s cubic-bezier(.34,1.56,.64,1)";
      f.style.width = f.dataset.w;
    });
  });
}

/* ═══════════════════════════════════════
   COUNTER ANIMATION
═══════════════════════════════════════ */
function animateCounters() {
  document.querySelectorAll("[data-target]").forEach((el) => {
    const target = +el.dataset.target;
    const suffix = el.dataset.suffix || "";
    let cur = 0;
    const step = target / 50;
    const t = setInterval(() => {
      cur = Math.min(cur + step, target);
      el.textContent = Math.round(cur) + suffix;
      if (cur >= target) clearInterval(t);
    }, 25);
  });
}

/* ═══════════════════════════════════════
   DONUT CHART
═══════════════════════════════════════ */
function renderIssues() {
  const { total, rows } = DATA.issues;

  // Build issue rows HTML
  document.getElementById("issueRows").innerHTML = rows
    .map(
      (r, i) => `
    <div class="issue-row">
      <div class="issue-left">
        <div class="issue-dot" style="background:${r.color}"></div>
        <span>${r.label}</span>
      </div>
      <div class="issue-pct" id="pct${i}">0%</div>
    </div>
  `,
    )
    .join("");
}

function animateDonut() {
  const { total, rows } = DATA.issues;
  const circ = 2 * Math.PI * 52; // ≈ 327
  const ids = ["donutYellow", "donutBlue", "donutRed"];
  let cumPct = 0;

  rows.forEach(({ pct }, i) => {
    const el = document.getElementById(ids[i]);
    const dash = (circ * pct) / 100;
    const gap = circ - dash;
    const rot = cumPct * 3.6 - 90; // degrees
    el.style.strokeDasharray = `${dash} ${gap}`;
    el.style.strokeDashoffset = "0";
    el.setAttribute("transform", `rotate(${rot} 70 70)`);
    el.style.transition = `stroke-dasharray 1s ${i * 0.15}s ease`;
    cumPct += pct;
  });

  // Counter
  let cur = 0;
  const t = setInterval(() => {
    cur = Math.min(cur + 1, total);
    document.getElementById("issueTotal").textContent = cur;
    if (cur >= total) clearInterval(t);
  }, 30);

  // Pct labels
  rows.forEach((r, i) => {
    document.getElementById("pct" + i).textContent = r.pct + "%";
  });
}

/* ═══════════════════════════════════════
   THEME TOGGLE
═══════════════════════════════════════ */
const ICON_MOON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
</svg>`;

const ICON_SUN = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="12" cy="12" r="5"/>
  <line x1="12" y1="1"  x2="12" y2="3"/>
  <line x1="12" y1="21" x2="12" y2="23"/>
  <line x1="4.22" y1="4.22"   x2="5.64" y2="5.64"/>
  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
  <line x1="1"  y1="12" x2="3"  y2="12"/>
  <line x1="21" y1="12" x2="23" y2="12"/>
  <line x1="4.22" y1="19.78"  x2="5.64" y2="18.36"/>
  <line x1="18.36" y1="5.64"  x2="19.78" y2="4.22"/>
</svg>`;

function toggleTheme() {
  const isLight = document.body.classList.toggle("light");
  localStorage.setItem("theme", isLight ? "light" : "dark");
  updateThemeIcon(isLight);
}

function updateThemeIcon(isLight) {
  document.getElementById("themeBtn").innerHTML = isLight
    ? ICON_MOON
    : ICON_SUN;
}

function initTheme() {
  const saved = localStorage.getItem("theme");
  const preferLight = saved
    ? saved === "light"
    : window.matchMedia("(prefers-color-scheme: light)").matches;
  if (preferLight) document.body.classList.add("light");
  updateThemeIcon(preferLight);
}

function setTime(btn) {
  document
    .querySelectorAll(".time-btn")
    .forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");

  const isRealtime = btn.textContent.trim() === "Thời gian thực";

  if (isRealtime) {
    // Lưu bản đầy đủ nếu chưa lưu
    DATA._b2cFull = DATA._b2cFull || [...DATA.b2c];
    DATA._doneFull = DATA._doneFull || [...DATA.done];
    // Chỉ hiện 3 tháng gần nhất
    DATA.b2c = DATA._b2cFull.slice(-3);
    DATA.done = DATA._doneFull.slice(-3);
    document.querySelector(".card-sub").textContent =
      "3 tháng gần nhất — đang cập nhật";
  } else {
    // Khôi phục cả năm
    if (DATA._b2cFull) DATA.b2c = DATA._b2cFull;
    if (DATA._doneFull) DATA.done = DATA._doneFull;
    document.querySelector(".card-sub").textContent = "Theo dõi qua các tháng";
  }

  renderBars();
}

/* ═══════════════════════════════════════
   INIT
═══════════════════════════════════════ */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderStats();
  renderBars();
  renderCosts();
  renderIssues();
  animateCounters();
  setTimeout(animateDonut, 500);
});
