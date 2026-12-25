const fs = require('node:fs/promises');
const path = require('node:path');
const FILE = path.join(__dirname, '..', 'data', 'campaigns.json');
let queue = Promise.resolve();

const readAll = async () => JSON.parse(await fs.readFile(FILE, 'utf8'));

// Queue: read -> change -> write, one request at a time
function change(fn) {
  const task = queue.then(async () => {
    const items = await readAll();
    const result = fn(items);
    await fs.writeFile(FILE, JSON.stringify(items, null, 2));
    return result;
  });
  queue = task.catch(() => {}); // an error must not block the next writes
  return task;
}
module.exports = { readAll, change };
