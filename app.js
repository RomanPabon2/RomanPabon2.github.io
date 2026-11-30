const PHONE = "59165122544";
const CART_KEY = "sweet-bites-cart";
const STEP = 90;

const COOKIES = [
  {
    id: "vainilla",
    name: "Vainilla con Oreo",
    price: 10,
    img: "img/vainilla.png",
    crust: "#c4894c",
    crustDeep: "#5c3318",
    open: "img/vainilla-open.png?v=28",
    turn: 0,
    size: 102,
    sy: 1,
    ox: 0,
    oy: 0,
    padTop: 0.141,
    padBot: 0.144,
    description:
      "Galleta de vainilla, dorada y tierna, con trozos de Oreo y chocolate por encima. Crujiente en el borde y suave por dentro.",
  },
  {
    id: "chocolate",
    name: "Chocolate con Malvaviscos",
    price: 10,
    img: "img/chocolate.png?v=14",
    crust: "#6b3e24",
    crustDeep: "#2c160e",
    open: "img/chocolate-open.png?v=39",
    turn: 0,
    size: 94,
    sy: 1,
    ox: 0,
    oy: 0,
    padTop: 0.201,
    padBot: 0.187,
    description:
      "Galleta de chocolate con malvaviscos suaves que se derriten al morder. Intensa, dulce y bien cargada.",
  },
  {
    id: "redvelvet",
    name: "Red Velvet",
    price: 10,
    img: "img/redvelvet.png?v=14",
    crust: "#b4334a",
    crustDeep: "#6a1528",
    open: "img/redvelvet-open.png?v=28",
    turn: 0,
    size: 98,
    padTop: 0.115,
    padBot: 0.112,
    sy: 1,
    ox: 0,
    oy: 0,
    description:
      "Red velvet de color intenso, con chispas blancas y un drizzle de chocolate blanco. Húmeda, dulce y bien roja.",
  },
  {
    id: "monster",
    name: "Monster Cookie",
    price: 10,
    img: "img/monster.png?v=14",
    crust: "#3d6494",
    crustDeep: "#1c334f",
    open: "img/monster-open.png?v=28",
    turn: 0,
    size: 92,
    sy: 1,
    ox: 0,
    oy: 2,
    padTop: 0.119,
    padBot: 0.13,
    description:
      "La mezcla de la casa: galleta cargada con Oreo y Chips Ahoy, cubierta con chocolate blanco. Cada bocado trae algo distinto.",
  },
];

const app = document.getElementById("app");
const ring = document.getElementById("ring");
const stage = document.getElementById("stage");
const title = document.getElementById("title");
const subtitle = document.getElementById("subtitle");
const backBtn = document.getElementById("backBtn");
const nameEl = document.getElementById("cookieName");
const priceEl = document.getElementById("cookiePrice");
const hint = document.getElementById("hint");
const sheet = document.getElementById("sheet");
const detailCopy = document.getElementById("detailCopy");
const qtyEl = document.getElementById("qty");
const detailTotal = document.getElementById("detailTotal");
const already = document.getElementById("already");
const live = document.getElementById("live");
const toast = document.getElementById("toast");
const cartLayer = document.getElementById("cartLayer");
const cartPanel = document.querySelector(".cart");
const cartHero = document.getElementById("cartHero");
const cartList = document.getElementById("cartList");
const cartTotal = document.getElementById("cartTotal");
const noteEl = document.getElementById("note");
const wa = document.getElementById("whatsapp");

const state = {
  rot: 0,
  dragging: false,
  detail: false,
  moved: false,
  startX: 0,
  startRot: 0,
  startT: 0,
  qty: 1,
};

let cart = loadCart();
let shown = -1;
let toastTimer = 0;

function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY) || "{}");
    const next = {};
    COOKIES.forEach((c) => {
      const n = Math.floor(Number(raw[c.id]) || 0);
      if (n > 0) next[c.id] = n;
    });
    return next;
  } catch {
    return {};
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function bs(n) {
  return `Bs ${n}`;
}

function indexFromRot(rot) {
  const n = COOKIES.length;
  const i = Math.round(rot / STEP);
  return ((i % n) + n) % n;
}

function current() {
  return COOKIES[indexFromRot(state.rot)];
}

function buildRing() {
  const frag = document.createDocumentFragment();
  COOKIES.forEach((cookie, i) => {
    const art = document.createElement("article");
    art.className = "cookie";
    art.style.setProperty("--i", i);
    art.style.setProperty("--crust", cookie.crust);
    art.style.setProperty("--crust-deep", cookie.crustDeep);
    const disc = document.createElement("div");
    disc.className = "disc";
    const back = document.createElement("div");
    back.className = "face back";
    const rim = document.createElement("div");
    rim.className = "rim";
    for (let s = 0; s < 60; s += 1) {
      const seg = document.createElement("i");
      seg.style.setProperty("--s", s);
      rim.appendChild(seg);
    }
    const front = document.createElement("div");
    front.className = "face front";
    const img = document.createElement("img");
    img.className = "cookie-img";
    img.src = cookie.img;
    img.alt = cookie.name;
    img.draggable = false;
    const opened = document.createElement("img");
    opened.className = "cookie-open";
    opened.src = cookie.open;
    opened.alt = "";
    opened.draggable = false;
    opened.style.setProperty("--turn", `${cookie.turn}deg`);
    opened.style.setProperty("--open-size", `${cookie.size}%`);
    opened.style.setProperty("--sy", String(cookie.sy));
    opened.style.setProperty("--ox", `${cookie.ox}%`);
    opened.style.setProperty("--oy", `${cookie.oy}%`);
    if (cookie.clip) opened.style.clipPath = cookie.clip;
    disc.append(back, rim, front, img, opened);
    art.appendChild(disc);
    frag.appendChild(art);
  });
  ring.appendChild(frag);
}

function wrap(deg) {
  return ((deg + 180) % 360 + 360) % 360 - 180;
}

function layout() {
  const disc = document.querySelector(".cookie")?.offsetWidth || 260;
  const wide = window.matchMedia("(min-width: 980px)").matches;
  const reach = disc * (wide ? 0.86 : 0.74);
  const depth = disc * (wide ? 0.46 : 0.36);
  document.querySelectorAll(".cookie").forEach((el, i) => {
    const delta = wrap(i * STEP - state.rot);
    const rad = (delta * Math.PI) / 180;
    const side = Math.abs(Math.sin(rad));
    const x = Math.sin(rad) * reach;
    const z = Math.cos(rad) * depth;
    const y = side * disc * 0.02;
    const rotY = -Math.sin(rad) * 16;
    const scale = 1 - side * 0.14;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
  });
  if (!state.detail) liftNudge = 0;
  else if (Math.min(state.qty, 8) <= 1) liftNudge = singleLift();
  const lift = state.detail ? liftNudge : (wide ? 0 : 32);
  ring.style.transform = `translateY(${lift}px) rotateX(2deg)`;
}

let liftNudge = 0;
let shownVisual = 0;

function singleLift() {
  const device = document.getElementById("app");
  const sheet = document.querySelector(".sheet");
  const header = document.querySelector("header");
  const stage = document.querySelector(".stage");
  const disc = document.querySelector(".cookie")?.offsetWidth || 260;
  const cookie = current();
  if (!device || !sheet || !stage || !cookie) return liftNudge;
  const padTop = cookie.padTop ?? 0.13;
  const padBot = cookie.padBot ?? 0.13;
  const imgH = disc * (cookie.size / 100);
  const ringY = stage.getBoundingClientRect().top + stage.clientHeight / 2;
  const imageCenter = ringY + disc * 0.48 - imgH / 2 + imgH * (cookie.oy || 0) / 100;
  const visShift = ((padTop - padBot) / 2) * imgH;
  const visHalf = (imgH * (1 - padTop - padBot)) / 2;
  const price = document.getElementById("subtitle");
  const priceBot = price ? price.getBoundingClientRect().bottom : (header ? header.getBoundingClientRect().bottom : 0);
  const sheetTop = device.getBoundingClientRect().bottom - sheet.offsetHeight;
  const gap = 10;
  const topEdge = priceBot + gap;
  const botEdge = sheetTop - gap;
  const visCenter = imageCenter + visShift;
  let lift = (topEdge + botEdge) / 2 - visCenter;
  if (visCenter - visHalf + lift < topEdge) lift += topEdge - (visCenter - visHalf + lift);
  if (visCenter + visHalf + lift > botEdge) lift -= visCenter + visHalf + lift - botEdge;
  if (visCenter - visHalf + lift < priceBot + 4) lift += priceBot + 4 - (visCenter - visHalf + lift);
  return Math.round(lift);
}

const PLATTER = {
  1: [[0, 0]],
  2: [[-0.52, 0], [0.52, 0]],
  3: [[-0.56, 0], [0.56, 0], [0, 1]],
  4: [[-0.52, 0], [0.52, 0], [-0.52, 1], [0.52, 1]],
  5: [[-0.68, 0], [0.68, 0], [-0.4, 1], [0.4, 1], [0, 0.42]],
  6: [[-0.7, 0], [0, 0], [0.7, 0], [-0.7, 1], [0.7, 1], [0, 1]],
  7: [[-0.78, 0], [-0.26, 0], [0.26, 0], [0.78, 0], [-0.5, 1], [0.5, 1], [0, 1]],
  8: [[-0.78, 0], [-0.26, 0], [0.26, 0], [0.78, 0], [-0.78, 1], [-0.26, 1], [0.26, 1], [0.78, 1]],
};

function fanLayout(count) {
  const wide = window.matchMedia("(min-width: 980px)").matches;
  const disc = document.querySelector(".cookie")?.offsetWidth || 280;
  const view = document.querySelector(".stage")?.clientWidth || window.innerWidth;
  const scale = count <= 1 ? 1 : count === 2 ? (wide ? 0.88 : 0.78) : count <= 4 ? (wide ? 0.7 : 0.6) : count <= 6 ? (wide ? 0.6 : 0.5) : (wide ? 0.52 : 0.42);
  const img = disc * 1.18 * scale;
  const pattern = PLATTER[count] || PLATTER[8];
  const maxX = Math.max(...pattern.map((point) => Math.abs(point[0])), 0.001);
  const margin = wide ? 64 : 12;
  const unit = Math.min(disc * (wide ? 0.66 : 0.5), (view / 2 - margin - img / 2) / maxX);
  const row = img * (wide ? 0.4 : 0.34);
  const layered = pattern.some((point) => point[1] > 0);
  return pattern.map(([x, y]) => ({
    x: x * unit,
    y: layered ? (y - 0.48) * row : 0,
    r: x * (wide ? 6 : 4),
    s: scale,
  }));
}

function placeQtyCopy(img, slot) {
  img.style.setProperty("--fx", `${slot.x}px`);
  img.style.setProperty("--fy", `${slot.y}px`);
  img.style.setProperty("--fr", `${slot.r}deg`);
  img.style.setProperty("--fs", String(slot.s));
}

function placeMainCookie(source, slot) {
  source.style.setProperty("--fan-x", `${slot.x}px`);
  source.style.setProperty("--fan-y", `${slot.y}px`);
  source.style.setProperty("--fan-r", `${slot.r}deg`);
  source.style.setProperty("--fan-s", String(slot.s));
}

function dropQtyCopy(el) {
  if (el.dataset.leaving === "1") return;
  el.dataset.leaving = "1";
  el.classList.remove("is-in");
  const done = (event) => {
    if (event && event.propertyName && event.propertyName !== "opacity") return;
    if (el.dataset.leaving !== "1") return;
    el.remove();
  };
  el.addEventListener("transitionend", done);
  setTimeout(done, 480);
}

function renderQtyCopies() {
  document.querySelectorAll(".cookie:not(.is-active) .qty-copy").forEach((el) => el.remove());
  const disc = document.querySelector(".cookie.is-active .disc");
  const source = disc?.querySelector(".cookie-open");
  if (!state.detail || !disc || !source) {
    document.querySelectorAll(".qty-copy").forEach((el) => el.remove());
    return;
  }
  const count = Math.max(1, Math.min(state.qty, 8));
  const slots = fanLayout(count);
  placeMainCookie(source, slots[count - 1]);
  const want = count - 1;
  const existing = new Map(
    [...disc.querySelectorAll(".qty-copy")].map((el) => [Number(el.dataset.fan), el])
  );
  existing.forEach((el, i) => {
    if (i >= want || !slots[i]) {
      dropQtyCopy(el);
      return;
    }
    el.dataset.leaving = "0";
    el.style.zIndex = String(i + 1);
    placeQtyCopy(el, slots[i]);
    el.classList.add("is-in");
  });
  for (let i = 0; i < want; i += 1) {
    if (existing.has(i) && existing.get(i).isConnected && existing.get(i).dataset.leaving !== "1") continue;
    const img = source.cloneNode();
    img.className = "qty-copy";
    img.alt = "";
    img.draggable = false;
    img.dataset.fan = String(i);
    img.style.zIndex = String(i + 1);
    img.style.transition = "none";
    placeQtyCopy(img, slots[i]);
    const copies = [...disc.querySelectorAll(".qty-copy")];
    const before = copies.find((el) => Number(el.dataset.fan) > i);
    if (before) disc.insertBefore(img, before);
    else disc.appendChild(img);
    requestAnimationFrame(() => {
      img.style.transition = "";
      img.classList.add("is-in");
    });
  }
}

function pop(el) {
  el.classList.remove("swap");
  void el.offsetWidth;
  el.classList.add("swap");
}

function updateLabels() {
  const i = indexFromRot(state.rot);
  document.querySelectorAll(".cookie").forEach((el, idx) => {
    el.classList.toggle("is-active", idx === i);
  });
  if (i === shown) return;
  shown = i;
  state.qty = 1;
  shownVisual = 0;
  const cookie = COOKIES[i];
  nameEl.textContent = cookie.name;
  priceEl.textContent = bs(cookie.price);
  pop(nameEl);
  pop(priceEl);
  live.textContent = `${cookie.name}, ${bs(cookie.price)}`;
  if (state.detail) fillSheet();
  else {
    title.textContent = "Sweet Bites";
    subtitle.textContent = "Hecho con amor";
  }
}

function fillSheet() {
  const cookie = current();
  title.textContent = cookie.name;
  subtitle.textContent = bs(cookie.price);
  detailCopy.textContent = cookie.description;
  qtyEl.textContent = String(state.qty);
  detailTotal.textContent = bs(state.qty * cookie.price);
  const have = cart[cookie.id] || 0;
  already.textContent = have ? `Ya llevas ${have} en el pedido` : "";
  const visual = Math.min(8, Math.max(1, state.qty));
  const pileChanged = visual !== shownVisual;
  shownVisual = visual;
  renderQtyCopies();
  if (pileChanged) layout();
}

function openDetail() {
  state.detail = true;
  state.qty = 1;
  app.classList.add("is-detail");
  backBtn.classList.remove("is-hidden");
  sheet.inert = false;
  sheet.setAttribute("aria-hidden", "false");
  fillSheet();
  layout();
}

function closeDetail() {
  state.detail = false;
  shownVisual = 0;
  document.querySelectorAll(".qty-copy").forEach((el) => el.remove());
  app.classList.remove("is-detail");
  backBtn.classList.add("is-hidden");
  sheet.inert = true;
  sheet.setAttribute("aria-hidden", "true");
  title.textContent = "Sweet Bites";
  subtitle.textContent = "Hecho con amor";
  layout();
}

function count() {
  return Object.values(cart).reduce((sum, n) => sum + n, 0);
}

function money() {
  return COOKIES.reduce((sum, c) => sum + (cart[c.id] || 0) * c.price, 0);
}

function updateBadges() {
  const n = count();
  [document.getElementById("headerBadge"), document.getElementById("fabBadge")].forEach((badge) => {
    badge.dataset.n = String(n);
    badge.textContent = n ? String(n) : "";
  });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function orderText() {
  const cookie = String.fromCodePoint(0x1f36a);
  const heart = String.fromCodePoint(0x1f49c);
  const noteMark = String.fromCodePoint(0x1f4dd);
  const thanks = String.fromCodePoint(0x1f64c);
  const lines = COOKIES.filter((c) => cart[c.id]).map(
    (c) => `${cookie} ${cart[c.id]} ${c.name} — ${bs(cart[c.id] * c.price)}`
  );
  const note = noteEl.value.trim();
  let text = `Hola Sweet Bites ${heart} ¿cómo están?\n\nQuisiera pedir estas galletas:\n\n${lines.join("\n")}\n\nTotal: ${bs(money())}`;
  if (note) text += `\n\n${noteMark} Nota: ${note}`;
  text += `\n\nMuchas gracias ${thanks}`;
  return text;
}

const PILE = ["chocolate", "redvelvet", "monster", "vainilla"];

function renderPile() {
  const ids = PILE.filter((id) => cart[id]);
  if (!ids.length) {
    cartHero.hidden = true;
    cartHero.innerHTML = "";
    return;
  }
  const names = ids.map((id) => COOKIES.find((c) => c.id === id).name);
  cartHero.hidden = false;
  cartHero.innerHTML = `<div class="cart-pile" data-n="${ids.length}"><div class="cart-pile-stack">${ids
    .map(
      (id) =>
        `<img src="img/pile-${id}.png" alt="${COOKIES.find((c) => c.id === id).name}">`
    )
    .join("")}</div></div>`;
  cartHero.querySelector(".cart-pile").setAttribute(
    "aria-label",
    names.join(", ")
  );
}

function fadeCartPile() {
  const pile = cartHero.querySelector(".cart-pile");
  if (!pile) return;
  const y = cartPanel.scrollTop;
  const span = Math.max(80, cartHero.offsetHeight * 0.3);
  const t = Math.min(1, y / span);
  pile.style.opacity = String(1 - t);
  pile.style.transform = `translateY(${Math.min(y * 0.22, 28).toFixed(1)}px) scale(${(1 - t * 0.06).toFixed(3)})`;
}

cartPanel.addEventListener("scroll", fadeCartPile, { passive: true });

function renderCart() {
  updateBadges();
  renderPile();
  cartTotal.textContent = bs(money());
  document.getElementById("clearCart").hidden = count() === 0;
  const items = COOKIES.filter((c) => cart[c.id]);
  if (!items.length) {
    cartList.innerHTML = `<li class="empty">Todavía no elegiste. Desliza una galleta y toca para pedirla. Todas están a Bs 10.</li>`;
    wa.classList.add("is-disabled");
    wa.removeAttribute("href");
    return;
  }
  wa.classList.remove("is-disabled");
  wa.href = `https://api.whatsapp.com/send?phone=${PHONE}&text=${encodeURIComponent(orderText())}`;
  cartList.innerHTML = items
    .map(
      (c) => `
      <li>
        <span class="thumb"><img src="${c.img}" alt=""></span>
        <div>
          <strong>${c.name}</strong>
          <span class="each">${bs(c.price)} cada una</span>
        </div>
        <div class="line-actions">
          <div class="stepper">
            <button class="mini" type="button" data-dec="${c.id}" aria-label="Quitar una ${c.name}">−</button>
            <strong>${cart[c.id]}</strong>
            <button class="mini" type="button" data-inc="${c.id}" aria-label="Agregar una ${c.name}">+</button>
          </div>
          <b>${bs(cart[c.id] * c.price)}</b>
          <button class="linkish" type="button" data-remove="${c.id}" aria-label="Borrar todas las ${c.name}">Borrar</button>
        </div>
      </li>`
    )
    .join("");
  fadeCartPile();
}

function openCart() {
  cartPanel.scrollTop = 0;
  renderCart();
  cartLayer.hidden = false;
}

function closeCart() {
  cartLayer.hidden = true;
  cartPanel.scrollTop = 0;
}

function addCurrent() {
  const cookie = current();
  cart[cookie.id] = (cart[cookie.id] || 0) + state.qty;
  saveCart();
  updateBadges();
  fillSheet();
  showToast(
    state.qty === 1
      ? `${cookie.name} va en tu pedido`
      : `${state.qty} ${cookie.name} van en tu pedido`
  );
  state.qty = 1;
  fillSheet();
}

noteEl.addEventListener("input", () => {
  if (!cartLayer.hidden) renderCart();
});

document.getElementById("minus").addEventListener("click", () => {
  state.qty = Math.max(1, state.qty - 1);
  fillSheet();
});
document.getElementById("plus").addEventListener("click", () => {
  state.qty = Math.min(30, state.qty + 1);
  fillSheet();
});
document.getElementById("addBtn").addEventListener("click", addCurrent);
backBtn.addEventListener("click", closeDetail);
document.getElementById("fab").addEventListener("click", openCart);
document.getElementById("headerCart").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
document.getElementById("clearCart").addEventListener("click", () => {
  cart = {};
  saveCart();
  renderCart();
  if (state.detail) fillSheet();
});
document.getElementById("cartScrim").addEventListener("click", closeCart);

cartList.addEventListener("click", (event) => {
  const inc = event.target.closest("[data-inc]");
  const dec = event.target.closest("[data-dec]");
  const remove = event.target.closest("[data-remove]");
  if (inc) cart[inc.dataset.inc] = Math.min(30, (cart[inc.dataset.inc] || 0) + 1);
  if (dec) {
    const id = dec.dataset.dec;
    cart[id] = (cart[id] || 0) - 1;
    if (cart[id] <= 0) delete cart[id];
  }
  if (remove) delete cart[remove.dataset.remove];
  if (inc || dec || remove) {
    saveCart();
    renderCart();
    if (state.detail) fillSheet();
  }
});

stage.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  if (event.target.closest("button, a, input, textarea")) return;
  state.dragging = true;
  state.moved = false;
  state.startX = event.clientX;
  state.startRot = state.rot;
  state.startT = event.timeStamp;
  app.classList.add("is-dragging");
  stage.setPointerCapture?.(event.pointerId);
});

stage.addEventListener("pointermove", (event) => {
  if (!state.dragging) return;
  const dx = event.clientX - state.startX;
  if (Math.abs(dx) > 8) state.moved = true;
  state.rot = state.startRot - dx * 0.42;
  layout();
  updateLabels();
});

function endDrag(event) {
  if (!state.dragging) return;
  state.dragging = false;
  app.classList.remove("is-dragging");
  void ring.offsetWidth;
  const dx = event.clientX - state.startX;
  const dt = Math.max(16, event.timeStamp - state.startT);
  if (!state.moved) {
    const tapped = event.target.closest(".cookie");
    const cookies = [...document.querySelectorAll(".cookie")];
    const tappedIndex = tapped ? cookies.indexOf(tapped) : -1;
    const active = indexFromRot(state.rot);
    if (tappedIndex >= 0 && tappedIndex !== active) {
      state.rot = Math.round(state.rot / STEP) * STEP + wrap((tappedIndex - active) * STEP);
      layout();
      updateLabels();
      hint.classList.add("is-hidden");
      return;
    }
    state.rot = Math.round(state.rot / STEP) * STEP;
    layout();
    if (!state.detail) openDetail();
    return;
  }
  hint.classList.add("is-hidden");
  let target = Math.round(state.rot / STEP) * STEP;
  const speed = dx / dt;
  if (Math.abs(dx) > 20 && Math.abs(speed) > 0.45) {
    const dir = dx < 0 ? 1 : -1;
    target = Math.round(state.startRot / STEP) * STEP + dir * STEP;
  }
  state.rot = target;
  layout();
  updateLabels();
}

stage.addEventListener("pointerup", endDrag);
stage.addEventListener("pointercancel", endDrag);

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (!cartLayer.hidden) closeCart();
    else if (state.detail) closeDetail();
    return;
  }
  if (cartLayer.hidden === false) return;
  const target = event.target;
  if (target instanceof Element && target.closest("textarea, input")) return;
  if (event.key === "ArrowRight") {
    state.rot = Math.round(state.rot / STEP) * STEP + STEP;
    layout();
    updateLabels();
    hint.classList.add("is-hidden");
  } else if (event.key === "ArrowLeft") {
    state.rot = Math.round(state.rot / STEP) * STEP - STEP;
    layout();
    updateLabels();
    hint.classList.add("is-hidden");
  } else if (event.key === "Enter" && !state.detail) {
    openDetail();
  }
});

buildRing();
layout();
updateLabels();
updateBadges();
window.addEventListener("resize", () => {
  layout();
  if (state.detail) renderQtyCopies();
});
