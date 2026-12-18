import { state } from "./state.js";
import { DEFAULT_GAMES } from "./constants.js";
import { loadGames } from "./storage.js";
import { updateStats } from "./stats.js";
import { applyFilters, initFilters } from "./filters.js";
import { initModal } from "./modal.js";
import { initTabs } from "./tabs.js";

// Загрузка данных: из localStorage или дефолтный набор
state.games = loadGames() || DEFAULT_GAMES;

// Инициализация обработчиков
initTabs();
initFilters();
initModal();

// Первая отрисовка
updateStats();
applyFilters();
