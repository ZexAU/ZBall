// stub.js: a do-nothing object for the browser parts the headless sim never shows (DOM elements,
// the WebGL renderer, the tuning panel). Every property read gives another stub, every call
// returns a stub, and writes are kept so code that reads back what it set still works.
'use strict';
function makeStub(name = 'stub') {
  const own = new Map();
  const fn = function () {};
  const handler = {
    get(_, k) {
      if (own.has(k)) return own.get(k);
      if (k === Symbol.toPrimitive) return h => (h === 'number' ? 0 : '');
      if (k === Symbol.iterator) return function* () {};
      if (k === 'then') return undefined;   // not a promise
      if (k === 'toString' || k === 'valueOf') return () => '';
      if (k === 'length') return 0;
      const s = makeStub(name + '.' + String(k)); own.set(k, s); return s;
    },
    set(_, k, v) { own.set(k, v); return true; },
    has() { return true; },
    apply() { return makeStub(name + '()'); },
    construct() { return makeStub('new ' + name); },
  };
  return new Proxy(fn, handler);
}
module.exports = { makeStub };
