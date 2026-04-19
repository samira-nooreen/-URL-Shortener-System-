const env = require('../config/env');

class SimpleUrlCache {
  constructor(maxSize) {
    this.maxSize = maxSize;
    this.store = new Map();
    this.hits = 0;
    this.misses = 0;
    this.evictions = 0;
  }

  get(code) {
    const value = this.store.get(code);
    if (!value) {
      this.misses += 1;
      return null;
    }

    this.hits += 1;

    // LRU policy: move the key to the end on read.
    this.store.delete(code);
    this.store.set(code, value);
    return value;
  }

  set(code, value) {
    if (this.store.has(code)) {
      this.store.delete(code);
    }

    this.store.set(code, value);

    if (this.store.size > this.maxSize) {
      const oldestKey = this.store.keys().next().value;
      this.store.delete(oldestKey);
      this.evictions += 1;
    }
  }

  delete(code) {
    this.store.delete(code);
  }

  stats() {
    return {
      maxSize: this.maxSize,
      size: this.store.size,
      hits: this.hits,
      misses: this.misses,
      evictions: this.evictions,
      hitRate: this.hits + this.misses === 0 ? 0 : this.hits / (this.hits + this.misses),
    };
  }
}

module.exports = new SimpleUrlCache(env.cacheMaxSize);
