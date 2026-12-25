import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateEffort,
  formatIndianGrouping,
  formatIndianNumber,
  sanitizeNumericString,
  validateInputs,
} from '../src/utils/effortCalculator.ts';

test('brief test case: salary 30000, 8 hours, 26 days, price 5000', () => {
  const { errors, parsed, isEmpty } = validateInputs({
    salary: '30,000',
    hoursPerDay: '8',
    workingDays: '26',
    price: '5,000',
  });

  assert.equal(isEmpty, false);
  assert.deepEqual(errors, {});
  assert.ok(parsed);

  const result = calculateEffort(parsed);
  assert.equal(result.heroText, '34 h 40 min');
  assert.equal(
    result.sentenceText,
    'This purchase costs you 34 hours 40 minutes of work.'
  );
  assert.equal(result.supportingDaysText, 'about 4.3 work days');
  assert.equal(result.supportingHourlyText, 'you earn ₹144 per hour');
  assert.equal(result.isOverOneMonth, false);
  assert.equal(result.supportingMonthsText, undefined);
});

test('never outputs "60 min" when minutes round up', () => {
  // Choose price so effortHours is just below 2 hours (e.g. 1.999 h = 119.94 min -> rounds to 120 min -> 2 h)
  const result = calculateEffort({
    salary: 20800, // 100/hr at 26*8
    hoursPerDay: 8,
    workingDays: 26,
    price: 199.9,
  });

  assert.equal(result.displayHours, 2);
  assert.equal(result.displayMinutes, 0);
  assert.equal(result.heroText, '2 h');
  assert.equal(result.sentenceText, 'This purchase costs you 2 hours of work.');
});

test('zero, empty, and invalid inputs never return parsed values or NaN/Infinity', () => {
  const cases = [
    { salary: '', hoursPerDay: '8', workingDays: '26', price: '' },
    { salary: '0', hoursPerDay: '8', workingDays: '26', price: '5000' },
    { salary: '30000', hoursPerDay: '8', workingDays: '26', price: '0' },
    { salary: '30000', hoursPerDay: '0', workingDays: '26', price: '5000' },
    { salary: '30000', hoursPerDay: '25', workingDays: '26', price: '5000' },
    { salary: '30000', hoursPerDay: '8', workingDays: '0', price: '5000' },
    { salary: '30000', hoursPerDay: '8', workingDays: '32', price: '5000' },
    { salary: '30000', hoursPerDay: '8', workingDays: '26.5', price: '5000' },
    { salary: '30000', hoursPerDay: '.', workingDays: '26', price: '5000' },
  ];

  for (const input of cases) {
    const { parsed } = validateInputs(input, {
      salary: true,
      hoursPerDay: true,
      workingDays: true,
      price: true,
    });
    assert.equal(parsed, null, `Expected null for input ${JSON.stringify(input)}`);
  }
});

test('Indian digit grouping formats correctly', () => {
  assert.equal(formatIndianGrouping(''), '');
  assert.equal(formatIndianGrouping('500'), '500');
  assert.equal(formatIndianGrouping('5000'), '5,000');
  assert.equal(formatIndianGrouping('125000'), '1,25,000');
  assert.equal(formatIndianGrouping('10000000'), '1,00,00,000');
  assert.equal(formatIndianGrouping('00125000'), '1,25,000');
  assert.equal(formatIndianNumber(144.23), '144');
  assert.equal(formatIndianNumber(1250.6), '1,251');
});

test('sanitizeNumericString handles decimals safely', () => {
  assert.equal(sanitizeNumericString('7.5.2abc', true), '7.52');
  assert.equal(sanitizeNumericString('26.5abc', false), '265');
});

test('effort above monthly working days includes months', () => {
  const result = calculateEffort({
    salary: 30000,
    hoursPerDay: 8,
    workingDays: 26,
    price: 45000,
  });

  assert.equal(result.isOverOneMonth, true);
  assert.equal(result.supportingMonthsText, 'about 1.5 months');
});

test('decimal hours per day works accurately', () => {
  const { parsed, errors } = validateInputs({
    salary: '75,000',
    hoursPerDay: '7.5',
    workingDays: '20',
    price: '1,000',
  });

  assert.deepEqual(errors, {});
  assert.ok(parsed);

  const result = calculateEffort(parsed);
  assert.equal(Math.round(result.hourlyEarning), 500);
  assert.equal(result.heroText, '2 h');
});

test('singular labels render correctly for 1 hour 1 minute', () => {
  const result = calculateEffort({
    salary: 20800, // 100/hr
    hoursPerDay: 8,
    workingDays: 26,
    price: 100 + 100 / 60,
  });

  assert.equal(result.heroText, '1 h 1 min');
  assert.equal(
    result.sentenceText,
    'This purchase costs you 1 hour 1 minute of work.'
  );
});
