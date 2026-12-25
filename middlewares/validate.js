function isDate(v) {
  const d = new Date(`${v}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
}

function checkField(raw, rule) {
  if (raw !== undefined && typeof raw !== 'string') return { error: 'has an invalid value' };
  const text = (raw ?? '').trim();
  if (!text) return rule.required ? { error: 'is required' } : {};
  if (rule.type === 'enum' && !rule.values.includes(text)) return { error: `must be one of: ${rule.values.join(', ')}` };
  if (rule.type === 'date' && !isDate(text)) return { error: 'must be a valid date' };
  const numeric = rule.type === 'number' || rule.type === 'integer';
  const value = numeric ? Number(text) : text;
  if (numeric && !Number.isFinite(value)) return { error: 'must be a number' };
  if (rule.type === 'integer' && !Number.isInteger(value)) return { error: 'must be a whole number' };
  const size = numeric ? value : text.length;
  if (rule.min !== undefined && size < rule.min) return { error: `minimum is ${rule.min}` };
  if (rule.max !== undefined && size > rule.max) return { error: `maximum is ${rule.max}` };
  return { value };
}

module.exports = (schema, source = 'body') => (req, res, next) => {
  const input = req[source] || {};
  const values = {};
  const errors = {};
  for (const [field, rule] of Object.entries(schema)) {
    const { value, error } = checkField(input[field], rule);
    if (error) errors[field] = `${field} ${error}`;
    else if (value !== undefined) values[field] = value;
  }
  if (Object.keys(errors).length) {
    return next(Object.assign(new Error('Validation failed'), { status: 400, errors }));
  }
  if (source === 'body') req.body = values; // only known, converted fields
  next();
};
