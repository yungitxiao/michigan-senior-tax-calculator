# 2026 Michigan Senior Tax Calculator

This is a local prototype for estimating how Michigan retirement-income subtraction rules and personal exemptions may affect state tax on a traditional IRA / 401(k) / 403(b) to Roth IRA conversion.

## 2026 Michigan Tax Rules Modeled

- **Social Security Exclusion:** 100% exempt from Michigan income tax and does not reduce the retirement subtraction cap.
- **Retirement & Pension Subtraction Cap (Age 59½+):** Up to **\$135,220** (Married Filing Jointly) or **\$67,610** (Single) for qualifying retirement distributions, including RMDs, pensions, and Roth conversions (Public Act 4 of 2023 full phase-in).
- **Personal Exemptions:** **\$11,800** (\$5,900 × 2 for Married Filing Jointly) or **\$5,900** (Single), applied against non-retirement income (such as bank interest, dividends, capital gains, and earned income) as well as any retirement income exceeding the subtraction cap.
- **Michigan Flat Tax Rate:** **4.25%** on remaining taxable income.

## Open The Calculator

While the local preview server is running, open:

```text
http://localhost:8765/index.html
```

You can also open this file directly in a browser:

```text
/Users/yunx8/Desktop/Codex/2026-Michigan-Senior-Tax/index.html
```

No install is required.

## Files

- `index.html`: calculator page
- `styles.css`: layout and visual design
- `calculator.js`: calculation logic (including 2026 retirement caps and personal exemptions)
- `Research_Notes.md`: source notes and assumptions
- `Codex_Permissions_Notes.md`: project permission notes

## Current Status

This is an educational working model, not tax advice. The 2026 Michigan retirement subtraction caps and personal exemptions should be confirmed against official Michigan Treasury forms (Form 4884 and MI-1040) before public release.
