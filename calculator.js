const form = document.querySelector("#taxForm");
const filingStatus = document.querySelector("#filingStatus");
const spouseField = document.querySelector(".spouse-field");
const activeCapInput = document.querySelector("#activeCap");
const moneyInputs = Array.from(document.querySelectorAll(".money-input"));
const defaultCaps = {
  single: 67610,
  married: 135220
};

const outputs = {
  titleRate: document.querySelector("#titleRate"),
  summaryTitle: document.querySelector("#summaryTitle"),
  rothTax: document.querySelector("#rothTax"),
  rothSheltered: document.querySelector("#rothSheltered"),
  rothTaxable: document.querySelector("#rothTaxable"),
  totalTax: document.querySelector("#totalTax"),
  retirementTotal: document.querySelector("#retirementTotal"),
  subtractionUsed: document.querySelector("#subtractionUsed"),
  capBeforeRoth: document.querySelector("#capBeforeRoth"),
  ordinaryTaxable: document.querySelector("#ordinaryTaxable"),
  eligibilityNote: document.querySelector("#eligibilityNote")
};

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(Math.round(value || 0));
}

function numberValue(formData, key) {
  const value = Number(String(formData.get(key)).replace(/,/g, ""));
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function formatPlainNumber(value) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0
  }).format(Math.round(value || 0));
}

function cleanMoneyInput(input) {
  const raw = input.value.replace(/[^\d]/g, "");
  input.value = raw === "" ? "" : formatPlainNumber(Number(raw));
}

function syncCapForFilingStatus() {
  const nextCap = defaultCaps[filingStatus.value] || defaultCaps.single;
  activeCapInput.value = formatPlainNumber(nextCap);
}

function getInputs() {
  const formData = new FormData(form);
  return {
    filingStatus: formData.get("filingStatus"),
    age: numberValue(formData, "age"),
    spouseAge: numberValue(formData, "spouseAge"),
    socialSecurity: numberValue(formData, "socialSecurity"),
    rmd: numberValue(formData, "rmd"),
    pension: numberValue(formData, "pension"),
    rothConversion: numberValue(formData, "rothConversion"),
    earnedIncome: numberValue(formData, "earnedIncome"),
    otherIncome: numberValue(formData, "otherIncome"),
    activeCap: numberValue(formData, "activeCap"),
    taxRate: numberValue(formData, "taxRate") / 100
  };
}

function calculate(inputs) {
  const oldestAge = inputs.filingStatus === "married"
    ? Math.max(inputs.age, inputs.spouseAge)
    : inputs.age;
  const isSeniorModel = oldestAge >= 65;
  const cap = isSeniorModel ? inputs.activeCap : 0;

  const nonRothRetirement = inputs.rmd + inputs.pension;
  const retirementTotal = nonRothRetirement + inputs.rothConversion;
  const subtractionUsed = Math.min(retirementTotal, cap);
  const capBeforeRoth = Math.max(0, cap - nonRothRetirement);
  const rothSheltered = Math.min(inputs.rothConversion, capBeforeRoth);
  const rothTaxable = Math.max(0, inputs.rothConversion - rothSheltered);
  const taxableRetirement = Math.max(0, retirementTotal - subtractionUsed);
  const ordinaryTaxable = inputs.earnedIncome + inputs.otherIncome;
  const michiganTaxableBeforeCredits = taxableRetirement + ordinaryTaxable;
  const totalTax = michiganTaxableBeforeCredits * inputs.taxRate;
  const rothTax = rothTaxable * inputs.taxRate;

  return {
    oldestAge,
    isSeniorModel,
    cap,
    retirementTotal,
    subtractionUsed,
    capBeforeRoth,
    rothSheltered,
    rothTaxable,
    ordinaryTaxable,
    taxableRetirement,
    michiganTaxableBeforeCredits,
    totalTax,
    rothTax
  };
}

function render() {
  const inputs = getInputs();
  const result = calculate(inputs);

  spouseField.hidden = inputs.filingStatus !== "married";
  outputs.titleRate.textContent = `${(inputs.taxRate * 100).toFixed(2)}% MI rate`;
  outputs.summaryTitle.textContent = `${money(result.rothTaxable)} of the Roth conversion may be Michigan-taxable`;
  outputs.rothTax.textContent = money(result.rothTax);
  outputs.rothSheltered.textContent = money(result.rothSheltered);
  outputs.rothTaxable.textContent = money(result.rothTaxable);
  outputs.totalTax.textContent = money(result.totalTax);
  outputs.retirementTotal.textContent = money(result.retirementTotal);
  outputs.subtractionUsed.textContent = money(result.subtractionUsed);
  outputs.capBeforeRoth.textContent = money(result.capBeforeRoth);
  outputs.ordinaryTaxable.textContent = money(result.ordinaryTaxable);

  if (!result.isSeniorModel) {
    outputs.eligibilityNote.textContent = "This prototype is built for Michigan senior scenarios. Because the oldest age entered is under 65, the retirement subtraction cap is not applied.";
  } else if (inputs.socialSecurity > 0) {
    outputs.eligibilityNote.textContent = "Social Security is shown as background income only and is not included in this Michigan tax estimate.";
  } else {
    outputs.eligibilityNote.textContent = "";
  }
}

moneyInputs.forEach((input) => {
  cleanMoneyInput(input);
  input.addEventListener("input", () => {
    cleanMoneyInput(input);
    render();
  });
});

filingStatus.addEventListener("change", () => {
  syncCapForFilingStatus();
  render();
});

form.addEventListener("input", (event) => {
  if (!event.target.classList.contains("money-input")) {
    render();
  }
});
form.addEventListener("change", render);
render();
