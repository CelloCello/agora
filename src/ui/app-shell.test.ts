import { beforeEach, describe, expect, it } from 'vitest';
import type { GameCatalog } from '../data/catalog';
import { mountAppShell } from './app-shell';

const catalog: GameCatalog = {
  games: [
    {
      id: 'downstairs',
      title: 'Downstairs',
      tagline: 'Keep moving.',
      description: 'Guide a jumping cat.',
      repository: 'CelloCello/downstairs',
      ref: 'main',
      cover: 'covers/downstairs.webp',
      genres: ['Arcade', 'Endless'],
      controls: 'Keyboard and touch',
      featured: true,
    },
  ],
};

describe('app shell', () => {
  let root: HTMLElement;

  beforeEach(() => {
    root = document.createElement('div');
  });

  it('renders the featured game and Pages-aware links', () => {
    mountAppShell(root, catalog, '/agora/');

    expect(root.querySelector('h1')?.textContent).toBe('Agora');
    expect(root.querySelector('[data-game-id="downstairs"] h2')?.textContent).toBe('Downstairs');
    expect(root.querySelector<HTMLAnchorElement>('[data-play-game]')?.getAttribute('href')).toBe(
      '/agora/games/downstairs/',
    );
    expect(root.querySelector<HTMLImageElement>('img')?.getAttribute('src')).toBe(
      '/agora/covers/downstairs.webp',
    );
    expect(root.querySelector('.hero-note')?.textContent).toBe(
      'Open a door, play for a while, come back whenever.',
    );
    expect(root.querySelector('.site-footer')?.textContent).toBe('Built for the open web.');
    expect(root.textContent).not.toContain('CelloCello');
  });

  it('renders an informative empty state', () => {
    mountAppShell(root, { games: [] }, '/agora/');

    expect(root.querySelector('.empty-state h3')?.textContent).toBe('The square is opening soon.');
    expect(root.querySelector('[data-play-game]')).toBeNull();
  });

  it('removes the interface during teardown', () => {
    const app = mountAppShell(root, catalog, '/agora/');
    app.destroy();
    expect(root.childElementCount).toBe(0);
  });
});
