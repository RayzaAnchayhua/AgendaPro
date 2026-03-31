import { base44 } from './base44Client';
import { seedIfNeeded } from './seedData';

const useBase44 = !!base44;

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

function getStore(entityName) {
  const raw = localStorage.getItem(`agendapro_${entityName}`);
  return raw ? JSON.parse(raw) : [];
}

function setStore(entityName, data) {
  localStorage.setItem(`agendapro_${entityName}`, JSON.stringify(data));
}

function createLocalEntity(entityName) {
  return {
    async list(sort) {
      let items = getStore(entityName);
      if (sort) {
        const desc = sort.startsWith('-');
        const field = desc ? sort.slice(1) : sort;
        items.sort((a, b) => {
          if (a[field] < b[field]) return desc ? 1 : -1;
          if (a[field] > b[field]) return desc ? -1 : 1;
          return 0;
        });
      }
      return items;
    },

    async filter(criteria, sort) {
      let items = getStore(entityName);
      items = items.filter(item =>
        Object.entries(criteria).every(([key, value]) => {
          if (Array.isArray(value)) return value.includes(item[key]);
          return item[key] === value;
        })
      );
      if (sort) {
        const desc = sort.startsWith('-');
        const field = desc ? sort.slice(1) : sort;
        items.sort((a, b) => {
          if (a[field] < b[field]) return desc ? 1 : -1;
          if (a[field] > b[field]) return desc ? -1 : 1;
          return 0;
        });
      }
      return items;
    },

    async get(id) {
      const items = getStore(entityName);
      return items.find(item => item.id === id) || null;
    },

    async create(data) {
      const items = getStore(entityName);
      const now = new Date().toISOString();
      const record = {
        id: generateId(),
        ...data,
        created_date: now,
        updated_date: now,
      };
      items.push(record);
      setStore(entityName, items);
      return record;
    },

    async update(id, data) {
      const items = getStore(entityName);
      const index = items.findIndex(item => item.id === id);
      if (index === -1) throw new Error(`Record ${id} not found`);
      items[index] = {
        ...items[index],
        ...data,
        updated_date: new Date().toISOString(),
      };
      setStore(entityName, items);
      return items[index];
    },

    async delete(id) {
      const items = getStore(entityName);
      const filtered = items.filter(item => item.id !== id);
      setStore(entityName, filtered);
    },
  };
}

function createBase44Entity(entityName) {
  const entity = base44.entities[entityName];
  return {
    list: (sort) => entity.list(sort),
    filter: (criteria, sort) => entity.filter(criteria, sort),
    get: (id) => entity.get(id),
    create: (data) => entity.create(data),
    update: (id, data) => entity.update(id, data),
    delete: (id) => entity.delete(id),
  };
}

function createEntity(entityName) {
  if (useBase44) return createBase44Entity(entityName);
  seedIfNeeded();
  return createLocalEntity(entityName);
}

export const Client = createEntity('Client');
export const Service = createEntity('Service');
export const Appointment = createEntity('Appointment');
