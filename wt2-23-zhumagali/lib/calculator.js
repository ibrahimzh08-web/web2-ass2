const MS_PER_DAY = 24 * 60 * 60 * 1000;

function parseIsoDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function round2(num) {
  return Math.round(num * 100) / 100;
}

function calculateCampaignProgress(input) {
  const { goalAmount, collectedAmount, startDate, endDate, todayDate } = input;

  const startMs = parseIsoDate(startDate);
  const endMs = parseIsoDate(endDate);
  const todayMs = parseIsoDate(todayDate);

  const totalDays = Math.max(1, Math.round((endMs - startMs) / MS_PER_DAY));
  const rawDaysLeft = Math.round((endMs - todayMs) / MS_PER_DAY);
  const daysLeft = Math.max(0, rawDaysLeft);
  const daysElapsed = Math.min(totalDays, Math.max(0, Math.round((todayMs - startMs) / MS_PER_DAY)));

  const rawProgress = (collectedAmount / goalAmount) * 100;
  const remaining = Math.max(0, goalAmount - collectedAmount);

  let requiredDailyAmount = 0;
  if (remaining > 0 && daysLeft > 0) {
    requiredDailyAmount = remaining / daysLeft;
  }

  let status;
  if (collectedAmount >= goalAmount) {
    status = 'completed';
  } else if (todayMs > endMs) {
    status = 'ended';
  } else {
    const expectedProgress = (daysElapsed / totalDays) * 100;
    status = rawProgress >= expectedProgress ? 'on track' : 'behind';
  }

  return {
    progressPercent: round2(rawProgress),
    daysLeft,
    totalDays,
    remainingAmount: round2(remaining),
    requiredDailyAmount: round2(requiredDailyAmount),
    status
  };
}

module.exports = { calculateCampaignProgress, parseIsoDate };
