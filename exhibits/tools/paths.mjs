import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = dirname(dirname(fileURLToPath(import.meta.url)));
export const dist = resolve(process.env.EXHIBIT_DIST || join(root, 'dist'));
export const projects = resolve(process.env.EXHIBIT_PROJECTS || join(root, '../..'));
export const modules = join(resolve(process.env.EXHIBIT_DEPS || root), 'node_modules');
export const dependency = createRequire(join(modules, '../package.json'));

export const models = {
  pip: ['copperwake/Content/Messenger/Courier.glb',
    '17783afa22e209c4f8c849fd895a0db80a1ab46786a327fd1972fc4c0b24368f'],
  tram: ['snowline-47/Game/rolling_stock/line47.glb',
    'c39714cac625bc8296db86b2aead2f37779582f92ae3f892eca723dabb181a3d'],
  tug: ['harbor-shift/Web/art/tug.glb',
    '8860bd9cdbff58b58fd02665c6166f8bca4f8638c98227219f99e607b25e8fca'],
  lark: ['solstice-drift/art/lark.glb',
    '50b0a03cdfb8c15a72d480a041761aa9c90f8e5676dcf0141817088af14946fe'],
};
