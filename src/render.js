import { getStars, getStatusLabel } from "./utils.js";

export function renderGames(gamesArray) {
  const gridContainer = document.querySelector(".games-grid");
  if (!gridContainer) return;

  const cardsHTML = gamesArray
    .map(function (game) {
      return `
      <article class="game-card" data-id="${game.id}">
        <div class="game-card__cover" data-tone="${game.tone}">
          <span class="game-card__badge game-card__badge--${game.status}">${getStatusLabel(game.status)}</span>
          <span class="game-card__placeholder">${game.title}</span>
        </div>
        <div class="game-card__body">
          <h3 class="game-card__title">${game.title}</h3>
          <p class="game-card__meta">${game.platform} • ${game.year}</p>
          <div class="game-card__rating">
            ${
              game.rating === null
                ? `<span class="game-card__score">Не оценено</span>`
                : `<span class="game-card__stars">${getStars(game.rating)}</span>
                 <span class="game-card__score">${game.rating}/10</span>`
            }
          </div>
        </div>
        <div class="game-card__actions">
          <button type="button" class="game-card__action" data-action="edit" aria-label="Изменить статус">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
            </svg>
          </button>
          <button type="button" class="game-card__action game-card__action--danger" data-action="delete" aria-label="Удалить игру">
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
    .join("");

  gridContainer.innerHTML = cardsHTML;
}
