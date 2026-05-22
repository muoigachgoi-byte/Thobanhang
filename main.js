// ═══════════════════════════════════════
// MOCK DATA SYSTEM (Đồng bộ mã màu)
// ═══════════════════════════════════════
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
      { label: "Hết hàng kho lẻ", color: "#d4a017", pct: 38 },
      { label: "Đã hủy hoàn trả", color: "#2563eb", pct: 29 },
      { label: "Lỗi định vị trạm", color: "#dc2626", pct: 33 },
    ],
  },

  costs: [
    { name: "Lưu kho MFC", value: 42.5 },
    { name: "Đóng gói bọc hàng", value: 31.2 },
    { name: "Vận chuyển nội đô", value: 87.4 },
    { name: "Hoàn trả / Xử lý", value: 18.9 },
    { name: "Phụ phí hệ thống", value: 11.3 },
  ],
};

const initialInventory = [
  {
    id: 1,
    name: "Son môi MAC Ruby Woo",
    q1: 15,
    q3: 150,
    q10: 85,
    status: "low-stock",
    alert: "Trạm Q1 sắp hết",
  },
  {
    id: 2,
    name: "Áo thun Polo Essential",
    q1: 120,
    q3: 0,
    q10: 45,
    status: "normal",
    alert: "",
  },
  {
    id: 3,
    name: "Tẩy trang L'Oreal 400ml",
    q1: 400,
    q3: 210,
    q10: 180,
    status: "normal",
    alert: "",
  },
  {
    id: 4,
    name: "Kem chống nắng Anessa",
    q1: 5,
    q3: 20,
    q10: 12,
    status: "low-stock",
    alert: "Toàn hệ thống cạn",
  },
];

let liveOrders = [
  {
    id: "TT-8821",
    platform: "TikTok",
    customerLoc: "Quận 1",
    routedTo: "Trạm Q1",
    dist: "1.2km",
    time: "Vừa xong",
  },
  {
    id: "SP-3390",
    platform: "Shopee",
    customerLoc: "Quận 3",
    routedTo: "Trạm Q3",
    dist: "0.8km",
    time: "2 phút trước",
  },
  {
    id: "TT-8820",
    platform: "TikTok",
    customerLoc: "Quận 10",
    routedTo: "Trạm Q10",
    dist: "2.1km",
    time: "5 phút trước",
  },
];

const trackingData = [
  { id: "SP-3390", status: 2 },
  { id: "TT-8820", status: 1 },
  { id: "SP-3388", status: 3 },
];

const steps = [
  "Tiếp nhận lệnh",
  "Lấy hàng khỏi kệ",
  "Đang đóng gói",
  "Shipper đã nhận",
];
let balance = 5420000;
let currentSeg = "both";

// ═══════════════════════════════════════
// RENDER INTERACTION CONTROLLERS
// ═══════════════════════════════════════

function renderStats() {
  const row = document.getElementById("statsRow");
  if (!row) return;
  row.innerHTML = DATA.stats
    .map(
      (s) => `
      <div class="stat-card dashboard-card bg-white p-4 border border-gray-200 rounded-none shadow-[1px_1px_0px_rgba(0,0,0,0.02)]">
        <div class="text-[10px] uppercase tracking-wider card-sub font-bold mb-1">${s.label}</div>
        <div class="text-2xl font-black font-head text-current stat-value" data-target="${s.value}" data-suffix="${s.suffix || ""}">0</div>
        <div class="flex items-center gap-1 text-xs font-semibold mt-1 ${s.dir === "up" ? "text-green-600" : "text-red-500"}">
          <span>${s.dir === "up" ? "↑" : "↓"}</span> ${s.delta}
        </div>
      </div>
    `,
    )
    .join("");
}

function animateCounters() {
  document.querySelectorAll("[data-target]").forEach((el) => {
    const target = +el.dataset.target;
    const suffix = el.dataset.suffix || "";
    let cur = 0;
    const step = target / 30;
    const t = setInterval(() => {
      cur = Math.min(cur + step, target);
      el.textContent = Math.round(cur) + suffix;
      if (cur >= target) clearInterval(t);
    }, 25);
  });
}

function renderInventory() {
  const tbody = document.getElementById("inventory-table-body");
  if (!tbody) return;
  tbody.innerHTML = initialInventory
    .map(
      (item) => `
        <tr class="border-b border-gray-100 hover:bg-gray-50 transition-colors">
            <td class="px-4 py-4 font-medium text-current">${item.name}</td>
            <td class="px-4 py-4 ${item.q1 < 20 ? "text-red-600 font-bold" : ""}">${item.q1}</td>
            <td class="px-4 py-4 ${item.q3 < 20 && item.q3 > 0 ? "text-red-600 font-bold" : ""}">${item.q3 || "-"}</td>
            <td class="px-4 py-4 ${item.q10 < 20 ? "text-red-600 font-bold" : ""}">${item.q10}</td>
            <td class="px-4 py-4">
                ${
                  item.status === "low-stock"
                    ? `<span class="inline-flex items-center gap-1.5 bg-red-50 text-red-700 text-xs font-bold px-2.5 py-1 border border-red-200">
                        <i data-lucide="alert-circle" class="w-3.5 h-3.5"></i> RESTOCK: ${item.alert}
                       </span>`
                    : `<span class="inline-flex items-center gap-1.5 text-gray-500 text-xs font-semibold px-2.5 py-1">
                        <i data-lucide="check-circle" class="w-3.5 h-3.5"></i> Đủ tải
                       </span>`
                }
            </td>
        </tr>
    `,
    )
    .join("");
}

function renderBars() {
  const isBoth = currentSeg === "both";
  const allMax = isBoth
    ? Math.max(...DATA.b2c, ...DATA.done)
    : Math.max(...(currentSeg === "b2c" ? DATA.b2c : DATA.done));

  const step = Math.ceil(allMax / 4 / 10) * 10 || 10;
  const lines = [step * 4, step * 3, step * 2, step];
  const chart = document.getElementById("barChart");
  if (!chart) return;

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
                <div class="bar-tooltip">B2C: ${DATA.b2c[i]} đơn</div>
              </div>
              <div class="bar bar-done" style="height:0" data-h="${hD}">
                <div class="bar-tooltip">Hoàn: ${DATA.done[i]} đơn</div>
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
              <div class="bar ${cls}" style="height:0; width:55%" data-h="${h}">
                <div class="bar-tooltip">${activeLabel}: ${activeData[i]} đơn</div>
              </div>
            </div>
            <div class="bar-label">${m}</div>
          </div>`;
      }
    })
    .join("");

  chart.innerHTML = gridHTML + barsHTML;

  requestAnimationFrame(() => {
    setTimeout(() => {
      chart.querySelectorAll(".bar").forEach((b) => {
        b.style.transition = "height .6s cubic-bezier(.34,1.56,.64,1)";
        b.style.height = b.dataset.h + "%";
      });
    }, 50);
  });
}

function setSeg(btn, seg) {
  document
    .querySelectorAll(".seg-btn")
    .forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  currentSeg = seg;
  renderBars();
}

function renderIssues() {
  const { rows } = DATA.issues;
  const container = document.getElementById("issueRows");
  if (!container) return;

  container.innerHTML = rows
    .map(
      (r, i) => `
      <div class="issue-row flex items-center justify-between p-2.5 bg-gray-50 border border-gray-100 text-xs">
        <div class="flex items-center gap-2">
          <div class="w-2.5 h-2.5 rounded-full" style="background:${r.color}"></div>
          <span class="font-medium text-current">${r.label}</span>
        </div>
        <div class="font-bold text-current font-head" id="pct${i}">0%</div>
      </div>
    `,
    )
    .join("");
}

function animateDonut() {
  const { total, rows } = DATA.issues;
  const circ = 2 * Math.PI * 52;
  const ids = ["donutYellow", "donutBlue", "donutRed"];
  let cumPct = 0;

  rows.forEach(({ pct }, i) => {
    const el = document.getElementById(ids[i]);
    if (!el) return;
    const dash = (circ * pct) / 100;
    const gap = circ - dash;
    const rot = cumPct * 3.6 - 90;

    el.style.strokeDasharray = `${dash} ${gap}`;
    el.style.strokeDashoffset = "0";
    el.setAttribute("transform", `rotate(${rot} 70 70)`);
    cumPct += pct;
  });

  let cur = 0;
  const totalEl = document.getElementById("issueTotal");
  if (totalEl) {
    const t = setInterval(() => {
      cur = Math.min(cur + 1, total);
      totalEl.textContent = cur;
      if (cur >= total) clearInterval(t);
    }, 20);
  }

  rows.forEach((r, i) => {
    const pctLabel = document.getElementById("pct" + i);
    if (pctLabel) pctLabel.textContent = r.pct + "%";
  });
}

function renderCosts() {
  const maxVal = Math.max(...DATA.costs.map((c) => c.value));
  const container = document.getElementById("costBars");
  if (!container) return;

  container.innerHTML = DATA.costs
    .map(
      (c) => `
      <div class="cost-row flex items-center justify-between gap-4 text-xs">
        <div class="cost-name w-28 text-current font-medium truncate">${c.name}</div>
        <div class="cost-track flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
          <div class="cost-fill h-full rounded-full transition-all duration-1000" style="width: 0%" data-w="${((c.value / maxVal) * 100).toFixed(1)}%"></div>
        </div>
        <div class="cost-val w-12 text-right font-bold font-mono text-current">${c.value}M</div>
      </div>
    `,
    )
    .join("");

  requestAnimationFrame(() => {
    setTimeout(() => {
      container.querySelectorAll(".cost-fill").forEach((f) => {
        f.style.width = f.dataset.w;
      });
    }, 100);
  });
}

function renderOrders() {
  const container = document.getElementById("live-orders-container");
  if (!container) return;
  container.innerHTML = liveOrders
    .map(
      (order) => `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-gray-50 border border-gray-200 text-sm animate-fade-in">
            <div class="flex items-center gap-3 mb-2 sm:mb-0">
                <div class="p-1.5 rounded-sm ${order.platform === "TikTok" ? "bg-black text-white" : "bg-orange-500 text-white"}">
                    <i data-lucide="shopping-cart" class="w-4 h-4"></i>
                </div>
                <div>
                    <div class="font-bold text-current">${order.id}</div>
                    <div class="text-xs card-sub">${order.platform} &bull; Khách: ${order.customerLoc}</div>
                </div>
            </div>
            
            <div class="flex items-center gap-2 text-gray-400 hidden sm:flex">
                <div class="h-[1px] w-8 bg-gray-300"></div>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                <div class="h-[1px] w-8 bg-gray-300"></div>
            </div>

            <div class="text-right flex items-center justify-between sm:block border-t border-gray-200 pt-2 sm:border-0 sm:pt-0">
                <div class="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 inline-block border border-blue-100">
                    ${order.routedTo}
                </div>
                <div class="text-xs card-sub mt-1 flex items-center justify-end gap-1">
                    <i data-lucide="map-pin" class="w-3 h-3"></i> Khoảng cách: <span class="font-semibold text-current">${order.dist}</span>
                </div>
            </div>
        </div>
    `,
    )
    .join("");

  lucide.createIcons();
}

function renderTracking() {
  const container = document.getElementById("tracking-container");
  if (!container) return;
  container.innerHTML = trackingData
    .map((task) => {
      const stepsHtml = steps
        .map((stepName, stepIdx) => {
          const isCompleted = stepIdx <= task.status;
          const isCurrent = stepIdx === task.status;

          let innerIcon = "";
          if (isCompleted && !isCurrent) {
            innerIcon = `<i data-lucide="check-circle" class="w-3 h-3"></i>`;
          } else {
            innerIcon = `<div class="w-2 h-2 rounded-full ${isCurrent ? "bg-black animate-pulse dark:bg-white" : "bg-transparent"}"></div>`;
          }

          return `
                <div class="flex flex-col items-center gap-2 w-1/4">
                    <div class="w-6 h-6 rounded-full flex items-center justify-center border-2 z-10 bg-white dark:bg-zinc-800
                        ${isCurrent ? "border-current ring-4 ring-gray-200 dark:ring-zinc-700" : isCompleted ? "border-current bg-black text-white dark:bg-white dark:text-black" : "border-gray-200 text-gray-300"}
                    ">
                        ${innerIcon}
                    </div>
                    <div class="text-[10px] sm:text-xs text-center font-medium ${isCurrent ? "text-current font-bold" : "card-sub"}">
                        ${stepName}
                    </div>
                </div>
            `;
        })
        .join("");

      const progressWidth = (task.status / (steps.length - 1)) * 100;

      return `
            <div class="relative">
                <div class="text-sm font-bold mb-3 bg-gray-100 dark:bg-zinc-800 inline-block px-2 py-1">Order: ${task.id}</div>
                <div class="flex justify-between relative z-10">
                    ${stepsHtml}
                </div>
                <div class="absolute top-[35px] left-0 w-full h-[2px] bg-gray-100 dark:bg-zinc-800 -z-0 px-6">
                    <div class="h-full bg-black dark:bg-white transition-all duration-500" style="width: ${progressWidth}%"></div>
                </div>
            </div>
        `;
    })
    .join("");
}

function updateBalance() {
  const balEl = document.getElementById("balance-amount");
  if (balEl) balEl.innerText = balance.toLocaleString("vi-VN");
}

// ═══════════════════════════════════════
// THEME & REALTIME ENGINE CONTROLLERS
// ═══════════════════════════════════════

function toggleTheme() {
  const isDark = document.body.classList.toggle("dark");
  localStorage.setItem("hub-theme", isDark ? "dark" : "light");
  updateThemeIcon(isDark);
}

function updateThemeIcon(isDark) {
  const btn = document.getElementById("themeBtn");
  if (!btn) return;
  btn.innerHTML = isDark
    ? `<i data-lucide="sun" class="w-4 h-4 text-amber-400"></i>`
    : `<i data-lucide="moon" class="w-4 h-4"></i>`;
  lucide.createIcons();
}

function initTheme() {
  const savedTheme = localStorage.getItem("hub-theme");
  const systemPrefersDark = window.matchMedia(
    "(prefers-color-scheme: dark)",
  ).matches;
  const useDark = savedTheme === "dark" || (!savedTheme && systemPrefersDark);

  if (useDark) document.body.classList.add("dark");
  else document.body.classList.remove("dark");
  updateThemeIcon(useDark);
}

function startSimulation() {
  setInterval(() => {
    balance -= Math.floor(Math.random() * 500);
    updateBalance();

    if (Math.random() > 0.7) {
      const platforms = ["TikTok", "Shopee"];
      const districts = ["Quận 1", "Quận 3", "Quận 10"];
      const p = platforms[Math.floor(Math.random() * platforms.length)];
      const d = districts[Math.floor(Math.random() * districts.length)];

      const newOrder = {
        id: `${p === "TikTok" ? "TT" : "SP"}-${Math.floor(1000 + Math.random() * 9000)}`,
        platform: p,
        customerLoc: d,
        routedTo: `Trạm ${d.replace("Quận ", "Q")}`,
        dist: `${(Math.random() * 2.5 + 0.5).toFixed(1)}km`,
        time: "Vừa xong",
      };

      liveOrders.unshift(newOrder);
      if (liveOrders.length > 4) liveOrders.pop();
      renderOrders();
    }
  }, 3000);
}

function initTimeFilters() {
  const btnPeriod = document.getElementById("btn-period");
  const btnRealtime = document.getElementById("btn-realtime");
  const subTitle = document.querySelector(".card-sub");

  if (!btnPeriod || !btnRealtime) return;

  btnPeriod.addEventListener("click", () => {
    btnPeriod.classList.add("active");
    btnRealtime.classList.remove("active");
    if (DATA._b2cFull) DATA.b2c = [...DATA._b2cFull];
    if (DATA._doneFull) DATA.done = [...DATA._doneFull];
    if (subTitle) subTitle.textContent = "Theo dõi qua các tháng vận hành";
    renderBars();
  });

  btnRealtime.addEventListener("click", () => {
    btnRealtime.classList.add("active");
    btnPeriod.classList.remove("active");

    if (!DATA._b2cFull) DATA._b2cFull = [...DATA.b2c];
    if (!DATA._doneFull) DATA._doneFull = [...DATA.done];

    DATA.b2c = DATA._b2cFull.slice(-3);
    DATA.done = DATA._doneFull.slice(-3);
    if (subTitle)
      subTitle.textContent = "3 tháng gần nhất — Hệ thống đang cập nhật";
    renderBars();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderStats();
  renderInventory();
  renderBars();
  renderIssues();
  renderCosts();
  renderOrders();
  renderTracking();
  updateBalance();
  initTimeFilters();

  animateCounters();
  setTimeout(animateDonut, 400);

  const toggleBtn = document.getElementById("themeBtn");
  if (toggleBtn) toggleBtn.addEventListener("click", toggleTheme);

  lucide.createIcons();
  startSimulation();
});
