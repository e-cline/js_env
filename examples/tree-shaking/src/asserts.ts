// Small assert and type-guard helpers built on `IS_DEV`, standing in for the
// kind of code a consumer of this package writes. `main.ts` uses them to check
// that the `debug*` variants, and unused guards, are stripped from a
// production bundle.

import {IS_DEV} from '@e-cline/js_env';

export type MessageOrMessageFn = string | (() => string);

export type TypeGuard<T> = (input: unknown) => input is T;

export function assert(
  condition: unknown,
  message?: MessageOrMessageFn,
): asserts condition {
  if (condition) return;
  throw new Error(typeof message === 'function' ? message() : message);
}

export function debugAssert(
  condition: unknown,
  message?: MessageOrMessageFn,
): asserts condition {
  if (!IS_DEV) return;
  assert(condition, message);
}

// Lets the bundler drop calls whose result is unused. Keep it in a `//` or `/*`
// comment: Rolldown ignores it inside a `/**` doc comment. Don't add it to the
// `debug*` helpers below, or their checks can be dropped from development builds
// too; the `IS_DEV` test already strips them from production.
// @__NO_SIDE_EFFECTS__
export function defineTypeGuard<T>(guard: TypeGuard<T>): TypeGuard<T> {
  return Object.assign(guard, {matches: guard});
}

export function castType<T>(
  input: unknown,
  guard: TypeGuard<T>,
  message?: MessageOrMessageFn,
): T {
  assert(guard(input), message);
  return input as T;
}

export function debugCastType<T>(
  input: unknown,
  guard: TypeGuard<T>,
  message?: MessageOrMessageFn,
): T {
  if (IS_DEV) assert(guard(input), message);
  return input as T;
}

export function castExists<T>(
  input: T,
  message?: MessageOrMessageFn,
): NonNullable<T> {
  assert(input != null, message);
  return input;
}

export function debugCastExists<T>(
  input: T,
  message?: MessageOrMessageFn,
): NonNullable<T> {
  if (!IS_DEV) return input as NonNullable<T>;
  return castExists(input, message);
}
