const { validateInput } = require('../lib/validate');
const { calculateCampaignProgress } = require('../lib/calculator');

function run(query) {
  const { ok, values, errors } = validateInput(query);
  return ok ? { values, errors, result: calculateCampaignProgress(values) } : { values: query, errors, result: null };
}

exports.page = (req, res) => {
  if (Object.keys(req.query).length === 0) {
    const values = { todayDate: new Date().toISOString().slice(0, 10) };
    return res.render('calculator', { values, errors: {}, result: null });
  }
  const data = run(req.query);
  res.status(data.result ? 200 : 400).render('calculator', data);
};
exports.api = (req, res) => {
  const { values, errors, result } = run(req.query);
  if (!result) return res.status(400).json({ error: 'ValidationError', details: errors });
  res.json({ input: values, result });
};
