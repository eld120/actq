// Financial calculators. Monthly compounding, end-of-month contributions.

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 });
const money2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const yearsText = (n) => `${n} year${n === 1 ? "" : "s"}`;

// Future value of a starting balance plus monthly contributions.
function futureValue(start, monthly, annualRatePct, months) {
  const r = annualRatePct / 100 / 12;
  if (r === 0) return start + monthly * months;
  const growth = (1 + r) ** months;
  return start * growth + monthly * ((growth - 1) / r);
}

export const calculators = {
  loan({ amount, rate, years }) {
    const n = years * 12;
    const r = rate / 100 / 12;
    const payment = r === 0 ? amount / n : (amount * r) / (1 - (1 + r) ** -n);
    const total = payment * n;
    return [
      ["Monthly payment (principal and interest)", money2.format(payment)],
      ["Total interest", money.format(total - amount)],
      ["Total paid", money.format(total)],
    ];
  },

  growth({ start, monthly, rate, years }) {
    const months = years * 12;
    const value = futureValue(start, monthly, rate, months);
    const contributed = start + monthly * months;
    return [
      [`Balance after ${yearsText(years)}`, money.format(value)],
      ["You contribute", money.format(contributed)],
      ["Growth", money.format(value - contributed)],
    ];
  },

  goal({ target, start, rate, years }) {
    const months = years * 12;
    const remaining = target - futureValue(start, 0, rate, months);
    if (remaining <= 0) return [["Monthly savings needed", "$0, you’re already on track"]];
    // What $1 a month grows to; divide the shortfall by it to get the monthly amount.
    const monthly = remaining / futureValue(0, 1, rate, months);
    const contributed = start + monthly * months;
    return [
      ["Monthly savings needed", money2.format(monthly)],
      ["You put in", money.format(contributed)],
      ["Growth", money.format(target - contributed)],
    ];
  },

  retire({ age, retireAt, start, monthly, rate }) {
    const years = retireAt - age;
    if (years <= 0) return [["Check your ages", "Retirement age must be after your current age"]];
    const value = futureValue(start, monthly, rate, years * 12);
    return [
      [`Estimated savings at ${retireAt}`, money.format(value)],
      ["Years to retirement", String(years)],
      ["Yearly income at a 4% withdrawal rate", money.format(value * 0.04)],
      ["Note", "In future dollars, before inflation"],
    ];
  },
};

function render(form) {
  const output = form.querySelector("output");
  const inputs = [...form.querySelectorAll("input")];
  for (const input of inputs) input.setAttribute("aria-invalid", String(!input.validity.valid));
  const invalid = inputs.find((input) => !input.validity.valid);
  if (invalid) {
    // Name the field and the browser's reason, e.g. "Term (years): Value must be less than or equal to 50."
    const message = `${invalid.labels[0].textContent}: ${invalid.validationMessage}`;
    output.replaceChildren(Object.assign(document.createElement("p"), { textContent: message }));
    return;
  }
  const values = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, Number(v)]));
  const rows = calculators[form.dataset.calc](values);
  const dl = document.createElement("dl");
  for (const [label, value] of rows) {
    dl.append(
      Object.assign(document.createElement("dt"), { textContent: label }),
      Object.assign(document.createElement("dd"), { textContent: value }),
    );
  }
  output.replaceChildren(dl);
}

// Wire up the forms (skipped when the math is imported by the tests in Node).
for (const form of globalThis.document?.querySelectorAll("form[data-calc]") ?? []) {
  form.addEventListener("input", () => render(form));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    render(form);
    form.querySelector("output").scrollIntoView({ block: "nearest", behavior: "smooth" });
  });
  render(form);
}
