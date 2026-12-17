import assert from "assert";

import LRU from "../src/index.ts";

function testLinkedList(cache: LRU, expectedList: string[] | null = null) {
  if (expectedList) {
    expect(cache.length).toEqual(expectedList.length);
  }
  let previous = null;
  let current = cache["h"];
  // eslint-disable-next-line no-constant-condition
  for (let index = 0; index < cache.length; index++) {
    expect(current).toBeTruthy();
    assert(current);
    expect(current.p).toBe(previous);
    if (expectedList) {
      expect(current.k).toEqual(expectedList[index]);
    }
    previous = current;
    current = current.n;
  }
  expect(current).toBe(null);
  expect(cache["t"]).toBe(previous);
}

it("set 1", () => {
  const cache = new LRU({ maxLength: 3 });
  expect(cache.get("foo")).toBe(undefined);
  cache.set("foo", 27);
  expect(cache.get("foo")).toEqual(27);
  expect(cache.length).toEqual(1);
});

it("change value", () => {
  const cache = new LRU({ maxLength: 3 });
  testLinkedList(cache, []);
  cache.set("foo", 27);
  testLinkedList(cache, ["foo"]);
  expect(cache.length).toEqual(1);
  cache.set("foo", 28);
  expect(cache.length).toEqual(1);
  expect(cache.get("foo")).toEqual(28);
  testLinkedList(cache, ["foo"]);
});

it("least recent 'get'", () => {
  const cache = new LRU({ maxLength: 3 });
  cache.set("foo", 28);
  cache.set("baz", 30);
  cache.set("bar", 29);
  expect(cache.length).toEqual(3);
  testLinkedList(cache, ["bar", "baz", "foo"]);
  expect(cache.get("foo")).toEqual(28);
  expect(cache.get("bar")).toEqual(29);
  expect(cache.get("baz")).toEqual(30);
  // foo is now the least recently used
  testLinkedList(cache, ["baz", "bar", "foo"]);
  cache.set("qux", 31);
  testLinkedList(cache, ["qux", "baz", "bar"]);
  expect(cache.length).toEqual(3);
  expect(cache.get("foo")).toBe(undefined);
  expect(cache.get("bar")).toEqual(29);
  expect(cache.get("baz")).toEqual(30);
  expect(cache.get("qux")).toEqual(31);
  testLinkedList(cache, ["qux", "baz", "bar"]);
  // bar is now the least recently fetched (but not the least recently set)
  cache.set("quux", 32);
  testLinkedList(cache, ["quux", "qux", "baz"]);
  expect(cache.length).toEqual(3);
  expect(cache.get("bar")).toBe(undefined);
  expect(cache.get("qux")).toEqual(31);
  expect(cache.get("baz")).toEqual(30);
  expect(cache.get("quux")).toEqual(32);
  testLinkedList(cache, ["quux", "baz", "qux"]);
});

it("least recent 'set'", () => {
  const cache = new LRU({ maxLength: 3 });
  cache.set("foo", 28);
  cache.set("bar", 29);
  cache.set("baz", 30);
  cache.set("qux", 31);
  cache.set("quux", 32);
  testLinkedList(cache, ["quux", "qux", "baz"]);
  expect(cache.length).toEqual(3);
  expect(cache.get("foo")).toBe(undefined);
  expect(cache.get("bar")).toBe(undefined);
  expect(cache.get("baz")).toEqual(30);
  expect(cache.get("qux")).toEqual(31);
  expect(cache.get("quux")).toEqual(32);
  testLinkedList(cache, ["quux", "qux", "baz"]);
});

it("reset", () => {
  let disposed: string[] = [];
  const cache = new LRU({
    maxLength: 3,
    dispose(key) {
      disposed.push(key);
    },
  });

  // Storing 5 keys keeps last 3 and disposes first 2
  cache.set("foo", 28);
  cache.set("baz", 30);
  cache.set("bar", 29);
  cache.set("qux", 31);
  cache.set("quux", 32);
  testLinkedList(cache, ["quux", "qux", "bar"]);
  expect(cache.length).toEqual(3);
  expect(disposed).toEqual(["foo", "baz"]);
  disposed = [];

  // Resetting cache disposes these three
  cache.reset();
  testLinkedList(cache, []);
  expect(cache.length).toEqual(0);
  expect(disposed).toEqual(["bar", "qux", "quux"]);
  disposed = [];

  // And all the values are no longer present
  expect(cache.get("foo")).toBe(undefined);
  expect(cache.get("bar")).toBe(undefined);
  expect(cache.get("baz")).toBe(undefined);
  expect(cache.get("qux")).toBe(undefined);
  expect(cache.get("quux")).toBe(undefined);

  // Another reset does nothing
  cache.reset();
  testLinkedList(cache, []);
  expect(cache.length).toEqual(0);

  // After reset, cache behaves as if new
  testLinkedList(cache, []);
  expect(cache.length).toEqual(0);

  // Thus setting 5 keys stores 3 and disposes first 2
  cache.set("foo", 38);
  cache.set("baz", 40);
  cache.set("bar", 39);
  cache.set("qux", 41);
  cache.set("quux", 42);
  testLinkedList(cache, ["quux", "qux", "bar"]);
  expect(cache.length).toEqual(3);
  expect(disposed).toEqual(["foo", "baz"]);
  disposed = [];
});
