const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateString(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  );
}

function parsePositiveNumber(raw, { min, max, label, allowZero = false }) {
  if (raw === undefined || raw === null || String(raw).trim() === '') {
    return { error: `${label} is required` };
  }
  const num = Number(String(raw).trim());
  if (!Number.isFinite(num)) {
    return { error: `${label} must be a valid number` };
  }
  if (allowZero ? num < min : num <= min) {
    return {
      error: allowZero
        ? `${label} must be at least ${min}`
        : `${label} must be greater than ${min}`
    };
  }
  if (num > max) {
    return { error: `${label} must be at most ${max}` };
  }
  return { value: num };
}

function validateInput(raw) {
  const errors = {};
  const values = {};

  const goalRes = parsePositiveNumber(raw.goalAmount, {
    min: 0,
    max: 1_000_000_000,
    label: 'Goal amount',
    allowZero: false
  });
  if (goalRes.error) errors.goalAmount = goalRes.error;
  else values.goalAmount = goalRes.value;

  const collectedRes = parsePositiveNumber(raw.collectedAmount, {
    min: 0,
    max: 1_000_000_000,
    label: 'Collected amount',
    allowZero: true
  });
  if (collectedRes.error) errors.collectedAmount = collectedRes.error;
  else values.collectedAmount = collectedRes.value;

  for (const [field, label] of [
    ['startDate', 'Start date'],
    ['endDate', 'End date'],
    ['todayDate', "Today's date"]
  ]) {
    const val = typeof raw[field] === 'string' ? raw[field].trim() : '';
    if (!val) {
      errors[field] = `${label} is required`;
    } else if (!isValidDateString(val)) {
      errors[field] = `${label} must be a valid date (YYYY-MM-DD)`;
    } else {
      values[field] = val;
    }
  }

  if (values.startDate && values.endDate && values.endDate <= values.startDate) {
    errors.endDate = 'End date must be after start date';
  }

  return {
    ok: Object.keys(errors).length === 0,
    values,
    errors
  };
}

module.exports = { validateInput };
