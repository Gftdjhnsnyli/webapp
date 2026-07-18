const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const dataDirectory = path.resolve(__dirname, '../../data');
const definitions = {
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

class JsonStore {
  constructor(directory = dataDirectory) {
    this.directory = directory;
    fs.mkdirSync(this.directory, { recursive: true });
    this.ensureFiles();
  }

  filePath(name) {
    if (!Object.prototype.hasOwnProperty.call(definitions, name)) {
      throw new Error(`Unknown data collection: ${name}`);
    }
    return path.join(this.directory, `${name}.json`);
  }

  ensureFiles() {
    for (const [name, value] of Object.entries(definitions)) {
      const file = this.filePath(name);
      if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify(value, null, 2));
    }
  }

  read(name) {
    const file = this.filePath(name);
    try {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (error) {
      throw new Error(`Could not read ${name} data: ${error.message}`);
    }
  }

  write(name, value) {
    const file = this.filePath(name);
    const temporaryFile = `${file}.${process.pid}.tmp`;
    fs.writeFileSync(temporaryFile, JSON.stringify(value, null, 2));
    fs.rmSync(file, { force: true });
    fs.renameSync(temporaryFile, file);
    return value;
  }

  create(name, value) {
    const record = { ...clone(value), id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    this.write(name, [...this.read(name), record]);
    return record;
  }

  update(name, id, changes) {
    const records = this.read(name);
    const index = records.findIndex((record) => record.id === id);
    if (index < 0) return null;
    records[index] = { ...records[index], ...clone(changes), updatedAt: new Date().toISOString() };
    this.write(name, records);
    return records[index];
  }

  remove(name, id) {
    const records = this.read(name);
    const next = records.filter((record) => record.id !== id);
    if (next.length === records.length) return false;
    this.write(name, next);
    return true;
  }
}

const store = new JsonStore();

module.exports = { JsonStore, store };
