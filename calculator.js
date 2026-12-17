const form = document.querySelector("#taxForm");
const filingStatus = document.querySelector("#filingStatus");
const spouseField = document.querySelector(".spouse-field");
const activeCapInput = document.querySelector("#activeCap");
const moneyInputs = Array.from(document.querySelectorAll(".money-input"));

const eligibleRoth = (age1 >= 59.5 ? roth1 : 0) + (isMarried && age2 >= 59.5 ? roth2 : 0);
const ineligibleRoth = (age1 < 59.5 ? roth1 : 0) + (isMarried && age2 < 59.5 ? roth2 : 0);
const totalRoth = roth1 + (isMarried ? roth2 : 0);
const capRemaining = Math.max(0, activeCap - (rmd + pension));
const rothSheltered = Math.min(eligibleRoth, capRemaining);
const rothExceedingOrIneligible = Math.max(0, totalRoth - rothSheltered);

const defaultCaps = {
  single: 67610,
  married: 135220
};

const personalExemptions = {
  single: 5900,
  married: 11800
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
  personalExemption: document.querySelector("#personalExemption"),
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
    spouseRothConversion: numberValue(formData, "spouseRothConversion")
    earnedIncome: numberValue(formData, "earnedIncome"),
    otherIncome: numberValue(formData, "otherIncome"),
    activeCap: numberValue(formData, "activeCap"),
    taxRate: numberValue(formData, "taxRate") / 100
  };
}

function evalRothSplit(inputs, cap) {
  const isJoint = inputs.filingStatus === "married";
  const r1 = inputs.rothConversion;
  const r2 = isJoint ? inputs.spouseRothConversion : 0;
  const qualRoth = (inputs.age >= 59.5 ? r1 : 0) + (isJoint && inputs.spouseAge >= 59.5 ? r2 : 0);
  const roomLeft = Math.max(0, cap - (inputs.rmd + inputs.pension));
  const sheltered = Math.min(qualRoth, roomLeft);
  return { totalRoth: r1 + r2, qualRoth, sheltered, unsheltered: Math.max(0, r1 + r2 - sheltered) };
}

function calculate(inputs) {
  const oldestAge = inputs.filingStatus === "married"
    ? Math.max(inputs.age, inputs.spouseAge)
    : inputs.age;

  // Michigan allows IRA/401(k)/Roth conversion subtraction starting at age 59 1/2
  const isSeniorModel = oldestAge >= 60;
  const cap = isSeniorModel ? inputs.activeCap : 0;
  const personalExemption = personalExemptions[inputs.filingStatus] || personalExemptions.single;

  const nonRothRetirement = inputs.rmd + inputs.pension;
  const retirementTotal = nonRothRetirement + inputs.rothConversion;
  const subtractionUsed = Math.min(inputs.rmd + inputs.pension + split.qualRoth, cap);
  const capBeforeRoth = Math.max(0, cap - nonRothRetirement);
  const split.sheltered = Math.min(inputs.rothConversion, capBeforeRoth);
  const split.unsheltered = Math.max(0, inputs.rothConversion - split.sheltered);

  const taxableRetirement = Math.max(0, retirementTotal - subtractionUsed);
  const ordinaryTaxable = inputs.earnedIncome + inputs.otherIncome;
  const michiganTaxableBeforeExemptions = taxableRetirement + ordinaryTaxable;
  const michiganTaxable = Math.max(0, (inputs.rmd + inputs.pension + split.totalRoth - subtractionUsed) + ordinaryTaxable - personalExemption);
  const totalTax = michiganTaxable * inputs.taxRate;

  // Incremental Michigan tax added specifically by the Roth conversion
  const taxableWithoutRoth = Math.max(
    0,
    Math.max(0, nonRothRetirement - cap) + ordinaryTaxable - personalExemption
  );
  const taxWithoutRoth = taxableWithoutRoth * inputs.taxRate;
  const rothTax = Math.max(0, totalTax - taxWithoutRoth);

  return {
    oldestAge,
    isSeniorModel,
    cap,
    personalExemption,
    retirementTotal,
    subtractionUsed,
    capBeforeRoth,
    split.sheltered,
    split.unsheltered,
    ordinaryTaxable,
    taxableRetirement,
    michiganTaxableBeforeExemptions,
    michiganTaxable,
    totalTax,
    rothTax
  };
}

function render() {
  const inputs = getInputs();
  const result = calculate(inputs);

  spouseField.hidden = inputs.filingStatus !== "married";
  outputs.titleRate.textContent = `${(inputs.taxRate * 100).toFixed(2)}% MI rate`;
  outputs.summaryTitle.textContent = `${money(result.rothTaxable)} of the Roth conversion exceeds the retirement cap`;
  outputs.rothTax.textContent = money(result.rothTax);
  outputs.rothSheltered.textContent = money(result.rothSheltered);
  outputs.rothTaxable.textContent = money(result.rothTaxable);
  outputs.totalTax.textContent = money(result.totalTax);
  outputs.retirementTotal.textContent = money(result.retirementTotal);
  outputs.subtractionUsed.textContent = money(result.subtractionUsed);
  outputs.capBeforeRoth.textContent = money(result.capBeforeRoth);
  outputs.ordinaryTaxable.textContent = money(result.ordinaryTaxable);

  if (outputs.personalExemption) {
    outputs.personalExemption.textContent = money(result.personalExemption);
  }

  if (!result.isSeniorModel) {
    outputs.eligibilityNote.textContent = "This prototype is built for Michigan retiree scenarios (age 59½+). Whenever an entering spouse has a Roth conversion under age 59.5, the retirement subtraction cap is not applied, though your personal exemption still applies.";
  } else if (inputs.socialSecurity > 0) {
    outputs.eligibilityNote.textContent = `Social Security is 100% exempt in Michigan and excluded from tax. Your ${money(result.personalExemption)} personal exemption is applied against non-retirement income and any retirement overflow.`;
  } else {
    outputs.eligibilityNote.textContent = `Your ${money(result.personalExemption)} personal exemption is applied against non-retirement income and any retirement overflow.`;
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
