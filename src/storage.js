import { state } from "./state.js";
import {
  STORAGE_KEY,
  VALID_STATUSES,
  MIN_YEAR,
  CURRENT_YEAR,
} from "./constants.js";
import { isValidDateStr } from "./utils.js";

export function saveGames() {
  try {
    const json = JSON.stringify(state.games);
    localStorage.setItem(STORAGE_KEY, json);
  } catch (error) {
    console.error("Не удалось сохранить игры:", error);
  }
}

export function loadGames() {
  try {
    const json = localStorage.getItem(STORAGE_KEY);
    if (json === null) return null;

    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) {
      console.warn("В localStorage лежит не массив — игнорирую");
      return null;
    }
    return normalizeGames(parsed);
  } catch (error) {
    console.error("Не удалось загрузить игры:", error);
    return null;
  }
}

function normalizeGame(raw) {
  if (!raw || typeof raw !== "object") return null;

  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  if (title === "") return null;

  const platform =
    typeof raw.platform === "string" && raw.platform.trim() !== ""
      ? raw.platform.trim()
      : "PC";

  const yearNum = Number(raw.year);
  const year =
    Number.isFinite(yearNum) &&
    yearNum >= MIN_YEAR &&
    yearNum <= CURRENT_YEAR + 5
      ? Math.round(yearNum)
      : CURRENT_YEAR;

  let rating = null;
  if (raw.rating !== null && raw.rating !== undefined && raw.rating !== "") {
    const ratingNum = Number(raw.rating);
    if (Number.isFinite(ratingNum)) {
      rating = Math.min(10, Math.max(1, Math.round(ratingNum)));
    }
  }

  const status = VALID_STATUSES.includes(raw.status) ? raw.status : "backlog";

  const toneNum = Number(raw.tone);
  const tone =
    Number.isInteger(toneNum) && toneNum >= 1 && toneNum <= 8
      ? toneNum
      : Math.floor(Math.random() * 8) + 1;

  const idNum = Number(raw.id);
  const id = Number.isInteger(idNum) && idNum > 0 ? idNum : null;

  const addedAt = isValidDateStr(raw.addedAt) ? raw.addedAt : null;
  let completedAt = isValidDateStr(raw.completedAt) ? raw.completedAt : null;
  if (status !== "completed") completedAt = null;

  return {
    id,
    title,
    platform,
    year,
    rating,
    status,
    tone,
    addedAt,
    completedAt,
  };
}

function normalizeGames(list) {
  const usedIds = new Set();
  const result = [];
  let nextId = 1;

  for (const raw of list) {
    const game = normalizeGame(raw);
    if (!game) continue;

    if (game.id === null || usedIds.has(game.id)) {
      while (usedIds.has(nextId)) nextId++;
      game.id = nextId;
    }
    usedIds.add(game.id);
    result.push(game);
  }
  return result;
}
