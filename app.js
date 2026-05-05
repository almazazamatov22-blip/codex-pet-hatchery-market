const STORAGE_KEY = "pet_arena_rovio_v4";
const MANIFEST_PATH = "./data/pets-manifest.json";
const GRID_COLS = 8;
const GRID_ROWS = 9;
const ATLAS_PAGE_SIZE = 36;
const MARKET_SIZE = 8;
const DEFAULT_FRAME_MS = 130;

const ANIMATION_STATES = [
  { id: "idle", label: "Idle", row: 0, frames: 6, frameMs: 180 },
  { id: "run-right", label: "Run Right", row: 1, frames: 8, frameMs: 110 },
  { id: "run-left", label: "Run Left", row: 2, frames: 8, frameMs: 110 },
  { id: "waving", label: "Waving", row: 3, frames: 4, frameMs: 170 },
  { id: "jumping", label: "Jumping", row: 4, frames: 5, frameMs: 130 },
  { id: "failed", label: "Failed", row: 5, frames: 8, frameMs: 120 },
  { id: "waiting", label: "Waiting", row: 6, frames: 6, frameMs: 150 },
  { id: "running", label: "Running", row: 7, frames: 6, frameMs: 110 },
  { id: "review", label: "Review", row: 8, frames: 6, frameMs: 160 }
];

const TAB_IDS = ["guide", "hatchery", "atlas", "animations", "market"];

const ui = {
  tabs: document.querySelectorAll(".tab-btn"),
  panels: TAB_IDS.reduce((acc, tab) => {
    acc[tab] = document.getElementById(`panel-${tab}`);
    return acc;
  }, {}),
  hatchBtn: document.getElementById("hatch-btn"),
  hatchBtnPanel: document.getElementById("hatch-btn-panel"),
  gotoMarketBtn: document.getElementById("goto-market-btn"),
  coinsValue: document.getElementById("coins-value"),
  petsValue: document.getElementById("pets-value"),
  manifestTotal: document.getElementById("manifest-total"),
  activePetLabel: document.getElementById("active-pet-label"),
  animationChipList: document.getElementById("animation-chip-list"),
  collectionGrid: document.getElementById("collection-grid"),
  atlasSearch: document.getElementById("atlas-search"),
  atlasKind: document.getElementById("atlas-kind"),
  atlasCount: document.getElementById("atlas-count"),
  atlasGrid: document.getElementById("atlas-grid"),
  atlasLoadMore: document.getElementById("atlas-load-more"),
  stateButtons: document.getElementById("state-buttons"),
  animPetTitle: document.getElementById("anim-pet-title"),
  animPetMeta: document.getElementById("anim-pet-meta"),
  animPreviewCanvas: document.getElementById("anim-preview-canvas"),
  animStateLabel: document.getElementById("anim-state-label"),
  animStateGrid: document.getElementById("anim-state-grid"),
  marketBuyList: document.getElementById("market-buy-list"),
  marketSellList: document.getElementById("market-sell-list"),
  petCharacter: document.getElementById("pet-character"),
  petCanvas: document.getElementById("pet-canvas"),
  petBubble: document.getElementById("pet-bubble")
};

const imageCache = new Map();
const spritePlayers = [];
const state = loadState();

let manifest = [];
let manifestBySlug = new Map();
let atlasFiltered = [];
let atlasVisible = ATLAS_PAGE_SIZE;
let selectedAnimPetId = null;
let selectedAnimStateId = "idle";
let bubbleTimer = null;

const petRuntime = {
  x: 190,
  y: 240,
  targetX: 380,
  targetY: 260,
  dragging: false,
  dragDx: 0,
  dragDy: 0
};

const roamingPlayer = new SpritePlayer(ui.petCanvas, 192, 208);
const previewPlayer = new SpritePlayer(ui.animPreviewCanvas, 192, 208);

init().catch((error) => {
  console.error(error);
  say("Failed to initialize pet data.");
});

async function init() {
  bindTabs();
  bindCoreActions();
  renderAnimationChips();
  bindPetDrag();
  bindWindowReactions();

  await loadManifest();
  normalizeStateAfterManifest();
  renderAll();
  resetPetPosition();
  runRoamingLoop();
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState();
    return JSON.parse(raw);
  } catch {
    return initialState();
  }
}

function initialState() {
  return {
    coins: 1200,
    starterClaimed: false,
    nextPetId: 1,
    pets: [],
    activePetId: null,
    marketOffers: []
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

async function loadManifest() {
  let data = null;

  try {
    const localRes = await fetch(MANIFEST_PATH, { cache: "no-store" });
    if (localRes.ok) {
      data = await localRes.json();
    }
  } catch {
    data = null;
  }

  if (!data) {
    const remoteRes = await fetch("https://petdex.crafter.run/api/manifest", { cache: "no-store" });
    if (!remoteRes.ok) {
      throw new Error(`Manifest error: ${remoteRes.status}`);
    }
    data = await remoteRes.json();
  }

  const list = Array.isArray(data.pets) ? data.pets : [];
  manifest = list
    .filter((pet) => typeof pet.slug === "string" && typeof pet.spritesheetUrl === "string")
    .map((pet) => ({
      slug: pet.slug,
      displayName: pet.displayName || pet.slug,
      kind: pet.kind || "unknown",
      submittedBy: pet.submittedBy || "unknown",
      spritesheetUrl: pet.spritesheetUrl,
      petJsonUrl: pet.petJsonUrl || "",
      zipUrl: pet.zipUrl || ""
    }));

  manifest.sort((a, b) => a.displayName.localeCompare(b.displayName));
  manifestBySlug = new Map(manifest.map((pet) => [pet.slug, pet]));
}

function normalizeStateAfterManifest() {
  if (typeof state.coins !== "number") state.coins = 1200;
  if (typeof state.nextPetId !== "number" || state.nextPetId < 1) state.nextPetId = 1;
  if (!Array.isArray(state.pets)) state.pets = [];
  if (!Array.isArray(state.marketOffers)) state.marketOffers = [];

  state.pets = state.pets.filter((pet) => manifestBySlug.has(pet.slug));
  state.marketOffers = state.marketOffers.filter((offer) => manifestBySlug.has(offer.slug));

  if (state.pets.length > 0) {
    const maxId = Math.max(...state.pets.map((pet) => pet.id || 0), 0);
    state.nextPetId = Math.max(state.nextPetId, maxId + 1);
  }

  if (typeof state.starterClaimed !== "boolean") {
    state.starterClaimed = state.pets.length > 0;
  }

  if (state.activePetId && !state.pets.some((pet) => pet.id === state.activePetId)) {
    state.activePetId = state.pets[0]?.id || null;
  }
  if (!state.activePetId && state.pets.length > 0) {
    state.activePetId = state.pets[0].id;
  }

  refillMarketOffers();

  if (!selectedAnimPetId) {
    selectedAnimPetId = state.activePetId || state.pets[0]?.id || null;
  }

  saveState();
}

function bindTabs() {
  ui.tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tabId = btn.dataset.tab;
      if (TAB_IDS.includes(tabId)) {
        setActiveTab(tabId);
      }
    });
  });
}

function setActiveTab(tabId) {
  ui.tabs.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
  });
  TAB_IDS.forEach((id) => {
    const panel = ui.panels[id];
    if (!panel) return;
    panel.classList.toggle("active", id === tabId);
  });
}

function bindCoreActions() {
  if (ui.hatchBtn) ui.hatchBtn.addEventListener("click", hatchStarterPet);
  if (ui.hatchBtnPanel) ui.hatchBtnPanel.addEventListener("click", hatchStarterPet);
  if (ui.gotoMarketBtn) {
    ui.gotoMarketBtn.addEventListener("click", () => {
      setActiveTab("market");
    });
  }

  ui.atlasSearch.addEventListener("input", () => {
    atlasVisible = ATLAS_PAGE_SIZE;
    renderAtlas();
  });

  ui.atlasKind.addEventListener("change", () => {
    atlasVisible = ATLAS_PAGE_SIZE;
    renderAtlas();
  });

  ui.atlasLoadMore.addEventListener("click", () => {
    atlasVisible += ATLAS_PAGE_SIZE;
    renderAtlas();
  });
}

function bindPetDrag() {
  ui.petCharacter.addEventListener("pointerdown", (event) => {
    if (!activePet()) {
      say("Hatch the starter egg first.");
      return;
    }
    petRuntime.dragging = true;
    petRuntime.dragDx = event.clientX - petRuntime.x;
    petRuntime.dragDy = event.clientY - petRuntime.y;
    ui.petCharacter.classList.add("dragging");
    ui.petCharacter.setPointerCapture(event.pointerId);
    roamingPlayer.setAnimation("jumping");
    say("Pet grabbed.");
  });

  ui.petCharacter.addEventListener("pointermove", (event) => {
    if (!petRuntime.dragging) return;
    petRuntime.x = clamp(event.clientX - petRuntime.dragDx, 0, maxPetX());
    petRuntime.y = clamp(event.clientY - petRuntime.dragDy, 0, maxPetY());
    syncPetPosition();
  });

  const stopDrag = () => {
    if (!petRuntime.dragging) return;
    petRuntime.dragging = false;
    ui.petCharacter.classList.remove("dragging");
    roamingPlayer.setAnimation("idle");
    petRuntime.targetX = Math.random() * maxPetX();
    petRuntime.targetY = Math.random() * maxPetY();
    say("Pet released.");
  };

  ui.petCharacter.addEventListener("pointerup", stopDrag);
  ui.petCharacter.addEventListener("pointercancel", stopDrag);
}

function bindWindowReactions() {
  window.addEventListener("resize", () => {
    petRuntime.x = clamp(petRuntime.x, 0, maxPetX());
    petRuntime.y = clamp(petRuntime.y, 0, maxPetY());
    petRuntime.targetX = Math.random() * maxPetX();
    petRuntime.targetY = Math.random() * maxPetY();
    syncPetPosition();
  });
}

function renderAll() {
  renderStats();
  renderHatchButtons();
  renderCollection();
  renderAtlas();
  renderAnimationPanel();
  renderMarket();
  applyRoamingSprite();
}

function renderStats() {
  ui.coinsValue.textContent = String(Math.floor(state.coins));
  ui.petsValue.textContent = String(state.pets.length);
  ui.manifestTotal.textContent = String(manifest.length);

  const pet = activePet();
  ui.activePetLabel.textContent = pet
    ? `Active pet: ${pet.displayName} ${pet.serial}`
    : "Active pet: -";
}

function renderHatchButtons() {
  const disabled = state.starterClaimed;
  const text = disabled ? "Starter Egg Already Used" : "Hatch Starter Egg";
  if (ui.hatchBtn) {
    ui.hatchBtn.disabled = disabled;
    ui.hatchBtn.textContent = text;
  }
  if (ui.hatchBtnPanel) {
    ui.hatchBtnPanel.disabled = disabled;
    ui.hatchBtnPanel.textContent = text;
  }
}

function renderAnimationChips() {
  ui.animationChipList.innerHTML = ANIMATION_STATES.map(
    (item) => `<span class="chip">Row ${item.row}: ${item.label} (${item.frames})</span>`
  ).join("");
}

function hatchStarterPet() {
  if (state.starterClaimed) {
    say("Starter egg already used.");
    return;
  }
  if (manifest.length === 0) {
    say("Manifest is not loaded yet.");
    return;
  }

  const entry = randomEntry(manifest);
  const newborn = createOwnedPet(entry);
  state.pets.push(newborn);
  state.activePetId = newborn.id;
  state.starterClaimed = true;
  selectedAnimPetId = newborn.id;
  saveState();
  renderAll();
  say(`Hatched ${newborn.displayName} ${newborn.serial}`);
}

function createOwnedPet(entry) {
  const id = state.nextPetId;
  state.nextPetId += 1;
  return {
    id,
    serial: `#${id}`,
    slug: entry.slug,
    displayName: entry.displayName,
    kind: entry.kind,
    submittedBy: entry.submittedBy,
    spritesheetUrl: entry.spritesheetUrl,
    petJsonUrl: entry.petJsonUrl,
    zipUrl: entry.zipUrl,
    rarity: rarityFromSlug(entry.slug),
    bornAt: new Date().toISOString()
  };
}

function rarityFromSlug(slug) {
  const mod = hashValue(slug) % 100;
  if (mod > 96) return "legendary";
  if (mod > 85) return "epic";
  if (mod > 68) return "rare";
  if (mod > 45) return "uncommon";
  return "common";
}

function rarityMultiplier(rarity) {
  if (rarity === "legendary") return 2.3;
  if (rarity === "epic") return 1.7;
  if (rarity === "rare") return 1.35;
  if (rarity === "uncommon") return 1.12;
  return 1;
}

function basePrice(entry, rarity) {
  const kindFactor = entry.kind === "character" ? 1.06 : entry.kind === "creature" ? 1.12 : 1;
  return Math.round((210 + (hashValue(entry.slug) % 180)) * rarityMultiplier(rarity) * kindFactor);
}

function activePet() {
  return state.pets.find((pet) => pet.id === state.activePetId) || null;
}

function petById(id) {
  return state.pets.find((pet) => pet.id === id) || null;
}

function renderCollection() {
  if (state.pets.length === 0) {
    ui.collectionGrid.innerHTML = `
      <article class="card">
        <h3>No Pets Yet</h3>
        <p>Use your starter egg to get your first pet.</p>
      </article>
    `;
    return;
  }

  ui.collectionGrid.innerHTML = state.pets.map((pet) => {
    const isActive = pet.id === state.activePetId;
    return `
      <article class="card">
        <div class="pet-head">
          <div>
            <h3>${escapeHtml(pet.displayName)} ${pet.serial}</h3>
            <p>${escapeHtml(pet.slug)}</p>
          </div>
          <div class="sprite-thumb">
            <canvas width="192" height="208" class="thumb-canvas" data-sprite="${escapeHtml(pet.spritesheetUrl)}"></canvas>
          </div>
        </div>
        <div class="pet-meta">
          <span class="badge">${escapeHtml(pet.kind)}</span>
          <span class="badge">${escapeHtml(pet.rarity)}</span>
          <span class="badge">${isActive ? "active" : "standby"}</span>
        </div>
        <div class="collection-actions">
          <button type="button" class="select-btn" data-select-pet="${pet.id}" ${isActive ? "disabled" : ""}>
            ${isActive ? "Active" : "Set Active"}
          </button>
          <button type="button" class="secondary-btn" data-preview-pet="${pet.id}">
            View Animations
          </button>
        </div>
      </article>
    `;
  }).join("");

  ui.collectionGrid.querySelectorAll("button[data-select-pet]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.selectPet);
      const pet = petById(id);
      if (!pet) return;
      state.activePetId = id;
      saveState();
      renderAll();
      say(`Active: ${pet.displayName} ${pet.serial}`);
    });
  });

  ui.collectionGrid.querySelectorAll("button[data-preview-pet]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.previewPet);
      if (!petById(id)) return;
      selectedAnimPetId = id;
      renderAnimationPanel();
      setActiveTab("animations");
    });
  });

  hydrateThumbCanvases(ui.collectionGrid);
}

function renderAtlas() {
  const query = ui.atlasSearch.value.trim().toLowerCase();
  const kind = ui.atlasKind.value;

  atlasFiltered = manifest.filter((pet) => {
    if (kind !== "all" && pet.kind !== kind) return false;
    if (!query) return true;
    return pet.displayName.toLowerCase().includes(query) || pet.slug.toLowerCase().includes(query);
  });

  const visible = atlasFiltered.slice(0, atlasVisible);
  ui.atlasCount.textContent = `Showing ${visible.length} of ${atlasFiltered.length}`;

  ui.atlasGrid.innerHTML = visible.map((pet) => {
    const price = buyPriceForEntry(pet);
    return `
      <article class="card">
        <div class="pet-head">
          <div>
            <h3>${escapeHtml(pet.displayName)}</h3>
            <p>${escapeHtml(pet.slug)}</p>
          </div>
          <div class="sprite-thumb">
            <canvas width="192" height="208" class="thumb-canvas" data-sprite="${escapeHtml(pet.spritesheetUrl)}"></canvas>
          </div>
        </div>
        <div class="pet-meta">
          <span class="badge">${escapeHtml(pet.kind)}</span>
          <span class="badge">by ${escapeHtml(pet.submittedBy)}</span>
        </div>
        <div class="atlas-card-actions">
          <span class="price">${price} coins</span>
          <button type="button" class="buy-btn" data-buy-slug="${escapeHtml(pet.slug)}">Buy</button>
        </div>
      </article>
    `;
  }).join("");

  ui.atlasGrid.querySelectorAll("button[data-buy-slug]").forEach((btn) => {
    btn.addEventListener("click", () => {
      buyPetFromAtlas(btn.dataset.buySlug);
    });
  });

  ui.atlasLoadMore.style.display = atlasVisible >= atlasFiltered.length ? "none" : "inline-flex";
  hydrateThumbCanvases(ui.atlasGrid);
}

function buyPriceForEntry(entry) {
  const rarity = rarityFromSlug(entry.slug);
  const randomFactor = 0.95 + ((hashValue(`price-${entry.slug}`) % 20) / 100);
  return Math.round(basePrice(entry, rarity) * randomFactor);
}

function buyPetFromAtlas(slug) {
  const entry = manifestBySlug.get(slug);
  if (!entry) return;
  const price = buyPriceForEntry(entry);
  if (state.coins < price) {
    say("Not enough coins.");
    return;
  }

  state.coins -= price;
  const pet = createOwnedPet(entry);
  state.pets.push(pet);
  if (!state.activePetId) state.activePetId = pet.id;
  selectedAnimPetId = pet.id;
  saveState();
  renderAll();
  say(`Bought ${pet.displayName} ${pet.serial}`);
}

function renderAnimationPanel() {
  const pet = petById(selectedAnimPetId) || activePet();
  if (!pet) {
    ui.animPetTitle.textContent = "No pet selected";
    ui.animPetMeta.textContent = "Hatch or buy a pet first.";
    ui.stateButtons.innerHTML = "";
    ui.animStateGrid.innerHTML = "";
    previewPlayer.clear();
    ui.animStateLabel.textContent = "Idle";
    return;
  }

  selectedAnimPetId = pet.id;
  const activeState = stateById(selectedAnimStateId) || ANIMATION_STATES[0];

  ui.animPetTitle.textContent = `${pet.displayName} ${pet.serial}`;
  ui.animPetMeta.textContent = `${pet.slug} • ${pet.kind} • ${pet.rarity}`;

  ui.stateButtons.innerHTML = ANIMATION_STATES.map(
    (item) => `<button type="button" data-state="${item.id}" class="${item.id === activeState.id ? "active" : ""}">${item.label}</button>`
  ).join("");

  ui.stateButtons.querySelectorAll("button[data-state]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedAnimStateId = btn.dataset.state;
      renderAnimationPanel();
    });
  });

  previewPlayer.setSprite(pet.spritesheetUrl);
  previewPlayer.setAnimation(activeState.id);
  ui.animStateLabel.textContent = activeState.label;

  ui.animStateGrid.innerHTML = ANIMATION_STATES.map(
    (item) => `
      <article class="anim-mini">
        <canvas width="192" height="208" data-mini-sprite="${escapeHtml(pet.spritesheetUrl)}" data-mini-state="${item.id}"></canvas>
        <p>${item.label} • row ${item.row} • ${item.frames} frames</p>
      </article>
    `
  ).join("");

  hydrateMiniAnimators();
}

function renderMarket() {
  refillMarketOffers();

  ui.marketBuyList.innerHTML = state.marketOffers.map((offer) => {
    const entry = manifestBySlug.get(offer.slug);
    if (!entry) return "";
    return `
      <article class="card">
        <div class="pet-head">
          <div>
            <h3>${escapeHtml(entry.displayName)}</h3>
            <p>${escapeHtml(entry.slug)}</p>
          </div>
          <div class="sprite-thumb">
            <canvas width="192" height="208" class="thumb-canvas" data-sprite="${escapeHtml(entry.spritesheetUrl)}"></canvas>
          </div>
        </div>
        <div class="pet-meta">
          <span class="badge">${escapeHtml(entry.kind)}</span>
          <span class="badge">offer</span>
        </div>
        <div class="market-actions">
          <span class="price">${offer.price} coins</span>
          <button type="button" class="buy-btn" data-market-buy="${escapeHtml(offer.offerId)}">Buy</button>
        </div>
      </article>
    `;
  }).join("");

  ui.marketSellList.innerHTML = state.pets.length ? state.pets.map((pet) => {
    const entry = manifestBySlug.get(pet.slug);
    if (!entry) return "";
    const price = Math.round(basePrice(entry, pet.rarity) * 0.82);
    const mustKeep = state.pets.length === 1 && pet.id === state.activePetId;
    return `
      <article class="card">
        <div class="pet-head">
          <div>
            <h3>${escapeHtml(pet.displayName)} ${pet.serial}</h3>
            <p>${escapeHtml(pet.slug)}</p>
          </div>
          <div class="sprite-thumb">
            <canvas width="192" height="208" class="thumb-canvas" data-sprite="${escapeHtml(pet.spritesheetUrl)}"></canvas>
          </div>
        </div>
        <div class="pet-meta">
          <span class="badge">${escapeHtml(pet.rarity)}</span>
          <span class="badge">${escapeHtml(pet.kind)}</span>
        </div>
        <div class="market-actions">
          <span class="price">${price} coins</span>
          <button type="button" class="sell-btn" data-market-sell="${pet.id}" ${mustKeep ? "disabled" : ""}>
            ${mustKeep ? "Cannot sell last active pet" : "Sell"}
          </button>
        </div>
      </article>
    `;
  }).join("") : `
    <article class="card">
      <h3>No pets to sell</h3>
      <p>Hatch or buy pets first.</p>
    </article>
  `;

  ui.marketBuyList.querySelectorAll("button[data-market-buy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      buyFromMarketOffer(btn.dataset.marketBuy);
    });
  });

  ui.marketSellList.querySelectorAll("button[data-market-sell]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sellOwnedPet(Number(btn.dataset.marketSell));
    });
  });

  hydrateThumbCanvases(ui.marketBuyList);
  hydrateThumbCanvases(ui.marketSellList);
}

function refillMarketOffers() {
  while (state.marketOffers.length < MARKET_SIZE && manifest.length > 0) {
    const entry = randomEntry(manifest);
    const rarity = rarityFromSlug(entry.slug);
    state.marketOffers.push({
      offerId: `offer-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      slug: entry.slug,
      price: Math.round(basePrice(entry, rarity) * (1 + Math.random() * 0.15))
    });
  }
}

function buyFromMarketOffer(offerId) {
  const idx = state.marketOffers.findIndex((offer) => offer.offerId === offerId);
  if (idx < 0) return;

  const offer = state.marketOffers[idx];
  const entry = manifestBySlug.get(offer.slug);
  if (!entry) return;

  if (state.coins < offer.price) {
    say("Not enough coins.");
    return;
  }

  state.coins -= offer.price;
  const pet = createOwnedPet(entry);
  state.pets.push(pet);
  state.marketOffers.splice(idx, 1);
  refillMarketOffers();
  saveState();
  renderAll();
  say(`Bought ${pet.displayName} ${pet.serial}`);
}

function sellOwnedPet(petId) {
  const idx = state.pets.findIndex((pet) => pet.id === petId);
  if (idx < 0) return;

  const pet = state.pets[idx];
  const entry = manifestBySlug.get(pet.slug);
  if (!entry) return;

  if (state.pets.length === 1 && state.activePetId === pet.id) {
    say("Cannot sell last active pet.");
    return;
  }

  const price = Math.round(basePrice(entry, pet.rarity) * 0.82);
  state.coins += price;
  state.pets.splice(idx, 1);

  if (state.activePetId === pet.id) {
    state.activePetId = state.pets[0]?.id || null;
  }
  if (selectedAnimPetId === pet.id) {
    selectedAnimPetId = state.activePetId || state.pets[0]?.id || null;
  }

  saveState();
  renderAll();
  say(`Sold ${pet.displayName} ${pet.serial}`);
}

function applyRoamingSprite() {
  const pet = activePet();
  if (!pet) {
    roamingPlayer.clear();
    return;
  }
  roamingPlayer.setSprite(pet.spritesheetUrl);
  roamingPlayer.setAnimation("idle");
}

function resetPetPosition() {
  petRuntime.x = clamp(window.innerWidth * 0.7, 0, maxPetX());
  petRuntime.y = clamp(window.innerHeight * 0.45, 0, maxPetY());
  petRuntime.targetX = Math.random() * maxPetX();
  petRuntime.targetY = Math.random() * maxPetY();
  syncPetPosition();
}

function runRoamingLoop() {
  const tick = () => {
    const pet = activePet();
    if (pet && !petRuntime.dragging) {
      const dx = petRuntime.targetX - petRuntime.x;
      const dy = petRuntime.targetY - petRuntime.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 6) {
        petRuntime.targetX = Math.random() * maxPetX();
        petRuntime.targetY = Math.random() * maxPetY();
        roamingPlayer.setAnimation("idle");
      } else {
        const speed = 1.45;
        petRuntime.x += (dx / dist) * speed;
        petRuntime.y += (dy / dist) * speed;
        roamingPlayer.setAnimation(dx >= 0 ? "run-right" : "run-left");
      }

      if (touchingBounds()) {
        petRuntime.targetX = Math.random() * maxPetX();
        petRuntime.targetY = Math.random() * maxPetY();
        roamingPlayer.setAnimation("failed");
      }

      petRuntime.x = clamp(petRuntime.x, 0, maxPetX());
      petRuntime.y = clamp(petRuntime.y, 0, maxPetY());
      syncPetPosition();
    }

    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
}

function touchingBounds() {
  return (
    petRuntime.x < 4 ||
    petRuntime.y < 4 ||
    petRuntime.x > maxPetX() - 4 ||
    petRuntime.y > maxPetY() - 4
  );
}

function syncPetPosition() {
  ui.petCharacter.style.left = `${petRuntime.x}px`;
  ui.petCharacter.style.top = `${petRuntime.y}px`;
}

function maxPetX() {
  return Math.max(0, window.innerWidth - ui.petCharacter.offsetWidth);
}

function maxPetY() {
  return Math.max(0, window.innerHeight - ui.petCharacter.offsetHeight);
}

function say(text) {
  ui.petBubble.textContent = text;
  ui.petBubble.classList.add("show");
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => {
    ui.petBubble.classList.remove("show");
  }, 1700);
}

function stateById(id) {
  return ANIMATION_STATES.find((item) => item.id === id) || null;
}

function randomEntry(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function hashValue(text) {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getImage(url) {
  if (!url) return Promise.reject(new Error("empty-url"));
  if (imageCache.has(url)) return imageCache.get(url);

  const promise = new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`image-load-failed: ${url}`));
    img.src = url;
  });

  imageCache.set(url, promise);
  return promise;
}

function hydrateThumbCanvases(root) {
  const canvases = root.querySelectorAll("canvas.thumb-canvas");
  canvases.forEach((canvas) => {
    drawThumb(canvas);
  });
}

async function drawThumb(canvas) {
  const url = canvas.dataset.sprite;
  if (!url) return;
  try {
    const img = await getImage(url);
    const ctx = canvas.getContext("2d");
    const cw = img.naturalWidth / GRID_COLS;
    const ch = img.naturalHeight / GRID_ROWS;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, cw, ch, 0, 0, canvas.width, canvas.height);
  } catch {
    // ignore thumb draw errors
  }
}

function hydrateMiniAnimators() {
  spritePlayers.forEach((player) => player.stop());
  spritePlayers.length = 0;

  ui.animStateGrid.querySelectorAll("canvas[data-mini-sprite]").forEach((canvas) => {
    const url = canvas.dataset.miniSprite;
    const stateId = canvas.dataset.miniState;
    const animState = stateById(stateId);
    if (!url || !animState) return;
    const player = new SpritePlayer(canvas, 192, 208);
    player.setSprite(url);
    player.setAnimation(animState.id);
    spritePlayers.push(player);
  });
}

class SpritePlayer {
  constructor(canvas, width, height) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.canvas.width = width;
    this.canvas.height = height;
    this.image = null;
    this.animation = ANIMATION_STATES[0];
    this.frameIndex = 0;
    this.lastTime = performance.now();
    this.acc = 0;
    this.running = true;
    this.loopHandle = requestAnimationFrame((time) => this.loop(time));
  }

  setSprite(url) {
    this.spriteUrl = url;
    getImage(url)
      .then((img) => {
        this.image = img;
        this.frameIndex = 0;
      })
      .catch(() => {
        this.image = null;
      });
  }

  setAnimation(stateId) {
    const next = stateById(stateId);
    if (!next) return;
    if (this.animation.id === next.id) return;
    this.animation = next;
    this.frameIndex = 0;
    this.acc = 0;
  }

  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.loopHandle);
  }

  loop(time) {
    if (!this.running) return;
    const dt = time - this.lastTime;
    this.lastTime = time;
    this.acc += dt;
    const frameMs = this.animation.frameMs || DEFAULT_FRAME_MS;
    if (this.acc >= frameMs) {
      this.acc = 0;
      this.frameIndex = (this.frameIndex + 1) % this.animation.frames;
    }
    this.draw();
    this.loopHandle = requestAnimationFrame((next) => this.loop(next));
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (!this.image) return;

    const cellW = this.image.naturalWidth / GRID_COLS;
    const cellH = this.image.naturalHeight / GRID_ROWS;
    const sourceX = this.frameIndex * cellW;
    const sourceY = this.animation.row * cellH;

    this.ctx.drawImage(
      this.image,
      sourceX,
      sourceY,
      cellW,
      cellH,
      0,
      0,
      this.canvas.width,
      this.canvas.height
    );
  }
}
