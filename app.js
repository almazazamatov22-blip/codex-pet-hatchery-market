const STORAGE_KEY = "pet_hatchery_market_v1";

const PET_LIBRARY = [
  {
    key: "cosmo",
    name: "Crafternauta",
    emoji: "🧑‍🚀",
    rarity: "rare",
    basePrice: 430,
    vibe: "heroic",
    description: "Космический исследователь с энергией первооткрывателя."
  },
  {
    key: "duo",
    name: "Duo",
    emoji: "🧠",
    rarity: "common",
    basePrice: 270,
    vibe: "wholesome",
    description: "Умный помощник, который любит совместные задачи."
  },
  {
    key: "noir-webling",
    name: "Noir Webling",
    emoji: "🕷️",
    rarity: "epic",
    basePrice: 560,
    vibe: "mischievous",
    description: "Тихий детектив, внимательно следит за интерфейсом."
  },
  {
    key: "miso",
    name: "Miso",
    emoji: "🐱",
    rarity: "common",
    basePrice: 260,
    vibe: "calm",
    description: "Кот-компаньон для спокойной рабочей атмосферы."
  },
  {
    key: "retriever",
    name: "Retriever",
    emoji: "🐶",
    rarity: "uncommon",
    basePrice: 330,
    vibe: "cheerful",
    description: "Активный и дружелюбный питомец с высоким энтузиазмом."
  },
  {
    key: "inari",
    name: "Inari",
    emoji: "🦊",
    rarity: "rare",
    basePrice: 470,
    vibe: "mystical",
    description: "Легкий и мистический питомец, любит резкие рывки."
  }
];

const TAB_IDS = ["home", "pets", "animations", "market"];
const petSize = 84;

let state = loadState();
ensureStateIntegrity();

const ui = {
  tabs: document.querySelectorAll(".tab-btn"),
  panels: TAB_IDS.reduce((acc, tab) => {
    acc[tab] = document.getElementById(`panel-${tab}`);
    return acc;
  }, {}),
  coins: document.getElementById("coins-value"),
  pets: document.getElementById("pets-value"),
  active: document.getElementById("active-value"),
  hatchBtn: document.getElementById("hatch-btn"),
  petsList: document.getElementById("pets-list"),
  marketBuyList: document.getElementById("market-buy-list"),
  marketSellList: document.getElementById("market-sell-list"),
  petCharacter: document.getElementById("pet-character"),
  petEmoji: document.getElementById("pet-emoji"),
  petBubble: document.getElementById("pet-bubble")
};

const petRuntime = {
  pos: { x: 40, y: 140 },
  target: { x: 40, y: 140 },
  dragging: false,
  dragOffset: { x: 0, y: 0 },
  walking: false
};

init();

function init() {
  bindTabs();
  bindHatch();
  bindDrag();
  bindReactions();
  renderAll();
  resetPetPosition();
  runPetLoop();
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return buildInitialState();
    }
    const parsed = JSON.parse(raw);
    return parsed;
  } catch {
    return buildInitialState();
  }
}

function buildInitialState() {
  return {
    coins: 700,
    nextPetId: 1,
    starterClaimed: false,
    pets: [],
    activePetId: null,
    marketListings: buildSystemListings(6)
  };
}

function ensureStateIntegrity() {
  if (typeof state.coins !== "number") state.coins = 700;
  if (typeof state.nextPetId !== "number" || state.nextPetId < 1) state.nextPetId = 1;
  if (!Array.isArray(state.pets)) state.pets = [];
  if (!Array.isArray(state.marketListings)) state.marketListings = buildSystemListings(6);
  if (typeof state.starterClaimed !== "boolean") state.starterClaimed = state.pets.length > 0;
  if (state.activePetId && !state.pets.some((p) => p.id === state.activePetId)) {
    state.activePetId = state.pets[0]?.id || null;
  }
  if (!state.activePetId && state.pets.length > 0) {
    state.activePetId = state.pets[0].id;
  }
  if (state.marketListings.length < 4) {
    state.marketListings.push(...buildSystemListings(6 - state.marketListings.length));
  }
  saveState();
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function rarityMultiplier(rarity) {
  if (rarity === "epic") return 1.5;
  if (rarity === "rare") return 1.25;
  if (rarity === "uncommon") return 1.1;
  return 1;
}

function generatePrice(petTemplate) {
  const randomFactor = 0.88 + Math.random() * 0.35;
  return Math.round(petTemplate.basePrice * rarityMultiplier(petTemplate.rarity) * randomFactor);
}

function buildSystemListings(amount) {
  const listings = [];
  for (let i = 0; i < amount; i += 1) {
    const template = randomFrom(PET_LIBRARY);
    listings.push({
      listingId: `sys-${Date.now()}-${Math.random().toString(16).slice(2, 8)}-${i}`,
      type: "system",
      templateKey: template.key,
      petName: template.name,
      emoji: template.emoji,
      rarity: template.rarity,
      description: template.description,
      price: generatePrice(template)
    });
  }
  return listings;
}

function buildPetInstance(template) {
  const id = state.nextPetId;
  state.nextPetId += 1;
  return {
    id,
    serial: `#${id}`,
    templateKey: template.key,
    name: template.name,
    emoji: template.emoji,
    rarity: template.rarity,
    vibe: template.vibe,
    description: template.description,
    bornAt: new Date().toISOString()
  };
}

function getTemplateByKey(key) {
  return PET_LIBRARY.find((item) => item.key === key);
}

function activePet() {
  return state.pets.find((p) => p.id === state.activePetId) || null;
}

function bindTabs() {
  ui.tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.tab;
      setActiveTab(tab);
    });
  });
}

function setActiveTab(tab) {
  ui.tabs.forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === tab));
  TAB_IDS.forEach((id) => {
    ui.panels[id].classList.toggle("active", id === tab);
  });
}

function bindHatch() {
  ui.hatchBtn.addEventListener("click", () => {
    if (state.starterClaimed) {
      say("Стартовое яйцо уже использовано.");
      return;
    }
    const template = randomFrom(PET_LIBRARY);
    const newborn = buildPetInstance(template);
    state.pets.push(newborn);
    state.activePetId = newborn.id;
    state.starterClaimed = true;
    saveState();
    renderAll();
    say(`Вылупился ${newborn.name} ${newborn.serial}`);
  });
}

function bindDrag() {
  ui.petCharacter.addEventListener("pointerdown", (event) => {
    const pet = activePet();
    if (!pet) {
      say("Сначала вылупи яйцо.");
      return;
    }
    petRuntime.dragging = true;
    petRuntime.dragOffset.x = event.clientX - petRuntime.pos.x;
    petRuntime.dragOffset.y = event.clientY - petRuntime.pos.y;
    ui.petCharacter.classList.add("dragging");
    ui.petCharacter.setPointerCapture(event.pointerId);
    say(`Перемещаем ${pet.name} ${pet.serial}`);
  });

  ui.petCharacter.addEventListener("pointermove", (event) => {
    if (!petRuntime.dragging) return;
    petRuntime.pos.x = clamp(event.clientX - petRuntime.dragOffset.x, 0, maxPetX());
    petRuntime.pos.y = clamp(event.clientY - petRuntime.dragOffset.y, 0, maxPetY());
    syncPetPosition();
  });

  const finishDrag = () => {
    if (!petRuntime.dragging) return;
    petRuntime.dragging = false;
    ui.petCharacter.classList.remove("dragging");
    petRuntime.target = randomWalkTarget();
    say("Прыжок завершен, продолжаю исследование.");
  };

  ui.petCharacter.addEventListener("pointerup", finishDrag);
  ui.petCharacter.addEventListener("pointercancel", finishDrag);
}

function bindReactions() {
  window.addEventListener("resize", () => {
    petRuntime.pos.x = clamp(petRuntime.pos.x, 0, maxPetX());
    petRuntime.pos.y = clamp(petRuntime.pos.y, 0, maxPetY());
    petRuntime.target = randomWalkTarget();
    syncPetPosition();
  });

  window.addEventListener("scroll", () => {
    if (!activePet()) return;
    say("Ого, прокрутка. Удерживаюсь!");
  });

  document.body.addEventListener("mouseover", (event) => {
    if (!activePet()) return;
    const target = event.target;
    if (target instanceof HTMLElement && (target.tagName === "BUTTON" || target.classList.contains("pet-card"))) {
      const rect = target.getBoundingClientRect();
      const dx = rect.left + rect.width / 2 - (petRuntime.pos.x + petSize / 2);
      const dy = rect.top + rect.height / 2 - (petRuntime.pos.y + petSize / 2);
      const dist = Math.hypot(dx, dy);
      if (dist < 180) {
        say("Нашел интересный элемент.");
      }
    }
  });
}

function renderAll() {
  renderStats();
  renderHatchButton();
  renderPetsList();
  renderMarketLists();
  renderActivePetLook();
}

function renderStats() {
  ui.coins.textContent = String(state.coins);
  ui.pets.textContent = String(state.pets.length);
  const pet = activePet();
  ui.active.textContent = pet ? `${pet.name} ${pet.serial}` : "—";
}

function renderHatchButton() {
  if (state.starterClaimed) {
    ui.hatchBtn.disabled = true;
    ui.hatchBtn.textContent = "Стартовый питомец уже вылуплен";
    ui.hatchBtn.style.opacity = "0.7";
  } else {
    ui.hatchBtn.disabled = false;
    ui.hatchBtn.textContent = "Вылупить яйцо";
    ui.hatchBtn.style.opacity = "1";
  }
}

function renderPetsList() {
  if (state.pets.length === 0) {
    ui.petsList.innerHTML = `
      <article>
        <h3>Пока пусто</h3>
        <p>Вылупи стартовое яйцо на вкладке «Главная».</p>
      </article>
    `;
    return;
  }

  ui.petsList.innerHTML = state.pets.map((pet) => {
    const isActive = pet.id === state.activePetId;
    return `
      <article class="pet-card" data-pet-id="${pet.id}">
        <div class="pet-card-header">
          <div>
            <h3>${pet.name} ${pet.serial}</h3>
            <p>${pet.description}</p>
          </div>
          <span class="pet-icon">${pet.emoji}</span>
        </div>
        <div class="pet-actions">
          <span class="pill">${pet.rarity}</span>
          <span class="pill">${pet.vibe}</span>
          <span class="pill">${isActive ? "active" : "standby"}</span>
        </div>
        <div class="pet-actions">
          <button class="action-btn" data-action="activate" data-pet-id="${pet.id}" ${isActive ? "disabled" : ""}>
            ${isActive ? "Активен" : "Сделать активным"}
          </button>
        </div>
      </article>
    `;
  }).join("");

  ui.petsList.querySelectorAll("button[data-action='activate']").forEach((btn) => {
    btn.addEventListener("click", () => {
      const petId = Number(btn.dataset.petId);
      const selected = state.pets.find((p) => p.id === petId);
      if (!selected) return;
      state.activePetId = selected.id;
      saveState();
      renderAll();
      say(`Теперь активен ${selected.name} ${selected.serial}`);
    });
  });
}

function renderMarketLists() {
  const buyListings = state.marketListings;
  if (buyListings.length === 0) {
    ui.marketBuyList.innerHTML = `<article><h3>Пусто</h3><p>Обновляем поставки...</p></article>`;
  } else {
    ui.marketBuyList.innerHTML = buyListings.map((listing) => `
      <article>
        <div class="pet-card-header">
          <div>
            <h3>${listing.petName}</h3>
            <p>${listing.description}</p>
          </div>
          <span class="pet-icon">${listing.emoji}</span>
        </div>
        <div class="market-actions">
          <span class="pill">${listing.rarity}</span>
          <span class="price">${listing.price} монет</span>
        </div>
        <div class="market-actions">
          <button class="action-btn" data-buy-id="${listing.listingId}">Купить</button>
        </div>
      </article>
    `).join("");

    ui.marketBuyList.querySelectorAll("button[data-buy-id]").forEach((btn) => {
      btn.addEventListener("click", () => buyFromMarket(btn.dataset.buyId));
    });
  }

  if (state.pets.length === 0) {
    ui.marketSellList.innerHTML = `<article><h3>Нет питомцев</h3><p>Нечего выставлять на продажу.</p></article>`;
  } else {
    ui.marketSellList.innerHTML = state.pets.map((pet) => {
      const template = getTemplateByKey(pet.templateKey);
      const base = template?.basePrice ?? 250;
      const price = Math.round(base * rarityMultiplier(pet.rarity) * 0.9);
      const disabled = state.pets.length === 1 && pet.id === state.activePetId;
      return `
        <article>
          <div class="pet-card-header">
            <div>
              <h3>${pet.name} ${pet.serial}</h3>
              <p>${pet.description}</p>
            </div>
            <span class="pet-icon">${pet.emoji}</span>
          </div>
          <div class="market-actions">
            <span class="pill">${pet.rarity}</span>
            <span class="price">${price} монет</span>
          </div>
          <div class="market-actions">
            <button class="danger-btn" data-sell-id="${pet.id}" ${disabled ? "disabled" : ""}>
              ${disabled ? "Нельзя продать активного единственного" : "Продать"}
            </button>
          </div>
        </article>
      `;
    }).join("");

    ui.marketSellList.querySelectorAll("button[data-sell-id]").forEach((btn) => {
      btn.addEventListener("click", () => sellPet(Number(btn.dataset.sellId)));
    });
  }
}

function buyFromMarket(listingId) {
  const idx = state.marketListings.findIndex((x) => x.listingId === listingId);
  if (idx < 0) return;
  const listing = state.marketListings[idx];

  if (state.coins < listing.price) {
    say("Недостаточно монет для покупки.");
    return;
  }

  const template = getTemplateByKey(listing.templateKey) || randomFrom(PET_LIBRARY);
  const pet = buildPetInstance(template);
  state.pets.push(pet);
  if (!state.activePetId) state.activePetId = pet.id;
  state.coins -= listing.price;
  state.marketListings.splice(idx, 1);
  state.marketListings.push(...buildSystemListings(1));
  saveState();
  renderAll();
  say(`Покупка: ${pet.name} ${pet.serial}`);
}

function sellPet(petId) {
  const idx = state.pets.findIndex((p) => p.id === petId);
  if (idx < 0) return;
  const pet = state.pets[idx];
  if (state.pets.length === 1 && pet.id === state.activePetId) {
    say("Нельзя продать единственного активного питомца.");
    return;
  }

  const template = getTemplateByKey(pet.templateKey);
  const price = Math.round((template?.basePrice ?? 250) * rarityMultiplier(pet.rarity) * 0.9);
  state.coins += price;
  state.pets.splice(idx, 1);

  if (state.activePetId === pet.id) {
    state.activePetId = state.pets[0]?.id || null;
  }

  saveState();
  renderAll();
  say(`Продажа: ${pet.name} ${pet.serial} за ${price}`);
}

function renderActivePetLook() {
  const pet = activePet();
  if (!pet) {
    ui.petEmoji.textContent = "🥚";
    return;
  }
  ui.petEmoji.textContent = pet.emoji;
}

function resetPetPosition() {
  petRuntime.pos.x = clamp((window.innerWidth * 0.65), 0, maxPetX());
  petRuntime.pos.y = clamp((window.innerHeight * 0.32), 0, maxPetY());
  petRuntime.target = randomWalkTarget();
  syncPetPosition();
}

function randomWalkTarget() {
  return {
    x: Math.random() * maxPetX(),
    y: Math.random() * maxPetY()
  };
}

function runPetLoop() {
  const step = () => {
    const pet = activePet();
    if (!pet || petRuntime.dragging) {
      setPetMode("idle");
      requestAnimationFrame(step);
      return;
    }

    const dx = petRuntime.target.x - petRuntime.pos.x;
    const dy = petRuntime.target.y - petRuntime.pos.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 5) {
      petRuntime.target = randomWalkTarget();
      setPetMode("idle");
    } else {
      const speed = 1.35;
      petRuntime.pos.x += (dx / dist) * speed;
      petRuntime.pos.y += (dy / dist) * speed;
      setPetMode("walking");
    }

    const nearLeft = petRuntime.pos.x < 6;
    const nearTop = petRuntime.pos.y < 6;
    const nearRight = petRuntime.pos.x > maxPetX() - 6;
    const nearBottom = petRuntime.pos.y > maxPetY() - 6;

    if (nearLeft || nearTop || nearRight || nearBottom) {
      say("Уперся в границу, меняю маршрут.");
      petRuntime.target = randomWalkTarget();
    }

    petRuntime.pos.x = clamp(petRuntime.pos.x, 0, maxPetX());
    petRuntime.pos.y = clamp(petRuntime.pos.y, 0, maxPetY());
    syncPetPosition();
    requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
}

function setPetMode(mode) {
  const wasWalking = petRuntime.walking;
  petRuntime.walking = mode === "walking";
  if (petRuntime.walking === wasWalking) return;
  ui.petCharacter.classList.toggle("walking", petRuntime.walking);
  ui.petCharacter.classList.toggle("idle", !petRuntime.walking);
}

function syncPetPosition() {
  ui.petCharacter.style.left = `${petRuntime.pos.x}px`;
  ui.petCharacter.style.top = `${petRuntime.pos.y}px`;
}

function maxPetX() {
  return Math.max(0, window.innerWidth - petSize);
}

function maxPetY() {
  return Math.max(0, window.innerHeight - petSize);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

let bubbleTimer = null;

function say(text) {
  ui.petBubble.textContent = text;
  ui.petBubble.classList.add("show");
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => {
    ui.petBubble.classList.remove("show");
  }, 1800);
}
