import {IS_DEV, IS_PROD} from '@e-cline/js_env';

import {
  assert,
  castExists,
  castType,
  debugAssert,
  debugCastExists,
  debugCastType,
  defineTypeGuard,
} from './asserts.ts';

// Expect: tree-shaken (because unused).
// The string lets the test tell whether the call itself survived, not just the
// variable's name.
const _myUnusedGuard = defineTypeGuard<string>(
  (input) => input === '[unused guard]',
);

// Expect: NOT tree-shaken (because used below).
const myCustomStringGuard = defineTypeGuard<string>(
  (input) => typeof input === 'string',
);

function getStringOrNumber(): string | number {
  return Math.random() > 0.5 ? 'str' : 123;
}
function getNumberOrNull(): number | null {
  return Math.random() > 0.5 ? 123 : null;
}

export function main() {
  // Expect: tree-shaken
  if (IS_DEV) console.log('[env:IS_DEV]');
  // Expect: NOT tree-shaken.
  if (IS_PROD) console.log('[env:IS_PROD]');

  // Expect: tree-shaken
  debugAssert(Date.now() === 0, () => '[debugAssert error]');
  // Expect: NOT tree-shaken.
  assert(Date.now() === 0, () => '[assert error]');

  // Expect: tree-shaken. The results are unused, so in development these also
  // check that a call made only for its check is not dropped.
  debugCastType(
    getStringOrNumber(),
    myCustomStringGuard,
    () => '[bare debugCastType error]',
  );
  debugCastExists(getNumberOrNull(), () => `[bare debugCastExists error]`);

  // Expect: tree-shaken
  const v1 = debugCastType(
    getStringOrNumber(),
    myCustomStringGuard,
    () => '[debugCastType error]',
  );
  // Expect: NOT tree-shaken.
  const v2 = castType(
    getStringOrNumber(),
    myCustomStringGuard,
    () => '[castType error]',
  );
  // Expect: tree-shaken
  const v3 = debugCastExists(
    getNumberOrNull(),
    () => `[debugCastExists error]`,
  );
  // Expect: NOT tree-shaken.
  const v4 = castExists(getNumberOrNull(), () => `[castExists error]`);

  return {v1, v2, v3, v4};
}

export const mainResult = main();
