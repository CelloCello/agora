import type { GameCatalog, GameEntry } from '../data/catalog';
import { siteUrl } from '../data/catalog';

export interface AppShell {
  destroy(): void;
}

function element<K extends keyof HTMLElementTagNameMap>(
  tagName: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tagName);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function createPlayLink(game: GameEntry, baseUrl: string): HTMLAnchorElement {
  const link = element('a', 'play-link');
  link.href = siteUrl(baseUrl, `games/${game.id}/`);
  link.dataset.playGame = game.id;
  link.append(element('span', undefined, `Play ${game.title}`));

  const arrow = element('span', 'play-link__arrow', '↗');
  arrow.setAttribute('aria-hidden', 'true');
  link.append(arrow);
  return link;
}

function createGameMeta(game: GameEntry): HTMLDListElement {
  const list = element('dl', 'game-meta');
  const values = [
    ['Genre', game.genres.join(' · ')],
    ['Controls', game.controls],
  ];

  for (const [label, value] of values) {
    const item = element('div', 'game-meta__item');
    item.append(element('dt', undefined, label), element('dd', undefined, value));
    list.append(item);
  }

  return list;
}

function createGameImage(game: GameEntry, baseUrl: string): HTMLElement {
  const figure = element('figure', 'game-visual');
  const link = element('a', 'game-visual__link');
  link.href = siteUrl(baseUrl, `games/${game.id}/`);
  link.setAttribute('aria-label', `Play ${game.title}`);

  const image = element('img', 'game-visual__image');
  image.src = siteUrl(baseUrl, game.cover);
  image.alt = `${game.title}: a jumping orange cat descending between apartment windowsills`;
  image.width = 1440;
  image.height = 960;
  image.loading = 'eager';
  image.decoding = 'async';

  link.append(image);
  figure.append(link, element('figcaption', undefined, 'Playable in your browser · No account'));
  return figure;
}

function createFeaturedGame(game: GameEntry, baseUrl: string): HTMLElement {
  const article = element('article', 'game-feature');
  article.dataset.gameId = game.id;

  const copy = element('div', 'game-feature__copy');
  copy.append(
    element('p', 'now-showing', 'Now showing'),
    element('h2', undefined, game.title),
    element('p', 'game-tagline', game.tagline),
    element('p', 'game-description', game.description),
    createGameMeta(game),
    createPlayLink(game, baseUrl),
  );

  article.append(copy, createGameImage(game, baseUrl));
  return article;
}

function createCollectionGame(game: GameEntry, baseUrl: string): HTMLElement {
  const article = element('article', 'collection-game');
  article.dataset.gameId = game.id;
  const image = createGameImage(game, baseUrl);
  const copy = element('div', 'collection-game__copy');
  copy.append(
    element('h3', undefined, game.title),
    element('p', 'game-tagline', game.tagline),
    createPlayLink(game, baseUrl),
  );
  article.append(image, copy);
  return article;
}

export function mountAppShell(root: HTMLElement, catalog: GameCatalog, baseUrl: string): AppShell {
  const shell = element('div', 'site-shell');
  const header = element('header', 'hero');
  const nav = element('nav', 'site-nav');
  nav.setAttribute('aria-label', 'Primary navigation');

  const brand = element('a', 'brand', 'Agora');
  brand.href = siteUrl(baseUrl, '');
  const gamesLink = element('a', 'nav-link', 'Games');
  gamesLink.href = '#games';
  nav.append(brand, gamesLink);

  const heroCopy = element('div', 'hero-copy');
  const title = element('h1', undefined, 'Agora');
  const statement = element('p', 'hero-statement', 'A small public square for tiny games.');
  const note = element('p', 'hero-note', 'Open a door, play for a while, come back whenever.');
  heroCopy.append(title, statement, note);
  header.append(nav, heroCopy);

  const main = element('main');
  const gamesSection = element('section', 'games-section');
  gamesSection.id = 'games';
  gamesSection.setAttribute('aria-labelledby', 'games-title');
  const sectionHeader = element('div', 'section-header');
  const sectionTitle = element('h2', undefined, 'Games in the square');
  sectionTitle.id = 'games-title';
  sectionHeader.append(sectionTitle, element('p', undefined, 'Small worlds, ready when you are.'));
  gamesSection.append(sectionHeader);

  if (catalog.games.length === 0) {
    const emptyState = element('div', 'empty-state');
    emptyState.append(
      element('h3', undefined, 'The square is opening soon.'),
      element('p', undefined, 'The first game is being prepared. Come back for opening day.'),
    );
    gamesSection.append(emptyState);
  } else {
    const featured = catalog.games.find((game) => game.featured);
    if (featured) gamesSection.append(createFeaturedGame(featured, baseUrl));

    const remaining = catalog.games.filter((game) => !game.featured);
    if (remaining.length > 0) {
      const collection = element('div', 'game-collection');
      for (const game of remaining) collection.append(createCollectionGame(game, baseUrl));
      gamesSection.append(collection);
    }
  }

  main.append(gamesSection);

  const footer = element('footer', 'site-footer');
  footer.append(element('p', undefined, 'Built for the open web.'));

  shell.append(header, main, footer);
  root.replaceChildren(shell);

  return {
    destroy() {
      root.replaceChildren();
    },
  };
}
