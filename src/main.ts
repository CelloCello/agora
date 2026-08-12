import '@fontsource-variable/archivo';
import './style.css';
import gamesJson from './data/games.json';
import { parseCatalog } from './data/catalog';
import { mountAppShell } from './ui/app-shell';

const root = document.querySelector<HTMLElement>('#app');

if (!root) {
  throw new Error('Agora requires an #app element.');
}

const catalog = parseCatalog(gamesJson);
const appShell = mountAppShell(root, catalog, import.meta.env.BASE_URL);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    appShell.destroy();
  });
}
