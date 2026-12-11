import fs from 'node:fs';
import path from 'node:path';
import { ENV } from '../config/env.js';

const DEFAULT_DB = {
  users: [],
  events: [],
  bookings: [],
  checkins: [],
  notifications: [],
  announcements: [],
  meta: {
    version: 1,
    seededAt: null,
    updatedAt: null,
  },
};

/**
 * Lightweight JSON-backed persistent data store with atomic file writes
 * and collection helpers for Eventify.
 */
class DataStore {
  constructor(filePath = ENV.DATA_FILE) {
    this.filePath = filePath;
    this.data = structuredClone(DEFAULT_DB);
    this.initialized = false;
  }

  init() {
    if (this.initialized) return this.data;
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (fs.existsSync(this.filePath)) {
      try {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        const parsed = JSON.parse(raw);
        this.data = {
          ...structuredClone(DEFAULT_DB),
          ...parsed,
          meta: {
            ...DEFAULT_DB.meta,
            ...(parsed.meta || {}),
          },
        };
      } catch {
        this.data = structuredClone(DEFAULT_DB);
        this.persist();
      }
    } else {
      this.persist();
    }
    this.initialized = true;
    return this.data;
  }

  persist() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    this.data.meta.updatedAt = new Date().toISOString();
    const tmpPath = `${this.filePath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(this.data, null, 2), 'utf-8');
    fs.renameSync(tmpPath, this.filePath);
  }

  getCollection(name) {
    this.init();
    if (!Array.isArray(this.data[name])) {
      this.data[name] = [];
    }
    return this.data[name];
  }

  findById(collection, id) {
    return this.getCollection(collection).find((item) => item.id === id) || null;
  }

  findOne(collection, predicate) {
    return this.getCollection(collection).find(predicate) || null;
  }

  filter(collection, predicate) {
    return this.getCollection(collection).filter(predicate);
  }

  insert(collection, record) {
    const items = this.getCollection(collection);
    items.push(record);
    this.persist();
    return record;
  }

  updateById(collection, id, updater) {
    const items = this.getCollection(collection);
    const idx = items.findIndex((item) => item.id === id);
    if (idx === -1) return null;
    const updated =
      typeof updater === 'function'
        ? updater(items[idx])
        : { ...items[idx], ...updater, updatedAt: new Date().toISOString() };
    items[idx] = updated;
    this.persist();
    return updated;
  }

  deleteById(collection, id) {
    const items = this.getCollection(collection);
    const idx = items.findIndex((item) => item.id === id);
    if (idx === -1) return false;
    items.splice(idx, 1);
    this.persist();
    return true;
  }

  replaceAll(newData) {
    this.data = {
      ...structuredClone(DEFAULT_DB),
      ...newData,
      meta: {
        ...DEFAULT_DB.meta,
        ...(newData.meta || {}),
        updatedAt: new Date().toISOString(),
      },
    };
    this.initialized = true;
    this.persist();
  }
}

export const db = new DataStore();
export { DataStore };
