import crypto from 'node:crypto';

const DEFAULT_DATA = {
  users: [],
  articles: [],
  bookmarks: [],
  history: [],
  comments: [],
  newsletter: [],
  reports: [],
  advertisements: [],
  settings: {
    siteName: 'NewsReader',
    tagline: 'Your daily signal',
    maintenanceMode: false,
  },
  categories: [
    { id: crypto.randomUUID(), name: 'Technology', slug: 'technology', active: true, createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Business', slug: 'business', active: true, createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Science', slug: 'science', active: true, createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Sports', slug: 'sports', active: true, createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'Health', slug: 'health', active: true, createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), name: 'World', slug: 'world', active: true, createdAt: new Date().toISOString() },
  ],
  sources: [],
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export class KvStore {
  constructor(kvNamespace) {
    this.kv = kvNamespace;
  }

  async ensureCollection(name) {
    if (!Object.prototype.hasOwnProperty.call(DEFAULT_DATA, name)) {
      throw new Error(`Unknown data collection: ${name}`);
    }
    const existing = await this.kv.get(name, 'json');
    if (!existing) {
      await this.kv.put(name, JSON.stringify(DEFAULT_DATA[name]));
    }
  }

  async read(name) {
    await this.ensureCollection(name);
    const data = await this.kv.get(name, 'json');
    return data;
  }

  async write(name, value) {
    await this.ensureCollection(name);
    await this.kv.put(name, JSON.stringify(value));
    return value;
  }

  async create(name, value) {
    const record = { ...clone(value), id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    const records = await this.read(name);
    await this.write(name, [...records, record]);
    return record;
  }

  async update(name, id, changes) {
    const records = await this.read(name);
    const index = records.findIndex((record) => record.id === id);
    if (index < 0) return null;
    records[index] = { ...records[index], ...clone(changes), updatedAt: new Date().toISOString() };
    await this.write(name, records);
    return records[index];
  }

  async remove(name, id) {
    const records = await this.read(name);
    const next = records.filter((record) => record.id !== id);
    if (next.length === records.length) return false;
    await this.write(name, next);
    return true;
  }
}
