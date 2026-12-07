import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { getIsMongoConnected } from './mongodb';
import { mongooseModelMap } from '../models/mongooseSchemas';

export interface BaseDoc {
  _id: string;
  createdAt?: string;
  updatedAt?: string;
}

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'pust_resulttrack.json');

type StoreMap = Record<string, any[]>;

class LocalDatabase {
  private store: StoreMap = {};

  constructor() {
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.store = JSON.parse(raw) || {};
      }
    } catch {
      this.store = {};
    }
  }

  private persist() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.store, null, 2), 'utf-8');
    } catch (err) {
      console.warn('LocalDB persist warning:', err);
    }
  }

  getList(name: string): any[] {
    if (!this.store[name]) {
      this.store[name] = [];
    }
    return this.store[name];
  }

  setList(name: string, items: any[]) {
    this.store[name] = items;
    this.persist();
  }

  getCollection<T extends BaseDoc>(name: string): Collection<T> {
    return new Collection<T>(name, this);
  }
}

function matchesQuery(doc: Record<string, any>, query: Record<string, any>): boolean {
  for (const [key, value] of Object.entries(query)) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      if ('$ne' in value) {
        if (doc[key] === value.$ne) return false;
      } else if ('$in' in value && Array.isArray(value.$in)) {
        if (!value.$in.includes(doc[key])) return false;
      }
    } else if (doc[key] !== value) {
      return false;
    }
  }
  return true;
}

export class Collection<T extends BaseDoc> {
  constructor(private name: string, private localDb: LocalDatabase) {}

  private get mongooseModel() {
    return getIsMongoConnected() ? mongooseModelMap[this.name] : null;
  }

  async find(query: Record<string, any> = {}): Promise<T[]> {
    const model = this.mongooseModel;
    if (model) {
      return model.find(query).lean();
    }
    const list = this.localDb.getList(this.name);
    if (!query || Object.keys(query).length === 0) {
      return list.map(item => ({ ...item }));
    }
    return list.filter(item => matchesQuery(item, query)).map(item => ({ ...item }));
  }

  async findOne(query: Record<string, any> = {}): Promise<T | null> {
    const model = this.mongooseModel;
    if (model) {
      return model.findOne(query).lean();
    }
    const list = this.localDb.getList(this.name);
    const found = list.find(item => matchesQuery(item, query));
    return found ? { ...found } : null;
  }

  async findById(id: string): Promise<T | null> {
    return this.findOne({ _id: id });
  }

  async create(data: Partial<T>): Promise<T> {
    const now = new Date().toISOString();
    const doc = {
      _id: (data as any)._id || crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
      ...data,
    } as T;

    const model = this.mongooseModel;
    if (model) {
      const created = await model.create(doc);
      return created.toObject ? created.toObject() : created;
    }

    const list = this.localDb.getList(this.name);
    list.push(doc);
    this.localDb.setList(this.name, list);
    return { ...doc };
  }

  async findByIdAndUpdate(id: string, update: Partial<T>): Promise<T | null> {
    const model = this.mongooseModel;
    if (model) {
      return model
        .findOneAndUpdate({ _id: id }, { ...update, updatedAt: new Date().toISOString() }, { new: true })
        .lean();
    }

    const list = this.localDb.getList(this.name);
    const idx = list.findIndex(item => item._id === id);
    if (idx === -1) return null;
    const updated = {
      ...list[idx],
      ...update,
      _id: id,
      updatedAt: new Date().toISOString(),
    };
    list[idx] = updated;
    this.localDb.setList(this.name, list);
    return { ...updated };
  }

  async deleteOne(query: Record<string, any>): Promise<boolean> {
    const model = this.mongooseModel;
    if (model) {
      const res = await model.deleteOne(query);
      return (res.deletedCount || 0) > 0;
    }
    const list = this.localDb.getList(this.name);
    const idx = list.findIndex(item => matchesQuery(item, query));
    if (idx === -1) return false;
    list.splice(idx, 1);
    this.localDb.setList(this.name, list);
    return true;
  }

  async deleteMany(query: Record<string, any> = {}): Promise<number> {
    const model = this.mongooseModel;
    if (model) {
      const res = await model.deleteMany(query);
      return res.deletedCount || 0;
    }
    const list = this.localDb.getList(this.name);
    if (!query || Object.keys(query).length === 0) {
      const count = list.length;
      this.localDb.setList(this.name, []);
      return count;
    }
    const remaining = list.filter(item => !matchesQuery(item, query));
    const deleted = list.length - remaining.length;
    this.localDb.setList(this.name, remaining);
    return deleted;
  }

  async countDocuments(query: Record<string, any> = {}): Promise<number> {
    const model = this.mongooseModel;
    if (model) {
      return model.countDocuments(query);
    }
    const matches = await this.find(query);
    return matches.length;
  }
}

export const db = new LocalDatabase();
