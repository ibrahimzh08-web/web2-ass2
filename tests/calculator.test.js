const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateCampaignProgress } = require('../lib/calculator');

test('typical on-track campaign', () => {
  const res = calculateCampaignProgress({
    goalAmount: 100000,
    collectedAmount: 60000,
    startDate: '2026-09-01',
    endDate: '2026-09-11',
    todayDate: '2026-09-06'
  });
  assert.equal(res.progressPercent, 60);
  assert.equal(res.daysLeft, 5);
  assert.equal(res.requiredDailyAmount, 8000);
  assert.equal(res.status, 'on track');
});

test('typical behind campaign', () => {
  const res = calculateCampaignProgress({
    goalAmount: 200000,
    collectedAmount: 20000,
    startDate: '2026-09-01',
    endDate: '2026-09-21',
    todayDate: '2026-09-11'
  });
  assert.equal(res.progressPercent, 10);
  assert.equal(res.daysLeft, 10);
  assert.equal(res.requiredDailyAmount, 18000);
  assert.equal(res.status, 'behind');
});

test('completed campaign when collected equals goal (boundary)', () => {
  const res = calculateCampaignProgress({
    goalAmount: 50000,
    collectedAmount: 50000,
    startDate: '2026-09-01',
    endDate: '2026-09-10',
    todayDate: '2026-09-05'
  });
  assert.equal(res.progressPercent, 100);
  assert.equal(res.remainingAmount, 0);
  assert.equal(res.requiredDailyAmount, 0);
  assert.equal(res.status, 'completed');
});

test('completed campaign when collected exceeds goal', () => {
  const res = calculateCampaignProgress({
    goalAmount: 50000,
    collectedAmount: 75000,
    startDate: '2026-09-01',
    endDate: '2026-09-10',
    todayDate: '2026-09-12'
  });
  assert.equal(res.progressPercent, 150);
  assert.equal(res.status, 'completed');
});

test('ended campaign when past endDate and goal not met', () => {
  const res = calculateCampaignProgress({
    goalAmount: 100000,
    collectedAmount: 40000,
    startDate: '2026-09-01',
    endDate: '2026-09-10',
    todayDate: '2026-09-11'
  });
  assert.equal(res.daysLeft, 0);
  assert.equal(res.requiredDailyAmount, 0);
  assert.equal(res.status, 'ended');
});

test('boundary: exactly on expected pace is on track', () => {
  const res = calculateCampaignProgress({
    goalAmount: 10000,
    collectedAmount: 5000,
    startDate: '2026-09-01',
    endDate: '2026-09-11',
    todayDate: '2026-09-06'
  });
  assert.equal(res.progressPercent, 50);
  assert.equal(res.status, 'on track');
});

test('boundary: zero collected on start date is on track', () => {
  const res = calculateCampaignProgress({
    goalAmount: 10000,
    collectedAmount: 0,
    startDate: '2026-09-01',
    endDate: '2026-09-11',
    todayDate: '2026-09-01'
  });
  assert.equal(res.progressPercent, 0);
  assert.equal(res.daysLeft, 10);
  assert.equal(res.requiredDailyAmount, 1000);
  assert.equal(res.status, 'on track');
});
