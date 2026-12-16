import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shuffle } from './shuffle.ts';

test('returns an empty array for empty input', () => {
    const input: number[] = [];
    const result = shuffle(input);

    assert.deepEqual(result, []);
    assert.notEqual(result, input);
});

test('returns a new array with the same element for single-element input', () => {
    const input = [42];
    const result = shuffle(input);

    assert.deepEqual(result, [42]);
    assert.notEqual(result, input);
});

test('does not mutate the input array', () => {
    const input = [1, 2, 3, 4, 5];
    const snapshot = [...input];

    const result = shuffle(input);

    assert.deepEqual(input, snapshot);
    assert.notEqual(result, input);
});

test('preserves all elements including duplicates', () => {
    const input = [1, 2, 2, 3, 3, 3, 4];
    const result = shuffle(input);

    assert.equal(result.length, input.length);
    assert.deepEqual([...result].sort((a, b) => a - b), [...input].sort((a, b) => a - b));
});

test('preserves object references', () => {
    const a = { id: 'a' };
    const b = { id: 'b' };
    const c = { id: 'c' };
    const input = [a, b, c];

    const result = shuffle(input);

    assert.equal(result.length, 3);
    assert.equal(result.includes(a), true);
    assert.equal(result.includes(b), true);
    assert.equal(result.includes(c), true);
});

test('keeps original order when Math.random always selects current index', (t) => {
    t.mock.method(Math, 'random', () => 0.999999);

    const result = shuffle([1, 2, 3, 4]);

    assert.deepEqual(result, [1, 2, 3, 4]);
});

test('performs Fisher-Yates swap with index 0 when Math.random returns 0', (t) => {
    t.mock.method(Math, 'random', () => 0);

    const result = shuffle([1, 2, 3, 4]);

    assert.deepEqual(result, [2, 3, 4, 1]);
});

test('produces expected permutation for a deterministic random sequence', (t) => {
    const values = [0.5, 0.0, 0.9];
    let index = 0;
    t.mock.method(Math, 'random', () => values[index++]);

    // [1, 2, 3, 4]
    // i = 3: floor(0.5 * 4) = 2 -> swap(3, 2) -> [1, 2, 4, 3]
    // i = 2: floor(0.0 * 3) = 0 -> swap(2, 0) -> [4, 2, 1, 3]
    // i = 1: floor(0.9 * 2) = 1 -> swap(1, 1) -> [4, 2, 1, 3]
    const result = shuffle([1, 2, 3, 4]);

    assert.deepEqual(result, [4, 2, 1, 3]);
});

test('produces varied permutations across repeated runs', () => {
    const input = [1, 2, 3, 4, 5, 6];
    const seen = new Set<string>();

    for (let i = 0; i < 30; i += 1) {
        seen.add(shuffle(input).join(','));
    }

    assert.ok(seen.size > 1, 'expected shuffle to produce more than one distinct order');
});
