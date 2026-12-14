// Массив с данными игр
const games = [
  {
    id: 1,
    title: "The Witcher 3: Wild Hunt",
    platform: "PC",
    year: 2015,
    rating: 9,
    status: "playing",
    tone: 1,
  },
  {
    id: 2,
    title: "Hades",
    platform: "PC",
    year: 2020,
    rating: 9,
    status: "completed",
    tone: 2,
  },
  {
    id: 3,
    title: "Elden Ring",
    platform: "PS5",
    year: 2022,
    rating: 10,
    status: "completed",
    tone: 3,
  },
  {
    id: 4,
    title: "Stardew Valley",
    platform: "PC",
    year: 2016,
    rating: 8,
    status: "backlog",
    tone: 4,
  },
  {
    id: 5,
    title: "Hollow Knight",
    platform: "PC",
    year: 2017,
    rating: 9,
    status: "completed",
    tone: 5,
  },
  {
    id: 6,
    title: "Cyberpunk 2077",
    platform: "PC",
    year: 2020,
    rating: 6,
    status: "dropped",
    tone: 6,
  },
  {
    id: 7,
    title: "Disco Elysium",
    platform: "PC",
    year: 2019,
    rating: 9,
    status: "playing",
    tone: 7,
  },
  {
    id: 8,
    title: "Celeste",
    platform: "PC",
    year: 2018,
    rating: 8,
    status: "backlog",
    tone: 8,
  },
];

// Выводим данные в консоль для проверки
console.log("Данные загружены:", games);

// Находим контейнер в HTML, куда будем складывать карточки
const gridContainer = document.querySelector(".games-grid");

// Функция для отрисовки карточек
function renderGames(gamesArray) {
  // 1. Проходимся по массиву (map) и превращаем каждый объект в HTML-строку
  const cardsHTML = gamesArray
    .map(function (game) {
      return `
      <article class="game-card">
        <div class="game-card__cover" data-tone="${game.tone}">
          <span class="game-card__badge game-card__badge--${game.status}">${getStatusLabel(game.status)}</span>
          <span class="game-card__placeholder">${game.title}</span>
        </div>
        
        <div class="game-card__body">
          <h3 class="game-card__title">${game.title}</h3>
          <p class="game-card__meta">${game.platform} • ${game.year}</p>
          <div class="game-card__rating">
            <span class="game-card__stars">${getStars(game.rating)}</span>
            <span class="game-card__score">${game.rating}/10</span>
          </div>
        </div>
        
        <div class="game-card__actions">
          <button type="button" class="game-card__action" aria-label="Изменить статус">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
            </svg>
          </button>
          <button type="button" class="game-card__action game-card__action--danger" aria-label="Удалить игру">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              <line x1="10" y1="11" x2="10" y2="17" />
              <line x1="14" y1="11" x2="14" y2="17" />
            </svg>
          </button>
        </div>
      </article>
    `;
    })
    .join(""); // 2. Склеиваем массив строк в одну большую строку

  // 3. Вставляем готовый HTML в контейнер
  gridContainer.innerHTML = cardsHTML;
}

// Функция для подсчета и обновления статистики
function updateStats() {
  // 1. Считаем общее количество игр
  const total = games.length;

  // 2. Считаем игры с конкретным статусом с помощью .filter()
  const backlogCount = games.filter(function (game) {
    return game.status === "backlog";
  }).length;

  const playingCount = games.filter(function (game) {
    return game.status === "playing";
  }).length;

  const completedCount = games.filter(function (game) {
    return game.status === "completed";
  }).length;

  const droppedCount = games.filter(function (game) {
    return game.status === "dropped";
  }).length;

  // 3. Находим элементы на странице и вставляем в них цифры
  document.getElementById("stat-total").textContent = total;
  document.getElementById("stat-backlog").textContent = backlogCount;
  document.getElementById("stat-playing").textContent = playingCount;
  document.getElementById("stat-completed").textContent = completedCount;
  document.getElementById("stat-dropped").textContent = droppedCount;
}

// Вспомогательная функция для красивого текста статуса
function getStatusLabel(status) {
  const labels = {
    backlog: "Бэклог",
    playing: "Прохожу",
    completed: "Пройдено",
    dropped: "Брошено",
  };
  return labels[status] || status;
}

// Вспомогательная функция для звезд
function getStars(rating) {
  // Округляем оценку (9/10 = 4.5 -> 5 звезд, 8/10 = 4 звезды)
  const fullStars = Math.round(rating / 2);
  return "★".repeat(fullStars) + "☆".repeat(5 - fullStars);
}

// ВЫЗЫВАЕМ ФУНКЦИЮ, чтобы отрисовать карточки при загрузке
renderGames(games);
updateStats();
