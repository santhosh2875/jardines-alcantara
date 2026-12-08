/* Jardines de Alcántara: how the page behaves.
 * The words, numbers and pictures are in config.js, the rooms in rooms.js, the outlines you pick from in stage.js. */
(() => {
  "use strict";
  const C = window.JARDINES, V = C.villas, ROOMS = window.JARDINES_ROOMS, STAGE = window.JARDINES_STAGE, X = C.explore;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = (n) => Number(n).toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const two = (n) => String(n).padStart(2, "0");
  const pic = (id, small) => `assets/img/${id}${small ? "-s" : ""}.webp`;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = !window.matchMedia("(hover: hover)").matches;
  const set = (id, t) => { $(id).textContent = t; };
  const on = (list, k) => list.forEach((b, i) => { b.classList.toggle("on", i === k); if (b.getAttribute("role") === "tab") b.setAttribute("aria-selected", i === k); });
  const pts = (poly, w, h) => poly.map((p) => `${(p[0] * w).toFixed(0)},${(p[1] * h).toFixed(0)}`).join(" ");
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  // The top of the page is four full-screen steps that replace each other:
  //   "house" (the villa, pick a floor)  ->  "floor" (its 3D plan, pick a room)  ->  "room" (its pictures)
  // Which villa it is about is chosen in the part below it, on the picture of all five from above.
  const S = { v: 0, level: X.levels.findIndex((l) => l[0] === X.start), room: -1, roomPic: 0, view: "house", over: false, loc: 0, ext: 0, extPic: 0, filter: 0, shown: 12, light: 0 };
  // The 3D floor models, listed in assets/plans/renders.json.
  // An entry is { file, ar, bg, dots, of }: the picture, its width / height, the colour around it, the place of each room's dot on it (0 to 1),
  // and, when a villa shows another villa's model, which one.
  let RENDERS = {};
  const villa = () => V[S.v];
  const levelKey = () => X.levels[S.level][0];
  const levelName = () => X.levels[S.level][1];
  const level = () => ROOMS[villa().key][levelKey()];
  const render = () => { const r = RENDERS[`${villa().key}-${levelKey()}`]; return typeof r === "string" ? { file: r } : r || null; };
  const spot = (k) => (render() && render().dots && render().dots[k]) || level().rooms[k].slice(2, 4);
  const size = (r) => (r[1] ? num(r[1]) + " m²" : "");

  // Two stacked pictures that fade from one to the other.
  // `fresh` is for a picture that has nothing to do with the one before it (another room, another villa): the old one is taken away
  // at once, so it is never seen for a moment while the new one is still loading.
  function fader(a, b) {
    const imgs = [$(a), $(b)]; let front = 0;
    const cut = (im) => { im.style.transition = "none"; im.classList.remove("on"); void im.offsetWidth; im.style.transition = ""; };
    return (src, alt, quick, fresh) => {
      const next = imgs[1 - front], cur = imgs[front];
      if (cur.getAttribute("src") === src) { next.onload = null; next.classList.remove("on"); cur.classList.add("on"); return; }
      if (fresh) imgs.forEach(cut);
      const swap = () => { next.classList.add("on"); cur.classList.remove("on"); front = 1 - front; next.onload = null; };
      next.alt = alt;
      if (next.getAttribute("src") === src && next.complete) swap(); else { next.onload = swap; next.src = src; if (quick && next.complete) swap(); }
    };
  }
  const seen = new Set(), loaded = new Set();
  const preload = (src) => { if (seen.has(src)) return; seen.add(src); const im = new Image(); im.decoding = "async"; im.onload = () => loaded.add(src); im.src = src; };      // fetched ahead, so the next step opens at once
  const villaAhead = (v) => { preload(pic(STAGE.hero[v.pics].pic)); X.levels.forEach((l) => { const m = RENDERS[`${v.key}-${l[0]}`]; if (m) preload(`assets/plans/${m.file || m}`); }); };      // a villa's house picture and its four floors
  const showVillaPic = fader("vilA", "vilB"), showExtPic = fader("extA", "extB"), showRoomPic = fader("rvA", "rvB"), showHeroPic = fader("heroA", "heroB");

  // ---------- the chosen villa: the top of the page and the villas part follow it ----------
  function setVilla(i, force) {
    if (i === S.v && !force) return;
    S.v = i; S.room = -1;
    const v = villa();
    document.querySelectorAll("[data-villa]").forEach((b) => { const sel = +b.dataset.villa === i; b.classList.toggle("on", sel); if (b.getAttribute("role") === "tab") b.setAttribute("aria-selected", sel); });
    showVillaPic(pic(v.hero), `${v.name}, exterior render`, force);
    set("vilCap", `${v.name} · ${v.facing} facing`);
    set("vilName", v.name);
    $("vilTable").innerHTML = C.rows.map((r) => `<div class="${r[1] === "price" ? "price" : ""}"><dt>${esc(r[0])}</dt><dd>${esc(v[r[1]])}</dd></div>`).join("");
    set("vilPlans", `${C.villasHead.plans} ${v.name}`);
    $("fVillaSel").selectedIndex = i + 1;
    renderHouse(force); renderFloor();
  }

  // ---------- moving between the steps ----------
  function go(view) {
    if (view !== "room") S.room = -1;
    S.view = view; $("hero").dataset.view = view;
    layout();
    if (view === "floor") level().rooms.forEach((r) => { const p = roomPics(r[0])[0]; if (p) preload(pic(p)); });      // the first picture of each room, ready before a dot is clicked
    if (!S.over && scrollY > 4) scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }
  const back = () => (S.view === "house" ? closeOver() : go({ room: "floor", floor: "house" }[S.view] || "house"));
  // A villa picked on the picture from above opens right there, over the page: the same steps (house, floor, room) fill the screen,
  // and the first Back closes them again, so you are still where you were.
  function openVilla(i) {
    setVilla(i);
    const h = $("hero");
    h.style.minHeight = h.offsetHeight + "px";                    // the top of the page keeps its height while its steps are lifted out of it
    h.classList.add("over"); document.documentElement.classList.add("over");
    S.over = true; S.room = -1; S.view = "house"; h.dataset.view = "house";
    layout();
  }
  function closeOver() {
    if (!S.over) return;
    const h = $("hero");
    S.over = false; S.room = -1; S.view = "house"; h.dataset.view = "house";
    h.classList.remove("over"); document.documentElement.classList.remove("over"); h.style.minHeight = "";
    layout();
  }

  // A picture that always fills its frame, moved so the part that matters (the outlines on it) stays in view.
  function cover(stage, box, AR, polys, fx, fy) {
    const W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    const all = polys.flat(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, wide = W >= 1040;
    // the smallest size that still fills the frame; on a narrow screen a little larger, so the house is not tiny
    const w = Math.max(W, H * AR, wide ? 0 : Math.min(0.92 * W / (x1 - x0), 0.8 * H * AR / (y1 - y0))), h = w / AR;
    box.style.width = w + "px"; box.style.height = h + "px";
    box.style.left = clamp((wide ? fx : 0.5) * W - cx * w, W - w, 0) + "px"; box.style.top = clamp((wide ? fy : 0.5) * H - cy * h, H - h, 0) + "px";
  }
  // A picture shown whole inside its frame.
  function contain(stage, box, AR) {
    const W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    let w = W, h = w / AR;
    if (h > H) { h = H; w = h * AR; }
    box.style.width = w + "px"; box.style.height = h + "px"; box.style.left = (W - w) / 2 + "px"; box.style.top = (H - h) / 2 + "px";
  }
  // The client's pictures come in many shapes (wide, square, tall), and a screen is another shape again. Filling the screen with one
  // would cut most of it away, so a picture is shown whole, or grown past its frame by a little at most, over a blurred copy of itself.
  const FIT = ["rvA", "rvB", "extA", "extB"];
  function fit(img) {
    const W = img.clientWidth, H = img.clientHeight;
    if (!W || !H || !img.naturalWidth) return;
    const r = (W / H) / (img.naturalWidth / img.naturalHeight), room = r > 1 ? r : 1 / r;           // how much it would have to grow to fill the frame
    img.style.setProperty("--k", Math.min(room, W < 700 ? 1.22 : 1.12).toFixed(3));
  }
  function layout() {
    FIT.forEach((id) => fit($(id)));
    cover($("heroStage"), $("heroPic"), 2000 / 1342, Object.values(STAGE.hero[villa().pics].floors), 0.565, 0.56);
    contain($("planStage"), $("planMove"), (render() && render().ar) || level().ar);
  }

  // ---------- step: the house, with its floors to pick ----------
  const floorInfo = (v, key) => { const L = ROOMS[v.key][key]; return { n: L.rooms.length, sum: L.rooms.reduce((a, r) => a + (r[1] || 0), 0), names: L.rooms.map((r) => r[0]) }; };
  const middle = (poly) => { const xs = poly.map((q) => q[0]), ys = poly.map((q) => q[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; };
  function renderHouse(quick) {
    const v = villa(), sh = STAGE.hero[v.pics];
    showHeroPic(pic(sh.pic), `${v.name}: the house seen from its garden`, quick, true);
    $("heroSvg").innerHTML = X.levels.map((l, k) => `<polygon data-floor="${k}" class="${l[0] === "basement" ? "under" : ""}" points="${pts(sh.floors[l[0]], 2000, 1342)}"></polygon>`).join("");
    $("heroTags").innerHTML = X.levels.map((l, k) => { const m = middle(sh.floors[l[0]]); return `<button type="button" class="tag" data-floor="${k}" tabindex="-1" style="left:${(m[0] * 100).toFixed(1)}%;top:${(m[1] * 100).toFixed(1)}%">${esc(l[1])}${l[0] === "basement" ? `<small>${esc(X.under)}</small>` : ""}</button>`; }).join("");
    set("heroVillaName", v.name);
    $("heroVillaMeta").innerHTML = `<i class="status ${v.open ? "" : "ask"}"><i></i></i>${esc(v.price)}`;
    villaAhead(v);
    $("heroFloors").innerHTML = X.levels.map((l, k) => { const f = floorInfo(v, l[0]); return `<li><button type="button" data-floor="${k}"><i>${X.floorNo[k]}</i><b>${esc(l[1])}</b><span>${f.n} ${esc(X.floorRooms)} · ${num(f.sum)} m²</span><em aria-hidden="true">→</em><small>${esc(f.names.slice(0, 6).join(" · "))}${f.names.length > 6 ? " …" : ""}</small></button></li>`; }).join("");
    layout();
  }

  // ---------- step: one floor, as a 3D model with a dot on every room ----------
  function roomPics(name) {
    const rule = X.roomPics.find((p) => name.startsWith(p[0]));
    if (!rule) return [];
    return Array.isArray(rule[1]) ? rule[1] : rule[1][villa().pics] || [];
  }
  function renderFloor() {
    const v = villa(), l = level(), made = render(), im = $("planImg");
    const src = made ? `assets/plans/${made.file}` : `assets/plans/${v.key}-${levelKey()}.webp`;
    if (im.getAttribute("src") !== src) {                      // the old plan and the new dots must never be seen together
      const mv = $("planMove"); mv.classList.add("loading");
      im.onload = im.onerror = () => mv.classList.remove("loading");
      im.src = src;
    }
    im.alt = `${v.name}, ${levelName().toLowerCase()}: the floor seen from above`;
    l.rooms.forEach((r) => roomPics(r[0]).forEach((p) => preload(pic(p, true))));
    $("viewFloor").style.background = made ? made.bg || "" : "#fff";
    $("viewFloor").classList.toggle("drawing", !made);
    $("floorBack").innerHTML = `<span aria-hidden="true">←</span> ${esc(v.name)}`;
    set("floorVilla", `${v.name} · ${v.price}`); set("floorName", levelName());
    set("floorNote", made ? X.illus + (made.of ? " " + X.illusOf.replace("{villa}", V.find((o) => o.key === made.of).name) : "") : X.note);
    $("dots").innerHTML = l.rooms.map((r, k) => {
      const s = spot(k), has = roomPics(r[0]).length > 0, side = s[0] < 0.22 ? " tl" : s[0] > 0.78 ? " tr" : "";
      return `<button type="button" class="fp-dot${has ? " has" : ""}${side}${s[1] < 0.2 ? " below" : ""}" data-k="${k}" style="left:${(s[0] * 100).toFixed(2)}%;top:${(s[1] * 100).toFixed(2)}%" aria-label="${esc(r[0])}${r[1] ? ", " + num(r[1]) + " square metres" : ""}${has ? ", see pictures" : ""}"><span class="tip"><b>${esc(r[0])}</b><small>${esc(size(r))}${has ? `${r[1] ? " · " : ""}${esc(X.see)} →` : ""}</small></span></button>`;
    }).join("");
    layout();
  }
  function setLevel(k) { S.level = k; S.room = -1; renderFloor(); }

  // ---------- step: a room and its pictures ----------
  // Every picture on this floor, once each, in the order of its rooms: the row of small previews, and what the arrows walk through.
  function floorPics() {
    const seen = new Set(), out = [];
    level().rooms.forEach((r, k) => roomPics(r[0]).forEach((id, p) => { if (!seen.has(id)) { seen.add(id); out.push({ k, p, id, name: r[0] }); } }));
    return out;
  }
  let stripKey = "";
  function openRoom(k, p = 0) {
    const r = level().rooms[k], pics = roomPics(r[0]), n = pics.length;
    if (!n) return;
    const was = S.view === "room";
    S.room = k; S.roomPic = ((p % n) + n) % n;
    const id = pics[S.roomPic], list = floorPics(), at = list.findIndex((e) => e.id === id), strip = $("rvThumbs"), key = `${villa().key}-${levelKey()}`;
    const full = pic(id), small = pic(id, true), alt = `${r[0]}, render`;
    if (loaded.has(full)) showRoomPic(full, alt, !was, !was);
    else {                    // not here yet: its small copy (already loaded for the previews) goes up at once, and turns sharp when the large one arrives
      showRoomPic(small, alt, true, !was);
      const im = new Image();
      im.onload = () => { loaded.add(full); seen.add(full); ["rvA", "rvB"].forEach((x) => { if ($(x).getAttribute("src") === small) $(x).src = full; }); };
      im.src = full;
    }
    $("rvBg").style.backgroundImage = `url("${pic(id, true)}")`;
    $("rvBack").innerHTML = `<span aria-hidden="true">←</span> ${esc(levelName())}`;
    set("rvName", r[0]);
    set("rvSize", `${r[1] ? size(r) + " · " : ""}${villa().name} · ${levelName()}`);
    set("rvCount", `${two(at + 1)} / ${two(list.length)}`);
    if (stripKey !== key) {
      stripKey = key;
      strip.innerHTML = list.length > 1 ? list.map((e, i) => `<button type="button" data-i="${i}" aria-label="${esc(e.name)}, picture ${i + 1} of ${list.length}"><img src="${pic(e.id, true)}" alt="" loading="lazy"><span>${esc(e.name)}</span></button>`).join("") : "";
    }
    [...strip.children].forEach((b, i) => b.classList.toggle("on", i === at));
    $("viewRoom").classList.toggle("single", list.length < 2);
    if (S.view !== "room") go("room");
    const cur = strip.children[at];
    if (cur) strip.scrollTo({ left: cur.offsetLeft - strip.clientWidth / 2 + cur.offsetWidth / 2, behavior: was && !reduced ? "smooth" : "auto" });
  }
  // Another picture of the floor: it stays in the room you are in when that room has it too, otherwise it takes you to its own room.
  function showFloorPic(i) {
    const list = floorPics(), n = list.length, e = list[((i % n) + n) % n];
    const mine = roomPics(level().rooms[S.room][0]).indexOf(e.id);
    if (mine >= 0) openRoom(S.room, mine); else openRoom(e.k, e.p);
  }
  function stepPic(d) {
    const id = roomPics(level().rooms[S.room][0])[S.roomPic];
    showFloorPic(floorPics().findIndex((e) => e.id === id) + d);
  }

  // ---------- location ----------
  function setLoc(k) {
    S.loc = k; const t = C.location.tabs[k];
    on([...$("locTabs").querySelectorAll("button")], k);
    $("locPanel").innerHTML = `<p>${esc(t.text)}</p><ul>${t.places.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>`;
  }

  // ---------- exteriors and interiors ----------
  function setExt(k, p = 0, quick) {
    const t = C.ext.tabs[k], n = t.pics.length;
    S.ext = k; S.extPic = ((p % n) + n) % n;
    on([...$("extTabs").querySelectorAll("button")], k);
    set("extName", t.name); set("extTabText", t.text);
    showExtPic(pic(t.pics[S.extPic]), `${t.name}, render ${S.extPic + 1}`, quick);
    $("extBg").style.backgroundImage = `url("${pic(t.pics[S.extPic], true)}")`;
    set("extCount", `${two(S.extPic + 1)} / ${two(n)}`);
    $("extStage").classList.toggle("single", n < 2);
  }

  // ---------- gallery ----------
  function galList() {
    const f = C.gallery.filters[S.filter][1], n = C.gallery.count;
    const ids = (l) => Array.from({ length: n[l] }, (_, i) => `${l}-${two(i + 1)}`);
    if (f === "*") return [...ids("a"), ...ids("b"), ...ids("c"), ...ids("i")].sort((x, y) => (+x.slice(2) - +y.slice(2)) || x.localeCompare(y));
    if (f === "i") return ids("i");
    return ids(V.find((v) => v.key === f).pics);
  }
  function renderGallery() {
    const list = galList();
    on([...$("galTabs").querySelectorAll("button")], S.filter);
    $("galGrid").innerHTML = list.slice(0, S.shown).map((id, k) => `<button type="button" data-k="${k}" aria-label="Open picture ${k + 1}"><img src="${pic(id, true)}" alt="" loading="lazy"></button>`).join("");
    $("galMore").hidden = list.length <= S.shown;
    set("galMore", `${C.gallery.more} (${list.length - S.shown})`);
  }
  function setFilter(k) { S.filter = k; S.shown = 12; renderGallery(); }
  function openLight(k) {
    const list = galList(), n = list.length;
    S.light = ((k % n) + n) % n;
    $("lightImg").src = pic(list[S.light]); $("lightImg").alt = `Render ${S.light + 1} of ${n}`;
    set("lightCount", `${two(S.light + 1)} / ${two(n)}`);
    $("light").hidden = false; document.documentElement.classList.add("locked");
  }
  function closeAll() { $("light").hidden = true; $("gate").hidden = true; document.documentElement.classList.remove("locked"); }

  // ---------- the download box ----------
  function openGate(kind) {
    set("gateEyebrow", C.gate.title);
    set("gateTitle", kind === "plans" ? `Download ${villa().name} Plans` : `Download ${C.name} Brochure`);
    set("gateText", C.gate.text); set("gateButton", C.gate.button);
    $("gateForm").reset(); $("gateMsg").textContent = ""; $("gateMsg").className = "form-msg";
    $("gate").hidden = false; document.documentElement.classList.add("locked");
  }

  // ---------- everything that is built once ----------
  function build() {
    const links = C.nav.map((n) => `<a href="#${n[1]}">${esc(n[0])}</a>`).join("");
    $("nav").innerHTML = links; $("footNav").innerHTML = links;
    set("visit", C.visit);
    set("heroPlace", C.place); set("heroText", C.hero.text); set("heroFrom", C.from); set("heroCta", C.hero.cta);
    set("heroPickTitle", C.hero.pick); set("heroHint", C.hero.hint[touch ? 1 : 0]);
    $("heroAll").innerHTML = `${esc(X.all)} <span aria-hidden="true">→</span>`;
    $("houseBack").innerHTML = `<span aria-hidden="true">←</span> ${esc(X.all)}`;

    // all villas, from above
    const A = STAGE.aerial;
    set("chEyebrow", X.all); set("chTitle", X.aerialTitle); set("chText", X.chooseText); set("aerialHint", X.siteHint[touch ? 1 : 0]);
    $("chooseList").innerHTML = V.map((v, k) => `<li><button type="button" data-villa="${k}"><i class="status ${v.open ? "" : "ask"}"><i></i></i><b>${esc(v.name)}</b><span>${esc(v.beds)} ${esc(X.bed)} · ${esc(v.built)}</span><em>${esc(v.price)}</em><u aria-hidden="true">→</u></button></li>`).join("");
    $("aerialSvg").innerHTML = `<path class="dim" fill-rule="evenodd" d="M0 0H2000V1619H0Z ${V.map((v) => "M" + pts(A[v.key].poly, 2000, 1619).split(" ").join("L") + "Z").join(" ")}"></path>` +
      V.map((v, k) => `<polygon data-villa="${k}" points="${pts(A[v.key].poly, 2000, 1619)}"></polygon>`).join("");
    $("aerialPins").innerHTML = V.map((v, k) => `<button type="button" class="pin${v.open ? "" : " ask"}" data-villa="${k}" style="left:${(A[v.key].at[0] * 100).toFixed(2)}%;top:${(A[v.key].at[1] * 100).toFixed(2)}%" aria-label="${esc(v.name)}, ${esc(v.price)}"><b>${k + 1}</b><span>${esc(v.name)}<small>${esc(v.beds)} bedrooms · ${esc(v.price)}</small></span></button>`).join("");
    set("floorHint", X.floorHint[touch ? 1 : 0]); set("rvNote", X.picNote);

    const W = C.welcome;
    set("welEyebrow", W.eyebrow); set("welTitle", W.title); set("welFrom", C.from); set("welButton", W.button);
    $("welText").innerHTML = W.text.map((t) => `<p>${esc(t)}</p>`).join("");
    $("welFacts").innerHTML = W.facts.map((f) => `<div><dd>${esc(f[0])}</dd><dt>${esc(f[1])}</dt></div>`).join("");
    $("welPics").innerHTML = `<img src="${pic(W.pics[0])}" alt="A villa seen from its garden and pool" loading="lazy"><img src="${pic(W.pics[1], true)}" alt="Living room render" loading="lazy">`;

    const L = C.location;
    set("locEyebrow", L.eyebrow); set("locTitle", L.title); set("locButton", L.button); $("locButton").href = C.maps; $("locPic").src = pic(L.pic);
    $("locTabs").innerHTML = L.tabs.map((t, k) => `<button type="button" role="tab" data-k="${k}">${esc(t.name)}</button>`).join("");

    const H = C.villasHead;
    set("vilEyebrow", H.eyebrow); set("vilTitle", H.title); set("vilExplore", H.explore); set("vilBrochure", H.brochure);
    $("vilTabs").innerHTML = V.map((v, k) => `<button type="button" role="tab" data-villa="${k}">${esc(v.name)}</button>`).join("");

    const E = C.ext;
    set("extEyebrow", E.eyebrow); set("extTitle", E.title); set("extText", E.text);
    $("extTabs").innerHTML = E.tabs.map((t, k) => `<button type="button" role="tab" data-k="${k}">${esc(t.name)}</button>`).join("");

    const G = C.gallery;
    set("galEyebrow", G.eyebrow); set("galTitle", G.title);
    $("galTabs").innerHTML = G.filters.map((f, k) => `<button type="button" role="tab" data-k="${k}">${esc(f[0])}</button>`).join("");

    set("mapEyebrow", C.map.eyebrow); set("mapTitle", C.map.title); set("mapText", C.map.text); set("mapButton", C.map.button); $("mapButton").href = C.maps;

    const K = C.contact, F = K.fields, tel = `tel:${C.phone.replace(/\s/g, "")}`;
    set("conEyebrow", K.eyebrow); set("conTitle", K.title); set("conText", K.text);
    for (const id of ["conPhone", "footPhone"]) { set(id, C.phone); $(id).href = tel; }
    for (const id of ["conMail", "footMail"]) { set(id, C.email); $(id).href = `mailto:${C.email}`; }
    set("conOffice", C.office);
    $("conFacts").innerHTML = K.facts.map((f) => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join("");
    set("fFirst", F.first); set("fLast", F.last); set("fEmail", F.email); set("fPhone", F.phone); set("fWho", F.who); set("fVilla", F.villa); set("fGdpr", K.gdpr); set("fButton", K.button);
    $("fWhoSel").innerHTML = K.who.map((w) => `<option>${esc(w)}</option>`).join("");
    $("fVillaSel").innerHTML = `<option>${esc(K.any)}</option>` + V.map((v) => `<option>${esc(v.name)}</option>`).join("");
    set("footAgent", C.agent); $("footAgent").href = C.agentUrl; set("footRights", C.footer.rights); set("footDemo", C.footer.demo);

    FIT.forEach((id) => $(id).addEventListener("load", (e) => fit(e.target)));

    // ----- clicks -----
    document.addEventListener("click", (e) => {
      const vb = e.target.closest("[data-villa]");
      if (vb) { if (vb.closest("#choose")) openVilla(+vb.dataset.villa); else setVilla(+vb.dataset.villa); }      // a villa picked from above opens its house
      const fb = e.target.closest("[data-floor]");
      if (fb) { setLevel(+fb.dataset.floor); go("floor"); }                                    // a floor picked on the house opens its plan, in place
      const goTo = e.target.closest("[data-go]");
      if (goTo) go(goTo.dataset.go);
      if (e.target.closest("#houseBack") || (S.over && e.target.closest('a[href^="#"]'))) closeOver();      // leaving the opened villa, by Back or by any link to a part of the page
      const g = e.target.closest("[data-gate]"); if (g) openGate(g.dataset.gate);
      if (e.target.closest("[data-close]") || e.target === $("gate") || e.target === $("light")) closeAll();
    });
    // moving over a villa or a floor lights it up, on the picture and in the list beside it
    const glow = (boxes, attr) => {
      const all = () => boxes.flatMap((b) => [...b.querySelectorAll(`[data-${attr}]`)]);
      const hov = (k) => all().forEach((b) => b.classList.toggle("hov", b.dataset[attr] === k));
      boxes.forEach((box) => {
        box.addEventListener("pointerover", (e) => { const b = e.target.closest(`[data-${attr}]`); hov(b ? b.dataset[attr] : null); });
        box.addEventListener("pointerleave", () => hov(null));
      });
    };
    glow([$("aerialPic"), $("chooseList")], "villa");
    for (const box of [$("aerialPic"), $("chooseList"), $("vilTabs")]) box.addEventListener("pointerover", (e) => { const b = e.target.closest("[data-villa]"); if (b) villaAhead(V[+b.dataset.villa]); }); glow([$("heroPic"), $("heroPick")], "floor");
    $("vilExplore").addEventListener("click", () => openVilla(S.v));
    $("dots").addEventListener("pointerover", (e) => { const b = e.target.closest(".has"); if (b) roomPics(level().rooms[+b.dataset.k][0]).forEach((p) => preload(pic(p))); });
    $("dots").addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]"); if (!b) return;
      const k = +b.dataset.k;
      if (b.classList.contains("has")) openRoom(k);
      else $("dots").querySelectorAll(".fp-dot").forEach((d) => d.classList.toggle("on", d === b && !d.classList.contains("on")));      // no picture: the name and size stay up
    });
    $("rvThumbs").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) showFloorPic(+b.dataset.i); });
    $("rvPrev").addEventListener("click", () => stepPic(-1));
    $("rvNext").addEventListener("click", () => stepPic(1));
    $("locTabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setLoc(+b.dataset.k); });
    $("extTabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setExt(+b.dataset.k); });
    $("extPrev").addEventListener("click", () => setExt(S.ext, S.extPic - 1));
    $("extNext").addEventListener("click", () => setExt(S.ext, S.extPic + 1));
    $("galTabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setFilter(+b.dataset.k); });
    $("galGrid").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) openLight(+b.dataset.k); });
    $("galMore").addEventListener("click", () => { S.shown = 999; renderGallery(); });
    $("lightPrev").addEventListener("click", () => openLight(S.light - 1));
    $("lightNext").addEventListener("click", () => openLight(S.light + 1));
    let sx = null, sbox = null;
    for (const box of [$("extStage"), $("light"), $("viewRoom")]) box.addEventListener("pointerdown", (e) => { if (!e.target.closest("button")) { sx = e.clientX; sbox = box; } });
    window.addEventListener("pointerup", (e) => {
      if (sx == null) return; const dx = e.clientX - sx, box = sbox, step = dx < 0 ? 1 : -1; sx = null;
      if (Math.abs(dx) < 50) return;
      if (box === $("light")) openLight(S.light + step); else if (box === $("viewRoom")) stepPic(step); else setExt(S.ext, S.extPic + step);
    });
    window.addEventListener("keydown", (e) => {
      const boxOpen = !$("light").hidden || !$("gate").hidden, atTop = (S.over || scrollY < innerHeight * 0.5) && !e.target.closest("input, select, textarea");
      if (e.key === "Escape") { if (boxOpen) closeAll(); else if ((S.view !== "house" || S.over) && atTop) back(); $("top").classList.remove("open"); }
      if (!$("light").hidden) { if (e.key === "ArrowRight") openLight(S.light + 1); if (e.key === "ArrowLeft") openLight(S.light - 1); }
      else if (S.view === "room" && atTop && !boxOpen) { if (e.key === "ArrowRight") stepPic(1); if (e.key === "ArrowLeft") stepPic(-1); }
    });
    const mail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
    $("form").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target, good = f.first.value.trim() && mail(f.email.value) && f.gdpr.checked, msg = $("formMsg");
      msg.textContent = good ? K.ok : K.bad; msg.className = "form-msg " + (good ? "good" : "bad");
      if (good) { const keep = f.villa.selectedIndex; f.reset(); f.villa.selectedIndex = keep; }
    });
    $("gateForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target, good = f.name.value.trim() && mail(f.email.value), msg = $("gateMsg");
      msg.textContent = good ? C.gate.ok : C.gate.bad; msg.className = "form-msg " + (good ? "good" : "bad");
      if (good) f.reset();
    });
    $("burger").addEventListener("click", () => { const open = $("top").classList.toggle("open"); $("burger").setAttribute("aria-expanded", open); });
    $("nav").addEventListener("click", () => { $("top").classList.remove("open"); $("burger").setAttribute("aria-expanded", "false"); });

    // ----- things that appear as you reach them, and the header -----
    const io = new IntersectionObserver((list) => list.forEach((x) => { if (x.isIntersecting) x.target.classList.add("in"); }), { threshold: 0.12 });
    document.querySelectorAll("main > section").forEach((s) => io.observe(s));
    const sections = [...document.querySelectorAll("main > section")], navLinks = [...$("nav").querySelectorAll("a")];
    const chrome = () => {
      let active = "";
      sections.forEach((s) => { const r = s.getBoundingClientRect(); if (r.top <= innerHeight * 0.4 && r.bottom > innerHeight * 0.4) active = s.id; });
      $("top").classList.toggle("solid", scrollY > 40);
      navLinks.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + active));
    };
    addEventListener("scroll", chrome, { passive: true });
    addEventListener("resize", () => { chrome(); layout(); });
    chrome();
  }

  build();
  setVilla(0, true); setLoc(0); setExt(0, 0, true); renderGallery();
  document.documentElement.classList.add("ready");
  fetch("assets/plans/renders.json", { cache: "no-store" }).then((r) => (r.ok ? r.json() : {})).then((j) => { RENDERS = j || {}; renderHouse(true); renderFloor(); setTimeout(() => V.forEach(villaAhead), 2500); }).catch(() => {});
  window.__jardines = { S, C, V, setVilla, openVilla, closeOver, go, back, setLevel, openRoom, showFloorPic, stepPic, setLoc, setExt, setFilter, openLight, openGate, closeAll };
})();
