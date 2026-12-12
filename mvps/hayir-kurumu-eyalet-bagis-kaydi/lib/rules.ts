import type { Rule } from "./rule-types";

/**
 * State rule table. Every value comes from the linked official page or statute (opened on RULES_VERIFIED_ON).
 * Exemptions almost always carry extra conditions (volunteer-only fundraising, no paid solicitor) — they are spelled out in `threshold.text`.
 * Not covered (could not be verified on an official page): New Jersey, Michigan, Tennessee and the remaining states.
 */
export const RULES_VERIFIED_ON = "2026-12-11";

const usd = (n: number) => n * 100;

export const RULES: Rule[] = [
  {
    code: "CT",
    agency: "Connecticut Department of Consumer Protection",
    sourceUrl: "https://portal.ct.gov/dcp/charities/frequently-asked-questions-from-charitable-organizations-and-paid-solicitors",
    threshold: { cents: usd(50_000), registerAt: "atOrOver", text: "Exempt if it normally receives less than $50,000 a year and pays no one primarily to solicit (claim the exemption once)" },
    fee: { renewalUsd: 50, text: "$50 (initial and renewal)" },
    lateFee: { perMonthUsd: 25, text: "$25 for each month or part of a month late" },
    renewal: { kind: "after-fye", month: 11, day: "end" },
    renewalText: "Renew yearly, no later than 11 months after your fiscal year ends.",
    exemptionFiling: {
      repeat: "once",
      text: "Claim the exemption once with the Department of Consumer Protection (no yearly renewal while you stay under the limit)",
      sourceUrl: "https://cga.ct.gov/2025/pub/chap_419d.htm",
    },
    documents: [
      "Renewal application with a financial report for the last fiscal year, certified by an officer",
      "Gross revenue $500,000–$1,000,000: CPA review or audit report",
      "Gross revenue over $1,000,000: CPA audit report",
    ],
    sources: [{ label: "Statute (ch. 419d)", url: "https://cga.ct.gov/2025/pub/chap_419d.htm" }],
  },
  {
    code: "CA",
    agency: "California Attorney General — Registry of Charities and Fundraisers",
    sourceUrl: "https://oag.ca.gov/charities/renewals",
    threshold: null,
    fee: { renewalUsd: 25, text: "Renewal $25 if total revenue is under $50,000 (rises with revenue, up to $1,200); initial registration $50" },
    lateFee: { perMonthUsd: 25, text: "$25 per month or partial month after the due date" },
    renewal: { kind: "after-fye", month: 5, day: 15 },
    renewalText: "Annual report due 4 months and 15 days after your fiscal year ends.",
    documents: ["Form RRF-1 with the renewal fee", "IRS Form 990 / 990-EZ / 990-PF, or Form CT-TR-1", "Audit if total revenue is $2 million or more"],
    sources: [
      { label: "Late fees", url: "https://www.oag.ca.gov/charities/delinquency" },
      { label: "Initial registration", url: "https://oag.ca.gov/charities/initial-reg" },
    ],
  },
  {
    code: "NY",
    agency: "New York Attorney General — Charities Bureau",
    sourceUrl: "https://www.nysenate.gov/legislation/laws/EXC/172-B",
    threshold: {
      cents: usd(25_000),
      registerAt: "atOrOver",
      text: "Exempt from the fee if gross contributions are under $25,000 in the fiscal year and no professional fund raiser is used (still file CHAR500 claiming the exemption)",
    },
    fee: { renewalUsd: 25, text: "$25 a year (none if exempt); extra net-worth fee for organizations also registered under EPTL" },
    lateFee: { perMonthUsd: null, text: "No fixed late fee; the Attorney General may cancel the registration or seek civil penalties" },
    renewal: { kind: "after-fye", month: 5, day: 15 },
    renewalText: "Annual filing due on the 15th day of the 5th month after your fiscal year ends.",
    exemptionFiling: {
      repeat: "yearly",
      text: "File the CHAR500 every year, claiming the exemption from the fee and financial reports",
      sourceUrl: "https://pl.ag.ny.gov/sites/default/files/regulatory-documents/CHAR500_instructions_2020.pdf",
    },
    documents: ["CHAR500 annual filing", "IRS Form 990 or 990-EZ (990-N not accepted)", "Revenue $250,000–$1,000,000: CPA review report", "Revenue over $1,000,000: CPA audit report"],
    sources: [
      { label: "Exemption (§172-a)", url: "https://www.nysenate.gov/legislation/laws/EXC/172-A" },
      { label: "CHAR500 instructions", url: "https://pl.ag.ny.gov/sites/default/files/regulatory-documents/CHAR500_instructions_2020.pdf" },
    ],
  },
  {
    code: "PA",
    agency: "Pennsylvania Department of State — Bureau of Corporations and Charitable Organizations",
    sourceUrl: "https://pa.gov/content/dam/copapwp-pagov/en/dos/programs/charities/BCO-10-instructions-REV-2024.pdf",
    threshold: {
      cents: usd(25_000),
      registerAt: "over",
      text: "Register within 30 days of receiving more than $25,000 in gross contributions (or before any paid person solicits)",
    },
    fee: { renewalUsd: 15, text: "$15 if contributions are $25,000 or less; $100 / $150 / $250 for larger organizations" },
    lateFee: { perMonthUsd: 25, text: "$25 for each calendar month or part of a month late; cannot be waived" },
    renewal: { kind: "after-fye", month: 11, day: 15 },
    renewalText: "Renewal due by the 15th day of the 11th month after your fiscal year ends.",
    documents: [
      "Form BCO-10",
      "IRS 990 / 990-EZ / 990-PF / 990-N (990-N, 990-EZ, 990-PF and non-filers add Form BCO-23)",
      "Financial statements: internally prepared under $100,000; compiled or better $100,000–$250,000; reviewed or audited $250,000–$750,000; audited from $750,000",
    ],
    sources: [],
  },
  {
    code: "IL",
    agency: "Illinois Attorney General — Charitable Trust Bureau",
    sourceUrl: "https://illinoisattorneygeneral.gov/Page-Attachments/FormAG990ILFilingInstuctions.pdf",
    threshold: null,
    fee: { renewalUsd: 15, text: "$15 registration; $15 annual report fee only if contributions exceed $15,000 or assets exceed $25,000" },
    lateFee: { perMonthUsd: null, text: "$100 late report fee per late annual report" },
    renewal: { kind: "after-fye", month: 6, day: "end" },
    renewalText: "Annual report (AG990-IL) due within 6 months after your fiscal year ends. Registration is required for every soliciting charity; at $15,000 or less in contributions per calendar year only the annual report is waived.",
    documents: [
      "Form AG990-IL",
      "IRS 990 / 990-EZ / 990-PF (without Schedule B), if the IRS requires one",
      "Contributions $300,001–$500,000 (staff/volunteer fundraising): reviewed financial statements",
      "Contributions over $500,000: audited financial statements",
    ],
    sources: [
      { label: "Charitable organization laws", url: "https://illinoisattorneygeneral.gov/Page-Attachments/ILCharitableOrganizLaws.pdf" },
      { label: "Registration instructions", url: "https://illinoisattorneygeneral.gov/Page-Attachments/charitable_instructions.pdf" },
    ],
  },
  {
    code: "MA",
    agency: "Massachusetts Attorney General — Non-Profit Organizations/Public Charities Division",
    sourceUrl: "https://www.mass.gov/doc/attorney-general-introduction-to-charitable-compliance/download",
    threshold: null,
    fee: { renewalUsd: 35, text: "Annual Form PC fee $35 if gross support and revenue is under $100,000 (rises to $2,000); initial registration $100 per the AG guide" },
    lateFee: { perMonthUsd: null, text: "Civil penalty up to $50 per day, starting 30 days after a notice; at most $10,000 per report" },
    renewal: { kind: "unknown" },
    renewalText: "Annual Form PC. The due date could not be verified on an official page — the date shown assumes 12 months after your last filing.",
    documents: [
      "Annual Form PC (online Charity Portal)",
      "IRS 990 / 990-EZ / 990-PF if gross support and revenue is over $25,000 (990-N not accepted)",
      "$500,001–$1,000,000: CPA review report",
      "$1,000,001 or more: audited financial statements",
    ],
    sources: [
      { label: "Penalty (c.12 §8F)", url: "https://malegislature.gov/Laws/GeneralLaws/PartI/TitleII/Chapter12/Section8F" },
      { label: "Registration (c.68 §19)", url: "https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXI/Chapter68/Section19" },
    ],
  },
  {
    code: "FL",
    agency: "Florida Department of Agriculture and Consumer Services",
    sourceUrl: "https://www.fdacs.gov/business-services/solicitation-of-contributions",
    threshold: {
      cents: usd(50_000),
      registerAt: "atOrOver",
      text: "Exempt under $50,000 in contributions per fiscal year if fundraising is done only by unpaid volunteers, members or officers and no professional fundraiser is used; register within 30 days of reaching $50,000",
    },
    fee: { renewalUsd: 10, text: "$10 if last year's contributions were under $5,000; $75–$400 for larger organizations" },
    lateFee: { perMonthUsd: 25, text: "$25 for each month or part of a month late" },
    renewal: { kind: "anniversary" },
    renewalText: "Renew yearly, by the anniversary of the date your initial registration was approved.",
    documents: [
      "Renewal statement",
      "Financial statement on the department's form, or IRS 990 with all schedules (or 990-EZ with Schedule O)",
      "Contributions $500,000–$1M: CPA reviewed or audited statements; $1M or more: CPA audited",
    ],
    sources: [
      { label: "Statute §496.405", url: "https://www.flsenate.gov/Laws/Statutes/2025/496.405" },
      { label: "Exemptions §496.406", url: "https://www.flsenate.gov/Laws/Statutes/2025/496.406" },
    ],
  },
  {
    code: "NC",
    agency: "North Carolina Secretary of State — Charitable Solicitation Licensing",
    sourceUrl: "https://ncleg.gov/EnactedLegislation/Statutes/PDF/ByChapter/Chapter_131F.pdf",
    threshold: {
      cents: usd(50_000),
      registerAt: "atOrOver",
      text: "Exempt under $50,000 in contributions per calendar year if no officer, trustee, fund-raiser or solicitor is paid",
    },
    fee: { renewalUsd: 50, text: "$50 under $100,000 in contributions ($0 under $5,000); $100 or $200 above" },
    lateFee: { perMonthUsd: null, text: "Up to $25 per month, starting on the 16th day after the filing extension expires" },
    renewal: { kind: "after-fye", month: 5, day: 15 },
    renewalText: "Annual renewal due on the 15th day of the 5th month after your fiscal year ends (or the IRS extension date, if later).",
    documents: [
      "CSL 101 license application",
      "IRS 990-EZ or 990 with Schedule A (990-N not accepted), an audited financial statement, or the NC Annual Financial Report form",
      "NC Fundraising Disclosure Form for each fundraiser contract",
    ],
    sources: [{ label: "Application form", url: "https://www.sosnc.gov/webfiles/documents/forms/charities/charities_sponsors/initial_renewal_license_application_2023.pdf" }],
  },
  {
    code: "VA",
    agency: "Virginia Department of Agriculture and Consumer Services — Charitable and Regulatory Programs",
    sourceUrl: "https://www.vdacs.virginia.gov/food-charitable-solicitation.shtml",
    threshold: {
      cents: usd(5_000),
      registerAt: "over",
      text: "Exempt only up to $5,000 from the public (in each of the last 3 calendar years) with all work done by unpaid people — the exemption itself must be applied for ($10)",
    },
    fee: { renewalUsd: 30, text: "$30 if contributions are $25,000 or less (up to $325); initial fee $100" },
    lateFee: { perMonthUsd: null, text: "No monthly late fee — a lapsed registration must be filed again as an initial registration ($100)" },
    renewal: { kind: "after-fye", month: 5, day: 15 },
    renewalText: "Annual registration due on the 15th day of the 5th month after your fiscal year ends.",
    exemptionFiling: {
      repeat: "once",
      text: "Apply for the exemption once ($10); the exemption letter stays in effect while you keep soliciting as described in the claim",
      sourceUrl: "https://law.lis.virginia.gov/vacode/title57/chapter5/section57-60/",
    },
    documents: ["Form 102 registration statement", "IRS Form 990, a CPA-opined financial statement, or a certified financial statement (990-N filers: treasurer-verified balance sheet and income statement)"],
    sources: [
      { label: "Code §57-49", url: "https://law.lis.virginia.gov/vacode/title57/chapter5/section57-49/" },
      { label: "Code §57-60", url: "https://law.lis.virginia.gov/vacode/title57/chapter5/section57-60/" },
    ],
  },
  {
    code: "MD",
    agency: "Maryland Secretary of State — Charitable Organizations Division",
    sourceUrl: "https://sos.maryland.gov/Charity/Pages/Registering-Charity.aspx",
    threshold: {
      cents: usd(25_000),
      registerAt: "atOrOver",
      text: "Under $25,000 in contributions and no professional solicitor: no fee, file only the Exempt Organization Fund-Raising Notice",
    },
    fee: { renewalUsd: 50, text: "$50 at $25,000–$50,000 in contributions (up to $300); $0 under $25,000" },
    lateFee: { perMonthUsd: null, text: "$25 per month or part of a month, charged once the update is 60 days late" },
    renewal: { kind: "after-fye", month: 6, day: "end" },
    renewalText: "Annual update due within 6 months after your fiscal year ends (current registrants are extended automatically to the 15th day of the 11th month).",
    exemptionFiling: {
      repeat: "yearly",
      text: "File the Fund-Raising Notice every year instead of the Annual Update of Registration",
      sourceUrl: "https://sos.maryland.gov/Charity/Pages/FAQ.aspx",
    },
    documents: ["Annual Update of Registration", "Signed IRS 990 / 990-EZ / 990-PF (Schedule B not required)", "Contributions $400,000–$1M: CPA review; $1M or more: CPA audit"],
    sources: [
      { label: "FAQ", url: "https://sos.maryland.gov/Charity/Pages/FAQ.aspx" },
      { label: "Instructions", url: "https://sos.maryland.gov/Charity/pages/instructions.aspx" },
    ],
  },
  {
    code: "WA",
    agency: "Washington Secretary of State — Charities Program",
    sourceUrl: "https://app.leg.wa.gov/wac/default.aspx?cite=434-120&full=true",
    threshold: {
      cents: usd(50_000),
      registerAt: "atOrOver",
      text: "Exempt under $50,000 in revenue per accounting year if all activities are done by volunteers and no officer or member is paid",
    },
    fee: { renewalUsd: 40, text: "$40 renewal; $60 initial registration" },
    lateFee: { perMonthUsd: null, text: "$50 late fee, plus another late fee for each year delinquent" },
    renewal: { kind: "after-fye", month: 11, day: "end" },
    renewalText: "Renewal due by the last business day of the 11th month after your accounting year ends (the date shown is the month's last day).",
    documents: ["Renewal form", "Solicitation report based on your most recent IRS filing", "IRS determination letter, if not filed before"],
    sources: [],
  },
  {
    code: "MN",
    agency: "Minnesota Attorney General — Charities Division",
    sourceUrl: "https://www.revisor.mn.gov/statutes/cite/309.53",
    threshold: {
      cents: usd(25_000),
      registerAt: "over",
      text: "Exempt up to $25,000 in contributions per accounting year if all work, including fundraising, is unpaid; lost if a professional fundraiser is used",
    },
    fee: { renewalUsd: 25, text: "$25 (initial and yearly)" },
    lateFee: { perMonthUsd: null, text: "$50 late fee" },
    renewal: { kind: "after-fye", month: 7, day: 15 },
    renewalText: "Annual report due on the 15th day of the 7th month after your fiscal year ends (July 15 for calendar-year books).",
    documents: ["Annual report with a financial statement for the last 12 months", "Copies of all IRS returns with schedules (without contributor schedules)", "Total revenue over $750,000: audited financial statement"],
    sources: [
      { label: "Exemption §309.515", url: "https://www.revisor.mn.gov/statutes/cite/309.515" },
      { label: "Registration §309.52", url: "https://www.revisor.mn.gov/statutes/cite/309.52" },
    ],
  },
];

export const RULES_BY_CODE: Record<string, Rule> = Object.fromEntries(RULES.map((r) => [r.code, r]));
