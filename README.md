# 2026 Michigan Senior Tax Calculator

A browser-based calculator that estimates Michigan state income tax on traditional IRA, 401(k), and 403(b) to Roth IRA conversions under 2026 rules.

## 2026 Michigan Rules Modeled

- **Social Security Exclusion:** 100% exempt from Michigan tax and ignored when calculating the retirement subtraction limit.
- **Retirement Subtraction Cap:** Up to **$135,220** (Married Filing Jointly) or **$67,610** (Single) for qualifying retirement distributions, including RMDs, pensions, and eligible Roth conversions.
- **Per-Spouse Age 59½ Rule for Roth Conversions:** On a joint return, each taxpayer's Roth conversion is tested against their own age at conversion. A conversion only qualifies for the retirement subtraction if that specific owner is at least **59½**, while regular RMDs and pensions use the older spouse's age.
- **Personal Exemptions:** **$11,800** ($5,900 × 2 for Married Filing Jointly) or **$5,900** (Single), applied against non-retirement income and any unsheltered or overflow retirement income.
- **Tax Rate:** **4.25%** flat Michigan income tax rate.

## Usage

Open the live calculator on GitHub Pages (`https://github.io`) or open `index.html` locally in any web browser. Selecting **Single** displays one taxpayer entry; selecting **Married filing jointly** displays separate age and conversion fields for Taxpayer 1 and Taxpayer 2.

## Project Files

- `index.html`: Form layout and result cards
- `styles.css`: Responsive styling
- `calculator.js`: 2026 Michigan tax and per-spouse age-59½ calculation logic

## Disclaimer

Educational estimate only, not tax advice. Confirm final figures against official Michigan Treasury forms (Form 4884 and MI-1040).
