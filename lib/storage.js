const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');

let writeQueue = Promise.resolve();

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readHistory() {
  try {
    const text = await fs.readFile(HISTORY_FILE, 'utf8');
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed)) {
      throw new Error('History file does not contain a JSON array');
    }
    return parsed;
  } catch (err) {
    if (err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

async function appendRecord(input, result) {
  const record = {
    id: crypto.randomUUID(),
    input,
    result,
    createdAt: new Date().toISOString()
  };

  writeQueue = writeQueue.then(async () => {
    await ensureDir();
    const history = await readHistory();
    history.unshift(record);
    await fs.writeFile(HISTORY_FILE, JSON.stringify(history, null, 2), 'utf8');
  });

  await writeQueue;
  return record;
}

async function getHistory(limit = 20) {
  const history = await readHistory();
  return history.slice(0, limit);
}

async function clearHistory() {
  writeQueue = writeQueue.then(async () => {
    await ensureDir();
    await fs.writeFile(HISTORY_FILE, '[]', 'utf8');
  });
  await writeQueue;
}

module.exports = { appendRecord, getHistory, clearHistory, readHistory };
