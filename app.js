const STORAGE_KEY = "pet_arena_rovio_v4";
const LANG_STORAGE_KEY = "pet_arena_lang_v1";
const MANIFEST_PATH = "./data/pets-manifest.json";
const GRID_COLS = 8;
const GRID_ROWS = 9;
const ATLAS_PAGE_SIZE = 36;
const MARKET_SIZE = 8;
const DEFAULT_FRAME_MS = 130;
const SUPPORTED_LANGS = ["ru", "en", "es", "zh"];

const ANIMATION_STATES = [
  { id: "idle", key: "idle", row: 0, frames: 6, frameMs: 180 },
  { id: "run-right", key: "runRight", row: 1, frames: 8, frameMs: 110 },
  { id: "run-left", key: "runLeft", row: 2, frames: 8, frameMs: 110 },
  { id: "waving", key: "waving", row: 3, frames: 4, frameMs: 170 },
  { id: "jumping", key: "jumping", row: 4, frames: 5, frameMs: 130 },
  { id: "failed", key: "failed", row: 5, frames: 8, frameMs: 120 },
  { id: "waiting", key: "waiting", row: 6, frames: 6, frameMs: 150 },
  { id: "running", key: "running", row: 7, frames: 6, frameMs: 110 },
  { id: "review", key: "review", row: 8, frames: 6, frameMs: 160 }
];

const TAB_IDS = ["guide", "hatchery", "atlas", "animations", "market"];

const I18N = {
  ru: {
    meta: { title: "Pet Arena - Питомцы" },
    nav: { guide: "Главная", hatchery: "Инкубатор", atlas: "Питомцы", animations: "Анимации", market: "Маркет" },
    hero: {
      tag: "Питомцы в стиле Rovio",
      title: "Вылупляй, двигай и торгуй питомцами",
      subtitle: "Одно стартовое яйцо. Полная база Petdex. Живой питомец в браузере с перетаскиванием."
    },
    stats: { coins: "Монеты", pets: "Мои питомцы", total: "Всего в Petdex" },
    guide: {
      title: "Главное меню",
      startTitle: "Старт",
      startText: "При первом входе выдаётся одно яйцо. После вылупления ты получаешь питомца с номером #1.",
      liveTitle: "Живой питомец",
      liveText: "Активный питомец ходит по экрану, реагирует на границы, меняет анимации и перетаскивается мышью.",
      atlasTitle: "База Petdex",
      atlasText: "Просматривай всех питомцев, ищи по имени и slug, покупай прямо из каталога.",
      marketTitle: "Маркет",
      marketText: "Покупай и продавай питомцев за монеты. Прогресс сохраняется в localStorage.",
      animationTitle: "Состояния анимации",
      animationChip: "Ряд {row}: {label} ({frames})"
    },
    hatchery: {
      title: "Инкубатор и коллекция",
      activeLabel: "Активный питомец: {pet}",
      noActive: "Активный питомец: -",
      starterButton: "Вылупить стартовое яйцо",
      starterUsedButton: "Стартовое яйцо уже использовано",
      emptyTitle: "Коллекция пуста",
      emptyText: "Используй стартовое яйцо, чтобы получить первого питомца."
    },
    atlas: {
      title: "Каталог Petdex",
      searchPlaceholder: "Поиск по имени или slug",
      allKinds: "Все типы",
      count: "Показано {shown} из {total}",
      by: "автор: {name}"
    },
    animations: {
      title: "Просмотр анимаций",
      selectPet: "Выбери питомца",
      noPetTitle: "Нет выбранного питомца",
      noPetDesc: "Сначала вылупи или купи питомца.",
      meta: "{slug} | {kind} | {rarity}",
      mini: "{label} | ряд {row} | кадров: {frames}"
    },
    market: {
      title: "Торговая площадка",
      buyTitle: "Покупка",
      sellTitle: "Продажа моих питомцев",
      offerBadge: "предложение",
      emptySellTitle: "Пока нечего продавать",
      emptySellText: "Сначала вылупи или купи питомца."
    },
    buttons: {
      openMarket: "Открыть маркет",
      loadMore: "Показать ещё",
      buy: "Купить",
      sell: "Продать",
      cannotSellLast: "Нельзя продать последнего активного",
      active: "Активен",
      setActive: "Сделать активным",
      viewAnimations: "Открыть анимации"
    },
    common: {
      active: "активный",
      standby: "ожидание",
      coinsSuffix: "монет",
      noDataDash: "-"
    },
    kinds: { character: "персонаж", creature: "существо", object: "объект", unknown: "неизвестно" },
    rarity: {
      common: "обычный",
      uncommon: "необычный",
      rare: "редкий",
      epic: "эпический",
      legendary: "легендарный"
    },
    anim: {
      idle: "Покой",
      runRight: "Бег вправо",
      runLeft: "Бег влево",
      waving: "Взмах",
      jumping: "Прыжок",
      failed: "Сбой",
      waiting: "Ожидание",
      running: "Разгон",
      review: "Осмотр"
    },
    messages: {
      initFail: "Не удалось инициализировать данные питомцев.",
      hatchFirst: "Сначала вылупи стартовое яйцо.",
      petGrabbed: "Питомец пойман.",
      petReleased: "Питомец отпущен.",
      starterUsed: "Стартовое яйцо уже использовано.",
      manifestMissing: "Каталог питомцев ещё не загружен.",
      hatched: "Вылупился {pet}.",
      notEnoughCoins: "Недостаточно монет.",
      bought: "Куплен {pet}.",
      sold: "Продан {pet}.",
      cannotSellLast: "Нельзя продать последнего активного питомца.",
      activated: "Активирован {pet}.",
      bubbleReady: "Готов к вылуплению"
    }
  },
  en: {
    meta: { title: "Pet Arena - Pets" },
    nav: { guide: "Home", hatchery: "Hatchery", atlas: "Pets", animations: "Animations", market: "Market" },
    hero: {
      tag: "Rovio Inspired Pet Experience",
      title: "Hatch, Move, and Trade Your Pets",
      subtitle: "One starter egg. Full Petdex collection. Live browser pet with drag-and-drop behavior."
    },
    stats: { coins: "Coins", pets: "Owned Pets", total: "Petdex Total" },
    guide: {
      title: "Main Menu",
      startTitle: "Start",
      startText: "First visit gives one egg. Hatching creates your first unique pet with serial #1.",
      liveTitle: "Live Pet",
      liveText: "The active pet walks around browser bounds, changes animation states, and can be dragged.",
      atlasTitle: "Petdex Atlas",
      atlasText: "Browse all pets, search by name or slug, and buy directly from the catalog.",
      marketTitle: "Market",
      marketText: "Buy and sell pets for coins. Progress persists in localStorage.",
      animationTitle: "Animation States",
      animationChip: "Row {row}: {label} ({frames})"
    },
    hatchery: {
      title: "Hatchery and Collection",
      activeLabel: "Active pet: {pet}",
      noActive: "Active pet: -",
      starterButton: "Hatch Starter Egg",
      starterUsedButton: "Starter Egg Already Used",
      emptyTitle: "No Pets Yet",
      emptyText: "Use your starter egg to get your first pet."
    },
    atlas: {
      title: "Petdex Catalog",
      searchPlaceholder: "Search by name or slug",
      allKinds: "All kinds",
      count: "Showing {shown} of {total}",
      by: "by {name}"
    },
    animations: {
      title: "Animation Viewer",
      selectPet: "Select a pet",
      noPetTitle: "No pet selected",
      noPetDesc: "Hatch or buy a pet first.",
      meta: "{slug} | {kind} | {rarity}",
      mini: "{label} | row {row} | frames: {frames}"
    },
    market: {
      title: "Marketplace",
      buyTitle: "Buy Pets",
      sellTitle: "Sell Your Pets",
      offerBadge: "offer",
      emptySellTitle: "No pets to sell",
      emptySellText: "Hatch or buy pets first."
    },
    buttons: {
      openMarket: "Open Market",
      loadMore: "Load More",
      buy: "Buy",
      sell: "Sell",
      cannotSellLast: "Cannot sell last active pet",
      active: "Active",
      setActive: "Set Active",
      viewAnimations: "View Animations"
    },
    common: { active: "active", standby: "standby", coinsSuffix: "coins", noDataDash: "-" },
    kinds: { character: "character", creature: "creature", object: "object", unknown: "unknown" },
    rarity: { common: "common", uncommon: "uncommon", rare: "rare", epic: "epic", legendary: "legendary" },
    anim: {
      idle: "Idle",
      runRight: "Run Right",
      runLeft: "Run Left",
      waving: "Waving",
      jumping: "Jumping",
      failed: "Failed",
      waiting: "Waiting",
      running: "Running",
      review: "Review"
    },
    messages: {
      initFail: "Failed to initialize pet data.",
      hatchFirst: "Hatch the starter egg first.",
      petGrabbed: "Pet grabbed.",
      petReleased: "Pet released.",
      starterUsed: "Starter egg already used.",
      manifestMissing: "Pet manifest is not loaded yet.",
      hatched: "Hatched {pet}.",
      notEnoughCoins: "Not enough coins.",
      bought: "Bought {pet}.",
      sold: "Sold {pet}.",
      cannotSellLast: "Cannot sell the last active pet.",
      activated: "Activated {pet}.",
      bubbleReady: "Ready to hatch"
    }
  },
  es: {
    meta: { title: "Pet Arena - Mascotas" },
    nav: { guide: "Inicio", hatchery: "Incubadora", atlas: "Mascotas", animations: "Animaciones", market: "Mercado" },
    hero: {
      tag: "Experiencia de mascotas estilo Rovio",
      title: "Incuba, mueve y comercia tus mascotas",
      subtitle: "Un huevo inicial. Toda la colección Petdex. Mascota viva en el navegador con arrastrar y soltar."
    },
    stats: { coins: "Monedas", pets: "Mascotas", total: "Total Petdex" },
    guide: {
      title: "Menú principal",
      startTitle: "Inicio",
      startText: "En la primera visita recibes un huevo. Al incubarlo obtienes tu primera mascota con serie #1.",
      liveTitle: "Mascota viva",
      liveText: "La mascota activa se mueve por la pantalla, cambia animaciones y se puede arrastrar.",
      atlasTitle: "Atlas Petdex",
      atlasText: "Explora todas las mascotas, busca por nombre o slug y compra desde el catálogo.",
      marketTitle: "Mercado",
      marketText: "Compra y vende mascotas por monedas. El progreso se guarda en localStorage.",
      animationTitle: "Estados de animación",
      animationChip: "Fila {row}: {label} ({frames})"
    },
    hatchery: {
      title: "Incubadora y colección",
      activeLabel: "Mascota activa: {pet}",
      noActive: "Mascota activa: -",
      starterButton: "Incubar huevo inicial",
      starterUsedButton: "Huevo inicial ya usado",
      emptyTitle: "Sin mascotas",
      emptyText: "Usa el huevo inicial para conseguir tu primera mascota."
    },
    atlas: {
      title: "Catálogo Petdex",
      searchPlaceholder: "Buscar por nombre o slug",
      allKinds: "Todos los tipos",
      count: "Mostrando {shown} de {total}",
      by: "por {name}"
    },
    animations: {
      title: "Visor de animaciones",
      selectPet: "Selecciona una mascota",
      noPetTitle: "No hay mascota seleccionada",
      noPetDesc: "Primero incuba o compra una mascota.",
      meta: "{slug} | {kind} | {rarity}",
      mini: "{label} | fila {row} | cuadros: {frames}"
    },
    market: {
      title: "Mercado",
      buyTitle: "Comprar",
      sellTitle: "Vender tus mascotas",
      offerBadge: "oferta",
      emptySellTitle: "No hay mascotas para vender",
      emptySellText: "Primero incuba o compra mascotas."
    },
    buttons: {
      openMarket: "Abrir mercado",
      loadMore: "Cargar más",
      buy: "Comprar",
      sell: "Vender",
      cannotSellLast: "No se puede vender la última activa",
      active: "Activa",
      setActive: "Activar",
      viewAnimations: "Ver animaciones"
    },
    common: { active: "activa", standby: "espera", coinsSuffix: "monedas", noDataDash: "-" },
    kinds: { character: "personaje", creature: "criatura", object: "objeto", unknown: "desconocido" },
    rarity: { common: "común", uncommon: "poco común", rare: "rara", epic: "épica", legendary: "legendaria" },
    anim: {
      idle: "Reposo",
      runRight: "Correr derecha",
      runLeft: "Correr izquierda",
      waving: "Saludo",
      jumping: "Salto",
      failed: "Fallo",
      waiting: "Espera",
      running: "Carrera",
      review: "Revisión"
    },
    messages: {
      initFail: "No se pudieron inicializar los datos de mascotas.",
      hatchFirst: "Primero incuba el huevo inicial.",
      petGrabbed: "Mascota agarrada.",
      petReleased: "Mascota soltada.",
      starterUsed: "El huevo inicial ya fue usado.",
      manifestMissing: "El catálogo de mascotas aún no está cargado.",
      hatched: "Ha nacido {pet}.",
      notEnoughCoins: "No hay suficientes monedas.",
      bought: "Comprada {pet}.",
      sold: "Vendida {pet}.",
      cannotSellLast: "No se puede vender la última mascota activa.",
      activated: "Activada {pet}.",
      bubbleReady: "Lista para incubar"
    }
  },
  zh: {
    meta: { title: "Pet Arena - 宠物" },
    nav: { guide: "主页", hatchery: "孵化器", atlas: "宠物", animations: "动画", market: "市场" },
    hero: {
      tag: "Rovio 风格宠物体验",
      title: "孵化、移动并交易你的宠物",
      subtitle: "一个初始蛋。完整 Petdex 集合。可拖拽的浏览器实时宠物。"
    },
    stats: { coins: "金币", pets: "我的宠物", total: "Petdex 总数" },
    guide: {
      title: "主菜单",
      startTitle: "开始",
      startText: "首次进入会获得一个蛋。孵化后得到第一只带编号 #1 的宠物。",
      liveTitle: "实时宠物",
      liveText: "当前宠物会在屏幕移动、切换动画并可鼠标拖拽。",
      atlasTitle: "Petdex 图鉴",
      atlasText: "浏览全部宠物，按名称或 slug 搜索，并可直接购买。",
      marketTitle: "市场",
      marketText: "用金币买卖宠物。进度保存在 localStorage。",
      animationTitle: "动画状态",
      animationChip: "第 {row} 行: {label} ({frames})"
    },
    hatchery: {
      title: "孵化器与收藏",
      activeLabel: "当前宠物: {pet}",
      noActive: "当前宠物: -",
      starterButton: "孵化初始蛋",
      starterUsedButton: "初始蛋已使用",
      emptyTitle: "还没有宠物",
      emptyText: "使用初始蛋获得第一只宠物。"
    },
    atlas: {
      title: "Petdex 目录",
      searchPlaceholder: "按名称或 slug 搜索",
      allKinds: "全部类型",
      count: "显示 {shown}/{total}",
      by: "作者: {name}"
    },
    animations: {
      title: "动画查看器",
      selectPet: "选择一只宠物",
      noPetTitle: "未选择宠物",
      noPetDesc: "请先孵化或购买宠物。",
      meta: "{slug} | {kind} | {rarity}",
      mini: "{label} | 行 {row} | 帧: {frames}"
    },
    market: {
      title: "交易市场",
      buyTitle: "购买",
      sellTitle: "出售我的宠物",
      offerBadge: "报价",
      emptySellTitle: "暂无可出售宠物",
      emptySellText: "请先孵化或购买宠物。"
    },
    buttons: {
      openMarket: "打开市场",
      loadMore: "加载更多",
      buy: "购买",
      sell: "出售",
      cannotSellLast: "不能卖掉最后一只当前宠物",
      active: "已激活",
      setActive: "设为当前",
      viewAnimations: "查看动画"
    },
    common: { active: "当前", standby: "待命", coinsSuffix: "金币", noDataDash: "-" },
    kinds: { character: "角色", creature: "生物", object: "物体", unknown: "未知" },
    rarity: { common: "普通", uncommon: "不常见", rare: "稀有", epic: "史诗", legendary: "传说" },
    anim: {
      idle: "待机",
      runRight: "向右跑",
      runLeft: "向左跑",
      waving: "挥手",
      jumping: "跳跃",
      failed: "失败",
      waiting: "等待",
      running: "奔跑",
      review: "查看"
    },
    messages: {
      initFail: "初始化宠物数据失败。",
      hatchFirst: "请先孵化初始蛋。",
      petGrabbed: "已抓住宠物。",
      petReleased: "已松开宠物。",
      starterUsed: "初始蛋已使用。",
      manifestMissing: "宠物目录尚未加载完成。",
      hatched: "已孵化 {pet}。",
      notEnoughCoins: "金币不足。",
      bought: "已购买 {pet}。",
      sold: "已出售 {pet}。",
      cannotSellLast: "不能出售最后一只当前宠物。",
      activated: "已激活 {pet}。",
      bubbleReady: "准备孵化"
    }
  }
};

const ui = {
  tabs: document.querySelectorAll(".tab-btn"),
  panels: TAB_IDS.reduce((acc, tab) => {
    acc[tab] = document.getElementById(`panel-${tab}`);
    return acc;
  }, {}),
  langSelect: document.getElementById("lang-select"),
  heroTag: document.getElementById("hero-tag"),
  heroTitle: document.getElementById("hero-title"),
  heroSubtitle: document.getElementById("hero-subtitle"),
  statCoinsLabel: document.getElementById("stat-coins-label"),
  statPetsLabel: document.getElementById("stat-pets-label"),
  statTotalLabel: document.getElementById("stat-total-label"),
  guideTitle: document.getElementById("guide-title"),
  guideCardStartTitle: document.getElementById("guide-card-start-title"),
  guideCardStartText: document.getElementById("guide-card-start-text"),
  guideCardLiveTitle: document.getElementById("guide-card-live-title"),
  guideCardLiveText: document.getElementById("guide-card-live-text"),
  guideCardAtlasTitle: document.getElementById("guide-card-atlas-title"),
  guideCardAtlasText: document.getElementById("guide-card-atlas-text"),
  guideCardMarketTitle: document.getElementById("guide-card-market-title"),
  guideCardMarketText: document.getElementById("guide-card-market-text"),
  guideAnimationTitle: document.getElementById("guide-animation-title"),
  hatcheryTitle: document.getElementById("hatchery-title"),
  atlasTitle: document.getElementById("atlas-title"),
  animationsTitle: document.getElementById("animations-title"),
  marketTitle: document.getElementById("market-title"),
  marketBuyTitle: document.getElementById("market-buy-title"),
  marketSellTitle: document.getElementById("market-sell-title"),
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
let currentLang = loadLanguage();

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
  say(t("messages.initFail"));
});

async function init() {
  bindTabs();
  bindCoreActions();
  bindPetDrag();
  bindWindowReactions();
  applyStaticTranslations();

  await loadManifest();
  normalizeStateAfterManifest();
  renderAll();
  resetPetPosition();
  runRoamingLoop();
}

function loadLanguage() {
  const saved = localStorage.getItem(LANG_STORAGE_KEY);
  if (SUPPORTED_LANGS.includes(saved)) return saved;
  return "ru";
}

function setLanguage(lang) {
  if (!SUPPORTED_LANGS.includes(lang)) return;
  currentLang = lang;
  localStorage.setItem(LANG_STORAGE_KEY, currentLang);
  applyStaticTranslations();
  renderAll();
}

function applyStaticTranslations() {
  document.documentElement.lang = currentLang === "zh" ? "zh" : currentLang;
  document.title = t("meta.title");
  ui.langSelect.value = currentLang;

  const navMap = {
    guide: "nav.guide",
    hatchery: "nav.hatchery",
    atlas: "nav.atlas",
    animations: "nav.animations",
    market: "nav.market"
  };
  ui.tabs.forEach((btn) => {
    btn.textContent = t(navMap[btn.dataset.tab]);
  });

  ui.heroTag.textContent = t("hero.tag");
  ui.heroTitle.textContent = t("hero.title");
  ui.heroSubtitle.textContent = t("hero.subtitle");
  ui.gotoMarketBtn.textContent = t("buttons.openMarket");

  ui.statCoinsLabel.textContent = t("stats.coins");
  ui.statPetsLabel.textContent = t("stats.pets");
  ui.statTotalLabel.textContent = t("stats.total");

  ui.guideTitle.textContent = t("guide.title");
  ui.guideCardStartTitle.textContent = t("guide.startTitle");
  ui.guideCardStartText.textContent = t("guide.startText");
  ui.guideCardLiveTitle.textContent = t("guide.liveTitle");
  ui.guideCardLiveText.textContent = t("guide.liveText");
  ui.guideCardAtlasTitle.textContent = t("guide.atlasTitle");
  ui.guideCardAtlasText.textContent = t("guide.atlasText");
  ui.guideCardMarketTitle.textContent = t("guide.marketTitle");
  ui.guideCardMarketText.textContent = t("guide.marketText");
  ui.guideAnimationTitle.textContent = t("guide.animationTitle");

  ui.hatcheryTitle.textContent = t("hatchery.title");
  ui.atlasTitle.textContent = t("atlas.title");
  ui.animationsTitle.textContent = t("animations.title");
  ui.marketTitle.textContent = t("market.title");
  ui.marketBuyTitle.textContent = t("market.buyTitle");
  ui.marketSellTitle.textContent = t("market.sellTitle");

  ui.atlasSearch.placeholder = t("atlas.searchPlaceholder");
  ui.atlasLoadMore.textContent = t("buttons.loadMore");
  ui.petBubble.textContent = t("messages.bubbleReady");

  const allOpt = ui.atlasKind.querySelector('option[value="all"]');
  const charOpt = ui.atlasKind.querySelector('option[value="character"]');
  const creatureOpt = ui.atlasKind.querySelector('option[value="creature"]');
  const objectOpt = ui.atlasKind.querySelector('option[value="object"]');
  if (allOpt) allOpt.textContent = t("atlas.allKinds");
  if (charOpt) charOpt.textContent = localizedKind("character");
  if (creatureOpt) creatureOpt.textContent = localizedKind("creature");
  if (objectOpt) objectOpt.textContent = localizedKind("object");
}

function t(path, vars = {}) {
  const langPack = I18N[currentLang] || I18N.ru;
  const fallbackPack = I18N.en;
  const raw = resolvePath(langPack, path) ?? resolvePath(fallbackPack, path) ?? path;
  return String(raw).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
}

function resolvePath(obj, path) {
  return path.split(".").reduce((acc, key) => (acc && key in acc ? acc[key] : undefined), obj);
}

function animLabel(stateObj) {
  return t(`anim.${stateObj.key}`);
}

function localizedKind(kind) {
  return t(`kinds.${kind || "unknown"}`);
}

function localizedRarity(rarity) {
  return t(`rarity.${rarity || "common"}`);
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
  ui.langSelect.addEventListener("change", () => {
    setLanguage(ui.langSelect.value);
  });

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
      say(t("messages.hatchFirst"));
      return;
    }
    petRuntime.dragging = true;
    petRuntime.dragDx = event.clientX - petRuntime.x;
    petRuntime.dragDy = event.clientY - petRuntime.y;
    ui.petCharacter.classList.add("dragging");
    ui.petCharacter.setPointerCapture(event.pointerId);
    roamingPlayer.setAnimation("jumping");
    say(t("messages.petGrabbed"));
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
    say(t("messages.petReleased"));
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
  renderAnimationChips();
  renderCollection();
  renderAtlas();
  renderAnimationPanel();
  renderMarket();
  applyRoamingSprite();
  syncPetVisibility();
}

function renderStats() {
  ui.coinsValue.textContent = String(Math.floor(state.coins));
  ui.petsValue.textContent = String(state.pets.length);
  ui.manifestTotal.textContent = String(manifest.length);

  const pet = activePet();
  ui.activePetLabel.textContent = pet
    ? t("hatchery.activeLabel", { pet: `${pet.displayName} ${pet.serial}` })
    : t("hatchery.noActive");
}

function renderHatchButtons() {
  const disabled = state.starterClaimed;
  const text = disabled ? t("hatchery.starterUsedButton") : t("hatchery.starterButton");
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
  ui.animationChipList.innerHTML = ANIMATION_STATES.map((item) =>
    `<span class="chip">${t("guide.animationChip", { row: item.row, label: animLabel(item), frames: item.frames })}</span>`
  ).join("");
}

function hatchStarterPet() {
  if (state.starterClaimed) {
    say(t("messages.starterUsed"));
    return;
  }
  if (manifest.length === 0) {
    say(t("messages.manifestMissing"));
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
  say(t("messages.hatched", { pet: `${newborn.displayName} ${newborn.serial}` }));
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
        <h3>${escapeHtml(t("hatchery.emptyTitle"))}</h3>
        <p>${escapeHtml(t("hatchery.emptyText"))}</p>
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
          <span class="badge">${escapeHtml(localizedKind(pet.kind))}</span>
          <span class="badge">${escapeHtml(localizedRarity(pet.rarity))}</span>
          <span class="badge">${isActive ? escapeHtml(t("common.active")) : escapeHtml(t("common.standby"))}</span>
        </div>
        <div class="collection-actions">
          <button type="button" class="select-btn" data-select-pet="${pet.id}" ${isActive ? "disabled" : ""}>
            ${isActive ? escapeHtml(t("buttons.active")) : escapeHtml(t("buttons.setActive"))}
          </button>
          <button type="button" class="secondary-btn" data-preview-pet="${pet.id}">
            ${escapeHtml(t("buttons.viewAnimations"))}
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
      say(t("messages.activated", { pet: `${pet.displayName} ${pet.serial}` }));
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
  ui.atlasCount.textContent = t("atlas.count", { shown: visible.length, total: atlasFiltered.length });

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
          <span class="badge">${escapeHtml(localizedKind(pet.kind))}</span>
          <span class="badge">${escapeHtml(t("atlas.by", { name: pet.submittedBy }))}</span>
        </div>
        <div class="atlas-card-actions">
          <span class="price">${price} ${escapeHtml(t("common.coinsSuffix"))}</span>
          <button type="button" class="buy-btn" data-buy-slug="${escapeHtml(pet.slug)}">${escapeHtml(t("buttons.buy"))}</button>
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
    say(t("messages.notEnoughCoins"));
    return;
  }

  state.coins -= price;
  const pet = createOwnedPet(entry);
  state.pets.push(pet);
  if (!state.activePetId) state.activePetId = pet.id;
  selectedAnimPetId = pet.id;
  saveState();
  renderAll();
  say(t("messages.bought", { pet: `${pet.displayName} ${pet.serial}` }));
}

function renderAnimationPanel() {
  const pet = petById(selectedAnimPetId) || activePet();
  if (!pet) {
    ui.animPetTitle.textContent = t("animations.noPetTitle");
    ui.animPetMeta.textContent = t("animations.noPetDesc");
    ui.stateButtons.innerHTML = "";
    ui.animStateGrid.innerHTML = "";
    previewPlayer.clear();
    ui.animStateLabel.textContent = animLabel(ANIMATION_STATES[0]);
    return;
  }

  selectedAnimPetId = pet.id;
  const activeState = stateById(selectedAnimStateId) || ANIMATION_STATES[0];

  ui.animPetTitle.textContent = `${pet.displayName} ${pet.serial}`;
  ui.animPetMeta.textContent = t("animations.meta", {
    slug: pet.slug,
    kind: localizedKind(pet.kind),
    rarity: localizedRarity(pet.rarity)
  });

  ui.stateButtons.innerHTML = ANIMATION_STATES.map((item) =>
    `<button type="button" data-state="${item.id}" class="${item.id === activeState.id ? "active" : ""}">${escapeHtml(animLabel(item))}</button>`
  ).join("");

  ui.stateButtons.querySelectorAll("button[data-state]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedAnimStateId = btn.dataset.state;
      renderAnimationPanel();
    });
  });

  previewPlayer.setSprite(pet.spritesheetUrl);
  previewPlayer.setAnimation(activeState.id);
  ui.animStateLabel.textContent = animLabel(activeState);

  ui.animStateGrid.innerHTML = ANIMATION_STATES.map((item) => `
      <article class="anim-mini">
        <canvas width="192" height="208" data-mini-sprite="${escapeHtml(pet.spritesheetUrl)}" data-mini-state="${item.id}"></canvas>
        <p>${escapeHtml(t("animations.mini", { label: animLabel(item), row: item.row, frames: item.frames }))}</p>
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
          <span class="badge">${escapeHtml(localizedKind(entry.kind))}</span>
          <span class="badge">${escapeHtml(t("market.offerBadge"))}</span>
        </div>
        <div class="market-actions">
          <span class="price">${offer.price} ${escapeHtml(t("common.coinsSuffix"))}</span>
          <button type="button" class="buy-btn" data-market-buy="${escapeHtml(offer.offerId)}">${escapeHtml(t("buttons.buy"))}</button>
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
          <span class="badge">${escapeHtml(localizedRarity(pet.rarity))}</span>
          <span class="badge">${escapeHtml(localizedKind(pet.kind))}</span>
        </div>
        <div class="market-actions">
          <span class="price">${price} ${escapeHtml(t("common.coinsSuffix"))}</span>
          <button type="button" class="sell-btn" data-market-sell="${pet.id}" ${mustKeep ? "disabled" : ""}>
            ${mustKeep ? escapeHtml(t("buttons.cannotSellLast")) : escapeHtml(t("buttons.sell"))}
          </button>
        </div>
      </article>
    `;
  }).join("") : `
    <article class="card">
      <h3>${escapeHtml(t("market.emptySellTitle"))}</h3>
      <p>${escapeHtml(t("market.emptySellText"))}</p>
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
    say(t("messages.notEnoughCoins"));
    return;
  }

  state.coins -= offer.price;
  const pet = createOwnedPet(entry);
  state.pets.push(pet);
  state.marketOffers.splice(idx, 1);
  refillMarketOffers();
  saveState();
  renderAll();
  say(t("messages.bought", { pet: `${pet.displayName} ${pet.serial}` }));
}

function sellOwnedPet(petId) {
  const idx = state.pets.findIndex((pet) => pet.id === petId);
  if (idx < 0) return;

  const pet = state.pets[idx];
  const entry = manifestBySlug.get(pet.slug);
  if (!entry) return;

  if (state.pets.length === 1 && state.activePetId === pet.id) {
    say(t("messages.cannotSellLast"));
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
  say(t("messages.sold", { pet: `${pet.displayName} ${pet.serial}` }));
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

function syncPetVisibility() {
  const hasPet = Boolean(activePet());
  ui.petCharacter.classList.toggle("hidden", !hasPet);
  if (!hasPet) {
    ui.petCharacter.classList.remove("dragging");
  }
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
