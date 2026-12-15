// Checks the calculators against standard published figures (monthly compounding).
import { test } from "node:test";
import assert from "node:assert/strict";
import { calculators } from "../src/static/js/calculators.js";

const result = (rows, label) => rows.find(([l]) => l.startsWith(label))?.[1];

test("loan: $250,000 at 6.5% for 30 years is $1,580.17 a month", () => {
  const rows = calculators.loan({ amount: 250000, rate: 6.5, years: 30 });
  assert.equal(result(rows, "Monthly payment"), "$1,580.17");
  assert.equal(result(rows, "Total paid"), "$568,861");
});

test("loan: $200,000 at 7% for 15 years is $1,797.66 a month", () => {
  assert.equal(result(calculators.loan({ amount: 200000, rate: 7, years: 15 }), "Monthly payment"), "$1,797.66");
});

test("loan: 0% interest splits the amount evenly", () => {
  assert.equal(result(calculators.loan({ amount: 12000, rate: 0, years: 5 }), "Monthly payment"), "$200.00");
});

test("growth: says '1 year', not '1 years'", () => {
  assert.ok(calculators.growth({ start: 100, monthly: 0, rate: 0, years: 1 }).some(([label]) => label === "Balance after 1 year"));
});

test("growth: $10,000 at 5% for 10 years with no deposits grows to $16,470", () => {
  assert.equal(result(calculators.growth({ start: 10000, monthly: 0, rate: 5, years: 10 }), "Balance"), "$16,470");
});

test("growth: $100 a month at 6% for 30 years grows to $100,452", () => {
  const rows = calculators.growth({ start: 0, monthly: 100, rate: 6, years: 30 });
  assert.equal(result(rows, "Balance"), "$100,452");
  assert.equal(result(rows, "You contribute"), "$36,000");
});

test("goal: $100,452 in 30 years at 6% takes $100 a month", () => {
  const rows = calculators.goal({ target: 100451.5, start: 0, rate: 6, years: 30 });
  assert.equal(result(rows, "Monthly savings needed"), "$100.00");
  assert.equal(result(rows, "You put in"), "$36,000");
  assert.equal(result(rows, "Growth"), "$64,452");
});

test("goal: already on track when savings alone reach the goal", () => {
  assert.match(result(calculators.goal({ target: 1000, start: 1000, rate: 3, years: 5 }), "Monthly savings needed"), /already on track/);
});

test("retire: matches the growth calculator and applies the 4% rule", () => {
  const rows = calculators.retire({ age: 37, retireAt: 67, start: 0, monthly: 100, rate: 6 });
  assert.equal(result(rows, "Estimated savings"), "$100,452");
  assert.equal(result(rows, "Yearly income"), "$4,018");
});

test("retire: retirement age must be after current age", () => {
  assert.match(result(calculators.retire({ age: 70, retireAt: 65, start: 0, monthly: 0, rate: 5 }), "Check"), /after your current age/);
});
