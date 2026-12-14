import {readFileSync} from 'node:fs';
import {join} from 'node:path';

import {beforeAll, describe, expect, test} from 'vite-plus/test';

// The bundles of `main.ts`, built by this package's `build` task.
const readBundle = (path: string) =>
  readFileSync(join(import.meta.dirname, '../dist', path), 'utf-8');

describe('production bundle', () => {
  let bundle: string;
  beforeAll(() => {
    bundle = readBundle('main.js');
  });

  test('strips IS_DEV branches and keeps IS_PROD ones', () => {
    expect(bundle).not.toContain('[env:IS_DEV]');
    expect(bundle).toContain('[env:IS_PROD]');
  });

  test('strips debugAssert() and keeps assert()', () => {
    expect(bundle).not.toContain('[debugAssert error]');
    expect(bundle).toContain('[assert error]');
  });

  test('strips debugCastType() and keeps castType()', () => {
    expect(bundle).not.toContain('[debugCastType error]');
    expect(bundle).toContain('[castType error]');
  });

  test('strips debugCastExists() and keeps castExists()', () => {
    expect(bundle).not.toContain('[debugCastExists error]');
    expect(bundle).toContain('[castExists error]');
  });

  test('strips debug calls whose result is unused', () => {
    expect(bundle).not.toContain('[bare debugCastType error]');
    expect(bundle).not.toContain('[bare debugCastExists error]');
  });

  test('strips unused @__NO_SIDE_EFFECTS__ calls', () => {
    expect(bundle).not.toContain('[unused guard]');
    expect(bundle).toContain('myCustomStringGuard');
  });
});

describe('development bundle', () => {
  let bundle: string;
  beforeAll(() => {
    bundle = readBundle('dev/main.js');
  });

  test('keeps IS_DEV branches and strips IS_PROD ones', () => {
    expect(bundle).toContain('[env:IS_DEV]');
    expect(bundle).not.toContain('[env:IS_PROD]');
  });

  // Marking a debug helper `@__NO_SIDE_EFFECTS__` would drop its check here.
  test.each([
    '[debugAssert error]',
    '[debugCastType error]',
    '[debugCastExists error]',
    '[bare debugCastType error]',
    '[bare debugCastExists error]',
  ])('keeps the check reporting %s', (message) => {
    expect(bundle).toContain(message);
  });
});
