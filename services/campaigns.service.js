const crypto = require('node:crypto');
const repo = require('../models/campaigns.repository');

const fail = (status, field, message) => Object.assign(new Error(message), { status, errors: { [field]: message } });

// Business rules
function check(items, data, current) {
  if (data.endDate <= data.startDate) throw fail(400, 'endDate', 'End date must be after start date');
  const title = data.title.toLowerCase();
  if (items.some((i) => i.id !== current?.id && i.title.toLowerCase() === title)) {
    throw fail(409, 'title', 'A campaign with this title already exists');
  }
  if (current?.status === 'completed' && data.status !== 'completed') {
    throw fail(409, 'status', 'A completed campaign cannot be reopened');
  }
}

exports.list = async ({ q, category, sort, order }) => {
  let items = await repo.readAll();
  if (q) items = items.filter((i) => i.title.toLowerCase().includes(q.toLowerCase()));
  if (category) items = items.filter((i) => i.category === category);
  const key = sort || 'title';
  const dir = order === 'desc' ? -1 : 1;
  return items.sort((a, b) => dir * (key === 'goalAmount' ? a[key] - b[key] : a[key].localeCompare(b[key])));
};
exports.findById = async (id) => (await repo.readAll()).find((i) => i.id === id);
exports.create = (data) => repo.change((items) => {
  check(items, data);
  const now = new Date().toISOString();
  const item = { id: crypto.randomUUID(), ...data, createdAt: now, updatedAt: now };
  items.push(item);
  return item;
});
exports.update = (current, data) => repo.change((items) => {
  const item = items.find((i) => i.id === current.id);
  check(items, data, item);
  return Object.assign(item, data, { updatedAt: new Date().toISOString() });
});
exports.remove = (id) => repo.change((items) => {
  items.splice(items.findIndex((i) => i.id === id), 1);
});
