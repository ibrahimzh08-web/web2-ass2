const CATEGORIES = ['education', 'health', 'environment', 'animals', 'social'];
const CURRENCIES = ['KZT', 'USD', 'EUR', 'RUB'];
const STATUSES = ['planned', 'active', 'completed'];
const SORT = ['title', 'goalAmount', 'startDate', 'endDate'];

exports.campaignSchema = {
  title: { type: 'string', required: true, min: 2, max: 200 },
  category: { type: 'enum', required: true, values: CATEGORIES },
  goalAmount: { type: 'number', required: true, min: 1, max: 1000000000 },
  currency: { type: 'enum', required: true, values: CURRENCIES },
  startDate: { type: 'date', required: true },
  endDate: { type: 'date', required: true },
  status: { type: 'enum', required: true, values: STATUSES }
};
exports.querySchema = {
  q: { type: 'string', max: 100 },
  category: { type: 'enum', values: CATEGORIES },
  sort: { type: 'enum', values: SORT },
  order: { type: 'enum', values: ['asc', 'desc'] }
};
Object.assign(exports, { CATEGORIES, CURRENCIES, STATUSES, SORT });
