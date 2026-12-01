/* Accounting Information & Operational Excellence – chapter content
   Source: EBS, Prof. Dr. Paul Pronobis (Fall 2024) – IFRS Topics 1–5 slide decks,
   case sets Topics 1–5 (incl. Topic 1 solutions), L'Oréal 2021 URD as reference company. */
window.AO = window.AO || {};

AO.topics = {
  "ifrs-eu":     { s: "t1", name: "IFRS in Europe & the standards" },
  "framework":   { s: "t1", name: "Conceptual Framework & hierarchy" },
  "fs-bs":       { s: "t1", name: "Balance sheet & current / non-current" },
  "fs-is":       { s: "t1", name: "Income statement, OCI, nature vs function" },
  "fs-cf":       { s: "t1", name: "Cash flow statement & changes in equity" },
  "conso-scope": { s: "t2", name: "Scope & methods of consolidation" },
  "conso-full":  { s: "t2", name: "Full consolidation mechanics" },
  "goodwill":    { s: "t2", name: "Purchase price allocation & goodwill" },
  "nci":         { s: "t2", name: "Non-controlling interest" },
  "equity-meth": { s: "t2", name: "Equity method (associates)" },
  "intangibles": { s: "t3", name: "Intangible assets & R&D (IAS 38)" },
  "ppe":         { s: "t3", name: "PPE: cost, depreciation, components" },
  "impairment":  { s: "t3", name: "Impairment test & reversal (IAS 36)" },
  "cgu":         { s: "t3", name: "CGUs & goodwill impairment" },
  "lease-def":   { s: "t3", name: "Lease vs service (IFRS 16)" },
  "lease-acc":   { s: "t3", name: "Lessee accounting: ROU asset & lease liability" },
  "debt-equity": { s: "t4", name: "Debt vs equity (IAS 32)" },
  "hybrid":      { s: "t4", name: "Hybrid & compound instruments" },
  "equity-acc":  { s: "t4", name: "Share issues & treasury shares" },
  "amortized":   { s: "t4", name: "Amortised cost & effective interest" },
  "kpi":         { s: "t5", name: "KPIs, EBITDA & non-GAAP measures" },
  "roce":        { s: "t5", name: "ROCE & DuPont pyramid" },
  "eva":         { s: "t5", name: "Economic Value Added" },
  "fcf":         { s: "t5", name: "Free cash flow (firm & equity)" }
};

AO.chapters = [
{
  id: "t1", code: "T1", title: "IFRS in Europe & IFRS financial statements",
  reading: "Elliott/Elliott ch. 3, 5–7 · IAS 1, IAS 7, Conceptual Framework · Cases Topic 1",
  summary: [
    { h: "Why IFRS – and who has to use it", b: `
      <p>Decades of EU harmonisation still left national accounts hard to compare, so the <b>IFRS Regulation</b> made IFRS mandatory for the <b>consolidated</b> statements of <b>listed</b> EU companies since <b>2005</b>. IFRS are issued by a private body, the <b>IASB</b>, and adopted by regulators in 140+ countries – the USA is the big exception (US GAAP).</p>
      <p>Individual (separate) statements usually stay in local GAAP: in Germany HGB is mandatory for the individual accounts (IFRS only allowed for disclosure purposes); France requires French GAAP for individual statements; UK and Italy allow a choice.</p>
      <p><b>"IFRS" as a body</b> = IAS (old standards, before 2001) + IFRS (since 2001) + SIC (old interpretations) + IFRIC (new interpretations).</p>` },
    { h: "Conceptual Framework", b: `
      <p>Objective: provide <b>decision-useful information</b> to the <b>primary users</b> (existing and potential investors, lenders and other creditors) – not to "all users".</p>
      <ul><li><b>Fundamental</b> qualitative characteristics: <b>relevance</b> (incl. materiality) and <b>faithful representation</b> (incl. substance over form).</li>
      <li><b>Enhancing</b>: comparability, verifiability, timeliness, understandability.</li>
      <li>Other elements: cost constraint, going concern, definitions of elements, measurement bases.</li></ul>
      <p><b>Hierarchy:</b> an individual IFRS/IAS (and its interpretation) <b>overrides</b> the Framework. The Framework is not a standard; it guides standard setting and fills gaps.</p>` },
    { h: "The complete set of financial statements (IAS 1)", b: `
      <ol><li>Statement of financial position (balance sheet) at period end</li><li>Statement of comprehensive income (P&L + OCI)</li><li>Statement of cash flows (IAS 7)</li><li>Statement of changes in equity</li><li>Notes</li></ol>
      <p>Listed companies additionally: <b>segment reporting</b> (IFRS 8) and <b>EPS</b> (IAS 33). Management report and CSR/sustainability report are required by national law, not by IFRS. Since 2021 EU listed companies publish in <b>ESEF</b> (XHTML with XBRL tags).</p>` },
    { h: "Balance sheet: current vs non-current", b: `
      <p>No mandatory format, but IAS 1 requires the <b>current / non-current split</b>.</p>
      <ul><li><b>Current assets</b>: realised, sold or consumed within 12 months <i>or</i> within the normal operating cycle, or held for trading (cash, inventory, trade receivables).</li>
      <li><b>Current liabilities</b>: settled within 12 months or within the operating cycle (trade payables, short-term debt).</li></ul>
      <p>So trade receivables that are part of the operating cycle are current even if they mature after 12 months. Order of presentation is free (GSK shows non-current assets first and liabilities in brackets to arrive at <b>net assets = assets − liabilities = equity</b>).</p>` },
    { h: "Statement of comprehensive income & OCI", b: `
      <p>Either <b>one statement</b> or <b>two statements</b> (income statement + statement of OCI). Very few line items are mandatory (IAS 1.82: revenue, finance costs, share of profit of associates/JVs, tax expense, discontinued operations, profit split into owners of the parent and NCI). <b>"Operating profit" is not defined</b> by IFRS.</p>
      <p>Expenses are analysed either <b>by nature</b> (raw materials, staff costs, depreciation – e.g. Orange, Air France) or <b>by function</b> (cost of sales, selling, admin, R&D – e.g. Vodafone, L'Oréal). By function you <i>cannot</i> read staff costs from the face of the statement – they're in the notes.</p>
      <p><b>OCI</b> collects certain gains/losses outside profit or loss (e.g. fair-value changes of equity investments designated at FVOCI, like L'Oréal's Sanofi stake). They do not affect net income (and so not the dividend base). <b>Total comprehensive income = net income + OCI.</b> Some OCI items are later <b>recycled</b> to P&L when the underlying item is sold or matures.</p>
      <p>Many groups show two operating subtotals (L'Oréal: operating profit vs operational profit; Air France: income from current operations vs income from operating activities) because IFRS bans "extraordinary items" – the recurring subtotal helps users forecast.</p>` },
    { h: "Cash flow statement & statement of changes in equity", b: `
      <p><b>IAS 7</b> classifies cash flows into <b>operating</b> (day-to-day business), <b>investing</b> (buying/selling non-current assets) and <b>financing</b> (debt and owner contributions/distributions). Operating CF may use the <b>direct</b> method (every inflow/outflow) or the <b>indirect</b> method (start from net income, add back non-cash items like depreciation, adjust for working-capital changes). Investing and financing are shown directly.</p>
      <p>In the indirect method depreciation appears as a <b>positive</b> amount: it's a non-cash expense that reduced net income, so it's added back. A <b>negative investing CF</b> is usually good news – the company invests in its future.</p>
      <p>The <b>statement of changes in equity</b> shows total comprehensive income (split owners/NCI) and, per equity component, changes from P&L, OCI and <b>transactions with owners</b> (capital increases, dividends, treasury shares), plus IAS 8 retrospective effects. Treasury shares are a negative equity component: a positive movement = shares re-sold, a negative movement = buy-back.</p>` }
  ],
  formulas: [
    ["Balance sheet identity", "Assets = Equity + Liabilities"],
    ["Net assets", "Net assets = Assets − Liabilities = Equity"],
    ["Comprehensive income", "Total comprehensive income = Net income + OCI"],
    ["Gross margin (by function)", "Gross margin = Sales − Cost of sales"],
    ["Indirect method", "OCF = Net income + non-cash expenses − non-cash income ± Δ working capital"],
    ["Change in cash", "ΔCash = OCF + ICF + FCF"]
  ],
  takeaways: [
    "IFRS mandatory for consolidated statements of EU listed companies since 2005.",
    "Specific IFRS beat the Conceptual Framework.",
    "Five statements: balance sheet, comprehensive income, cash flows, changes in equity, notes.",
    "Current/non-current split is required – the order and format are not.",
    "Expenses by nature or by function; operating profit is not defined by IFRS.",
    "OCI gains/losses bypass net income; some are recycled later.",
    "Operating CF: direct or indirect method; investing/financing: direct."
  ],
  traps: [
    "The objective is useful information for primary users (investors, lenders, creditors) – not 'all users'.",
    "Receivables in the normal operating cycle are current even beyond 12 months.",
    "Indirect method is allowed – direct method is not mandatory.",
    "In a by-function income statement staff costs are not on the face – look in the notes.",
    "Re-selling treasury shares is not issuing new shares – share capital stays unchanged.",
    "A negative financial result is normal for an industrial company and not by itself a sign of distress."
  ],
  reflections: [
    { q: "Why did the EU make IFRS mandatory – and for which statements exactly?", a: "Because national GAAPs left financial statements of listed companies hard to compare across countries despite harmonisation directives. The IFRS Regulation requires IFRS for the <b>consolidated</b> statements of <b>listed</b> companies (since 2005). Individual statements and non-listed groups follow national rules (e.g. HGB in Germany for individual accounts)." },
    { q: "L'Oréal presents its income statement by function. Where do you find staff costs?", a: "Not on the face of the income statement – they are spread over cost of sales, research & innovation, advertising & promotion and SG&A. Staff costs are disclosed in the <b>notes</b> (note 5.2). In a by-nature statement they would be a separate line." },
    { q: "What explains a big gap between net income and comprehensive income (L'Oréal 2021)?", a: "OCI items – mainly the fair-value increase of the <b>Sanofi shares</b> (≈9.4% stake, not consolidated) measured at fair value through OCI. These gains go to OCI, not to net income." },
    { q: "Why does 'depreciation, amortisation, provisions' appear as a positive line in an indirect cash flow statement?", a: "The indirect method starts from net income. Depreciation was deducted as an expense but caused no cash outflow, so it is <b>added back</b> to eliminate its effect." },
    { q: "Vodafone's equity statement shows +122 in treasury shares and a line 'purchase of treasury shares −563'. Interpret.", a: "Both happened: treasury shares bought earlier for 122 were <b>re-sold</b> (the negative treasury share balance became less negative) and new buy-backs of <b>563</b> were made (more negative). Share capital didn't change, so no new shares were issued." },
    { q: "Why do many European groups present two operating profit subtotals?", a: "IFRS doesn't allow 'extraordinary items', so everything that isn't financial, tax or associates is operating. Companies show a <b>recurring</b> operating profit (excluding restructuring, goodwill impairment etc.) next to the all-inclusive one, so users can forecast future periods better." }
  ]
},
{
  id: "t2", code: "T2", title: "Business combinations & consolidation",
  reading: "Elliott/Elliott ch. 22–23 · Stolowy et al. ch. 13 · IFRS 3, IFRS 10, IFRS 11, IAS 28 · Cases Topic 2",
  summary: [
    { h: "Individual vs consolidated statements", b: `
      <p>A <b>group</b> is one <b>economic entity</b> made of several <b>legal entities</b>. Each legal entity prepares individual (separate) statements; the parent prepares one set of <b>consolidated</b> statements for the economic entity.</p>
      <p>Why it matters: individual statements can hide leverage. Slide example: P (equity 1,000, debt 1,000) → S1 (equity 2,000, debt 2,000) → S2 (equity 4,000, debt 4,000, fixed assets 8,000). Each entity has D/E = 1, but the <b>group</b> has external equity 1,000 and external debt 7,000 → <b>D/E = 7</b>.</p>
      <p>L'Oréal 2021: parent total assets 26,153 vs consolidated 43,014 (€m); parent net sales 5,945 vs consolidated 32,287 – the parent is mostly a holding of subsidiaries (non-current financial assets 19,272).</p>` },
    { h: "Scope and method of consolidation", b: `
      <table class="mini"><tr><th>Relationship</th><th>Type</th><th>Method</th></tr>
      <tr><td><b>Control</b> (IFRS 10), typically &gt; 50% of votes</td><td>Subsidiary</td><td>Full consolidation (IFRS 10 + IFRS 3)</td></tr>
      <tr><td><b>Joint control</b> (IFRS 11)</td><td>Joint venture / joint operation</td><td>JV: equity method · JOp: own share of assets, liabilities, revenue, expenses</td></tr>
      <tr><td><b>Significant influence</b> (IAS 28), typically ≥ 20%</td><td>Associate</td><td>Equity method</td></tr>
      <tr><td>Anything less</td><td>Investment</td><td>Financial instrument (IFRS 9)</td></tr></table>
      <p>Control is about <b>power</b>, not just percentages: it can exist with less than 50% (or even 0% of shares, e.g. through contracts), and percentages are only indicators.</p>` },
    { h: "Steps of full consolidation", b: `
      <ol><li><b>Prepare</b> individual statements: restate local GAAP to IFRS and apply <b>uniform group accounting policies</b> (IFRS 10.19) – same depreciation, inventory method, cost/revaluation model. Group accounting manuals reduce the workload.</li>
      <li><b>Purchase price allocation (PPA)</b>: identify fair value – book value differences of identifiable assets and liabilities and the goodwill.</li>
      <li><b>Add 100%</b> of the subsidiary's assets, liabilities, revenues and expenses (after FX translation) – even if ownership is below 100%.</li>
      <li><b>Eliminate</b> the "investment in subsidiary" against the subsidiary's <b>acquisition-date equity</b>, plus intra-group balances and transactions.</li>
      <li><b>Identify NCI</b> if ownership &lt; 100%.</li></ol>
      <p>After acquisition, only the subsidiary's <b>post-acquisition</b> results enter group equity – its pre-acquisition retained earnings are eliminated with the investment.</p>` },
    { h: "Purchase price allocation & goodwill", b: `
      <p class="formula">Goodwill = Purchase price − Fair value of identifiable net assets acquired</p>
      <p>The excess of price over <b>book value</b> is split into (1) <b>valuation differences</b> (FV − BV of identifiable assets/liabilities, incl. unrecognised intangibles like brands, patents, customer lists, R&D projects) and (2) the remainder, <b>goodwill</b> (synergies, assembled workforce, know-how).</p>
      <p>Example: price 190, BV net assets 150, FV 180 → valuation differences 30, goodwill 10. Negative goodwill ("badwill" / bargain purchase) → gain in P&L.</p>
      <p><b>Subsequent treatment</b>: valuation differences follow their asset (extra depreciation on stepped-up equipment, impairment test on brands). Goodwill is <b>not amortised</b> but tested for <b>impairment at least annually</b>; goodwill impairments are never reversed.</p>
      <p>Identifiable or goodwill? PPE, patents, development projects and financial debt at FV are identifiable. Employee know-how, expected synergies and a lean production process are part of goodwill.</p>` },
    { h: "Non-controlling interest (NCI)", b: `
      <p>If the parent controls but owns &lt; 100%, the outside shareholders' share is <b>NCI</b>. Because the parent controls, 100% of assets, liabilities, revenue and expenses are still consolidated; NCI is shown <b>separately within equity</b> and as a separate share of net income.</p>
      <p>Slide example: 60% of S (equity 150) bought for 90 → NCI 40% × 150 = 60. One year later S earns 20: consolidated NI 50 = group share 42 + NCI 8; NCI in balance sheet 60 + 8 = 68.</p>
      <p class="formula">NCI (balance sheet) = NCI% × subsidiary's equity (at fair value of net assets) · NCI in NI = NCI% × subsidiary's NI</p>` },
    { h: "Equity method (associates, joint ventures)", b: `
      <ul><li>No line-by-line integration, no elimination of the investment against equity, <b>no NCI</b>.</li>
      <li>The investment is initially at cost (PPA still identifies implicit goodwill/valuation differences <i>inside</i> the carrying amount) and then follows the associate's equity: <b>+ share of profit</b>, + share of OCI, − dividends received, − amortisation of valuation differences / impairment.</li>
      <li>Shows up as <b>one line</b> in the balance sheet ("investments in associates") and one line in P&L ("share of profit of associates").</li></ul>
      <p>Example: 40% of A for 60; A earns 20 → investment 68, P&L +8. Renault accounts for its 43.7% stake in Nissan with the equity method. It is <i>not</i> fair-value measurement.</p>` }
  ],
  formulas: [
    ["Goodwill", "GW = Purchase price − FV of identifiable net assets × %acquired (partial GW)"],
    ["Valuation differences", "Σ (FV − BV) of identifiable assets & liabilities"],
    ["NCI at acquisition", "NCI = NCI% × FV of net assets of subsidiary"],
    ["NCI later", "NCI = NCI% × subsidiary's equity at reporting date"],
    ["Group share of post-acq. reserves", "Parent% × (Equity<sub>now</sub> − Equity<sub>acquisition</sub>)"],
    ["Consolidated NI", "NI<sub>P</sub> + 100% NI<sub>S</sub> (post-acq.), of which NCI = NCI% × NI<sub>S</sub>"],
    ["Equity method carrying amount", "Cost + share% × (Equity<sub>now</sub> − Equity<sub>acquisition</sub>) − dividends received"],
    ["Share of profit of associate", "share% × NI<sub>associate</sub>"]
  ],
  takeaways: [
    "Group = economic entity; consolidated statements reveal group leverage that individual statements can hide.",
    "Control → full consolidation; joint control → equity method (JV) or proportionate (JOp); significant influence → equity method.",
    "Full consolidation always adds 100% of the subsidiary, NCI shows the outside share.",
    "Goodwill = price − fair value (not book value) of identifiable net assets.",
    "Goodwill: no amortisation, annual impairment test, never reversed.",
    "Equity method: one line, follows the associate's equity, no NCI.",
    "Only post-acquisition results of the subsidiary flow into group equity."
  ],
  traps: [
    "Goodwill is NOT price minus book value – fair-value adjustments come first.",
    "With 60% ownership you still consolidate 100% of the assets – not 60%.",
    "NCI is part of consolidated equity (separately presented), not a liability.",
    "Control is possible with < 50% of votes (or via contracts) – percentages are only indicators.",
    "The equity method is not fair-value measurement.",
    "Don't add the subsidiary's pre-acquisition retained earnings to group equity – they're eliminated with the investment.",
    "Under the equity method any goodwill sits inside the investment line – it is not shown separately."
  ],
  reflections: [
    { q: "Management issue: we buy 60% of a target whose D/E ratio is much higher than ours, paid with cash. What happens to group D/E?", a: "With control we consolidate <b>100%</b> of the target's liabilities, but group equity only increases by the NCI (40% of the target's net assets) – and our own cash falls by the price. So group debt rises a lot while equity rises little: <b>group D/E increases</b>. Goodwill also appears as an asset." },
    { q: "Why are consolidated statements more useful than the parent's individual statements?", a: "They show the <b>economic entity</b>: all resources and external obligations of the group, after eliminating intra-group links. Individual statements show investments at cost and can hide group leverage (P–S1–S2 example: individual D/E = 1, group D/E = 7)." },
    { q: "Classify as identifiable net asset (INA) or goodwill: patents, employee know-how, R&D projects in development, expected synergies, financial debt at FV.", a: "Patents → INA. Projects in development → INA (in-process R&D). Financial debt at FV → INA (a liability). Employee know-how → goodwill (not separable/controllable). Expected synergies → goodwill." },
    { q: "Is 'consolidated net income = parent NI + 100% of subsidiary NI' correct even if the parent owns only 60%?", a: "Yes – full consolidation includes 100% of the subsidiary's (post-acquisition, adjusted) result. It's then split: group share (60%) and NCI (40%)." },
    { q: "What changes in the equity method if the parent pays 45 instead of 40 for 25% of an associate with equity 160?", a: "Share of net assets = 25% × 160 = 40, so 5 is <b>implicit goodwill</b>. It's not shown separately: the investment is recognised at 45, and later = 45 + share of post-acquisition equity changes (subject to impairment of the whole investment)." }
  ]
},
{
  id: "t3", code: "T3", title: "Non-current assets, impairment & leases",
  reading: "Weygandt/Kimmel/Kieso ch. 9 · Weetman ch. 8 · Elliott/Elliott ch. 17–18 · IAS 16, IAS 36, IAS 38, IFRS 16 · Cases Topic 3",
  summary: [
    { h: "Intangible assets (IAS 38) – recognise or expense?", b: `
      <p>Recognition only if the item is <b>identifiable</b>, <b>controlled</b>, generates <b>future economic benefits</b>, those benefits are <b>probable</b> and <b>cost can be measured reliably</b>. For <b>acquired</b> intangibles the criteria are assumed to be met.</p>
      <table class="mini"><tr><th>Separately acquired</th><th>In a business combination</th><th>Internally generated</th></tr>
      <tr><td>Asset (software, licences, franchises) – exception: staff training is expensed</td><td>Asset: brands, customer lists, domain names, + goodwill</td><td>Expense: internally generated brands, goodwill, customer lists, research – exception: development, software can be assets</td></tr></table>
      <p>So an internally created brand worth €5m to buyers can <b>not</b> be recognised; the same brand acquired for €8m is an asset.</p>` },
    { h: "Research vs development", b: `
      <p><b>Research</b> (search for new knowledge, lab research) → always <b>expensed</b>. <b>Development</b> (applying findings to a plan or design before commercial production – prototypes, pilot plants) → <b>must be capitalised</b> once the IAS 38 criteria are met (technical feasibility, intention and ability to complete and use/sell, future economic benefits, resources, reliable measurement).</p>
      <p>Capitalisation starts when the project is economically viable; amortisation starts when the product goes to market, over its useful life. For pharma most spending is still research or pre-approval, so the "R&D is an asset that's amortised" idea from the management issue is mostly wrong: <b>most R&D hits profit immediately</b>.</p>` },
    { h: "Subsequent measurement: cost model, depreciation, components", b: `
      <p>PPE (IAS 16) and intangibles: <b>cost model</b> (cost − accumulated depreciation − accumulated impairment) or <b>revaluation model</b> (fair value at revaluation date − later depreciation/impairment; rare in Europe, and for intangibles only if an <b>active market</b> exists – taxi licences, fishing quotas, not brands or patents).</p>
      <ul><li><b>Cost</b> = purchase price + directly attributable costs (transport, installation); <b>not</b> staff training.</li>
      <li><b>Depreciable base</b> = cost − residual value; method should reflect consumption (straight-line, declining balance, units of production).</li>
      <li><b>Component approach</b>: significant parts with different lives are depreciated separately (building 30 y vs roof 15 y).</li>
      <li>Subsequent expenditure that increases capacity is <b>capitalised</b>; repairs are expensed.</li>
      <li>Finite-life intangibles are amortised; <b>indefinite-life</b> intangibles (brands, goodwill) are <b>not amortised</b> but tested for impairment at least annually.</li></ul>` },
    { h: "Impairment test (IAS 36)", b: `
      <p><b>When?</b> PPE and finite-life intangibles: only if there's an <b>indication</b> (external: falling market value, adverse technological/market/legal change, rising interest rates; internal: obsolescence, damage, worse performance). Goodwill and indefinite-life intangibles: <b>at least annually</b>.</p>
      <p class="formula">Recoverable amount = max(Fair value less costs to sell, Value in use)<br>Impairment loss = Carrying amount − Recoverable amount (if positive)</p>
      <p><b>Value in use</b> = PV of future cash flows from continued use and disposal: forecasts max. ~5 years unless longer is reliable, <b>excluding financing and tax</b>, discounted at a <b>pre-tax</b> rate reflecting the asset's risk (WACC as fallback).</p>
      <p>Verma example: CA 200,000; FVLCS 150,000; VIU = 40,000 × annuity(8%, 5) ≈ 160,000 → recoverable 160,000 → loss 40,000; new depreciation 160,000 / 5 = 32,000.</p>` },
    { h: "Reversal of impairment", b: `
      <p>At each year end check if the reasons for an impairment have gone. If the new recoverable amount exceeds the carrying amount, the loss is reversed – but only up to the carrying amount the asset <b>would have had without the impairment</b> (cost less normal depreciation). <b>Goodwill impairments are never reversed.</b></p>
      <p>Verma, end N+2: VIU = 48,000 × annuity(7%, 3) ≈ 126,000; CA = 160,000 − 2 × 32,000 = 96,000; cap = 200,000 − 2 × 40,000 = 120,000 → reversal = 120,000 − 96,000 = <b>24,000</b> (income).</p>` },
    { h: "Cash-generating units & goodwill", b: `
      <p>If an asset doesn't generate cash flows independently, test the <b>CGU</b>: the smallest group of assets with largely independent cash inflows (a store in a chain, a magazine title, a plant whose output has an active market). Goodwill is allocated to CGUs.</p>
      <p><b>Allocation of a CGU impairment loss</b>: (1) first <b>goodwill</b>; (2) then the other assets <b>pro rata</b> to their carrying amounts – but no asset below the highest of its FVLCS, its VIU and zero.</p>
      <p>Kohlbuy: CGU carrying amount 2,400,000 incl. goodwill 900,000, recoverable 1,900,000 → loss 500,000 charged entirely to goodwill (→ 400,000).</p>
      <p>The test is full of <b>discretion</b>: cash-flow forecasts, terminal growth, discount rate, CGU definition – which is why analysts watch it closely (SEAT case).</p>` },
    { h: "Leases (IFRS 16): lease or service?", b: `
      <p>A <b>lease</b> conveys the <b>right to control the use</b> of an identified asset for a period in exchange for consideration. Three tests:</p>
      <ol><li><b>Identified asset</b> – explicitly or implicitly specified, and the supplier has <b>no substantive substitution right</b>.</li>
      <li>Customer obtains <b>substantially all economic benefits</b> from use.</li>
      <li>Customer has the <b>right to direct the use</b> (how and for what purpose), or decisions are predetermined and the customer operates/designed the asset.</li></ol>
      <p>Ship for one specified voyage, cargo and dates fixed in the contract → customer doesn't direct the use → <b>service</b>. Specified ship for 5 years where the customer decides cargo, ports and timing (within contract limits) → <b>lease</b>, even though the supplier operates the crew. Service contracts are outside IFRS 16.</p>` },
    { h: "Lessee accounting: right-of-use model", b: `
      <p>Since 2019 the lessee brings (almost) every lease <b>on balance sheet</b> – "off-balance-sheet financing" is gone. Exemptions (lessee only, optional): <b>short-term</b> (≤ 12 months) and <b>low-value</b> (≈ USD 5,000 new) leases → straight-line expense.</p>
      <p class="formula">Lease liability = PV of outstanding lease payments (implicit rate, else incremental borrowing rate)<br>ROU asset = Lease liability + payments at/before commencement − incentives + initial direct costs + dismantling costs</p>
      <p>Afterwards: ROU asset is <b>depreciated</b> (over the shorter of lease term and useful life, unless ownership transfers); each payment is split into <b>interest</b> (rate × opening liability, P&L) and <b>principal</b> (reduces liability). Expense is front-loaded and EBITDA rises (lease payments are no longer operating expenses).</p>
      <p>Adams: 5 payments of 9,968 (one at commencement, four at year ends), 10%: liability = 9,968 × 3.169865 = 31,597; ROU = 41,565; depreciation 41,565 / 4 = 10,391; interest N1 = 3,160.</p>` }
  ],
  formulas: [
    ["Recoverable amount", "RA = max(FV − costs to sell, Value in use)"],
    ["Impairment loss", "Loss = Carrying amount − RA (if > 0)"],
    ["Value in use", "VIU = Σ CF<sub>t</sub> / (1 + r)<sup>t</sup> (pre-tax, no financing/tax CFs)"],
    ["Annuity factor", "AF(r, n) = [1 − (1 + r)<sup>−n</sup>] / r"],
    ["Perpetuity (terminal value)", "TV = CF / (r − g), discounted from its first year"],
    ["Reversal cap", "Max CA after reversal = CA without any prior impairment"],
    ["Straight-line depreciation", "(Cost − residual value) / useful life"],
    ["Units-of-production", "(Cost − residual value) × units<sub>year</sub> / total units"],
    ["Lease liability", "PV of future lease payments = payment × AF(r, n)"],
    ["ROU asset", "Lease liability + prepaid payments + initial direct costs − incentives + dismantling"],
    ["Lease interest", "Interest<sub>t</sub> = r × opening lease liability"],
    ["ROU depreciation", "ROU / min(lease term, useful life)"]
  ],
  takeaways: [
    "Internally generated brands, customer lists and research are expensed; development is capitalised when IAS 38 criteria are met.",
    "Acquired brands/goodwill: indefinite life → no amortisation, annual impairment test.",
    "Recoverable amount = higher of FVLCS and value in use.",
    "Reversal capped at the no-impairment carrying amount; goodwill never reversed.",
    "CGU losses hit goodwill first, then other assets pro rata (floor: max(FVLCS, VIU, 0)).",
    "Lease = identified asset + substantially all benefits + right to direct use.",
    "Lessee: ROU asset and lease liability on balance sheet; depreciation + interest in P&L."
  ],
  traps: [
    "Staff training costs are never part of an asset's cost.",
    "Recoverable amount is the HIGHER of FVLCS and VIU – not the lower.",
    "A reversal can't take the asset back up to historical cost – only to the depreciated no-impairment amount.",
    "Value in use excludes financing and tax cash flows and uses a pre-tax rate.",
    "ROU asset ≠ lease liability when payments are made at commencement or there are direct costs/incentives.",
    "Under IFRS 16 the lessee does NOT expense lease payments straight-line (except short-term/low-value exemptions).",
    "A supplier's relocation right is only a substantive substitution right if the supplier benefits economically from substituting.",
    "Depreciate the ROU over the shorter of lease term and useful life."
  ],
  reflections: [
    { q: "Pharma R&D director: 'R&D is an investment, so it's capitalised and amortised – good for profits.' Is she right?", a: "Mostly no. Under IAS 38 <b>research is always expensed</b>. Only <b>development</b> costs meeting the strict criteria (technical feasibility, probable benefits, etc.) are capitalised – in pharma typically late-stage, so most R&D <b>reduces profit immediately</b>. Capitalised development is amortised from market launch." },
    { q: "A better machine model appears and competitors' old machines lose value. The production manager says she can't impair because she can't measure the machine's cash flows. What do you tell her?", a: "The price collapse is an <b>external impairment indicator</b>. If the machine's cash flows can't be measured individually, test it at the level of its <b>CGU</b> (smallest group generating independent cash flows). Also, recoverable amount can come from <b>fair value less costs to sell</b>, which is observable here." },
    { q: "The COO says leasing a €150m assembly line over 25 years keeps it off balance sheet. Is he right?", a: "No. Under IFRS 16 the lessee recognises a <b>right-of-use asset</b> and a <b>lease liability</b> (PV of payments). Leverage increases just like with a bank loan; P&L shows depreciation and interest instead of a lease expense. The exemptions (≤ 12 months, low value) clearly don't apply." },
    { q: "Malaga created brand X ten years ago; buyers value it at €5m. Can it be recognised?", a: "No – internally generated brands can't be recognised under IAS 38 (cost not reliably separable from developing the business as a whole). It would only be recognised if acquired (separately or in a business combination)." },
    { q: "Name three sources of discretion in a goodwill impairment test and how a CFO could use them.", a: "(1) <b>Cash-flow forecasts</b> (optimistic growth/margins), (2) <b>discount rate</b> (lower WACC → higher VIU), (3) <b>terminal growth rate</b>, plus the <b>definition of CGUs</b> and goodwill allocation (put goodwill into a strong CGU so it's shielded). All can push VIU above carrying amount to avoid an impairment." }
  ]
},
{
  id: "t4", code: "T4", title: "Accounting for financial debt and equity",
  reading: "Elliott/Elliott ch. 12, 14 · Weetman ch. 11–12 · IAS 32, IFRS 9, IFRS 7, IFRS 13 · Cases Topic 4",
  summary: [
    { h: "Which standard does what", b: `
      <p>The <b>issuer</b> classifies an instrument as <b>debt or equity under IAS 32</b> and measures financial liabilities under <b>IFRS 9</b>. The <b>holder</b> (financial asset) picks a measurement category under IFRS 9, for which the IAS 32 classification also matters. Disclosures: <b>IFRS 7</b>; fair value measurement: <b>IFRS 13</b>.</p>` },
    { h: "Debt vs equity: the contractual-obligation test", b: `
      <p>Key question: <b>is the issuer contractually obliged to deliver cash or another financial asset?</b> (repayment at maturity, ongoing "interest", a put right of the holder). If yes → <b>financial liability</b>. If no → <b>equity</b> (residual interest).</p>
      <ul><li>The <b>name</b> ("share", "bond") and the <b>label</b> of payments ("dividend", "interest") are irrelevant.</li>
      <li>The <b>probability</b> of an outflow is irrelevant.</li>
      <li>Conditions <b>outside the issuer's control</b> (weather, CO₂ targets, index levels) don't remove the obligation → still debt.</li>
      <li>Payments that the issuer can <b>avoid</b> (e.g. only if it chooses to pay ordinary dividends) → no obligation → equity.</li></ul>
      <p>"If you have to write a cheque, it can't be equity."</p>
      <p>Examples: 10-year bond with Euribor coupon → debt. Coupon paid only if the sun shines at the Brandenburg Gate → still debt (condition beyond control). Perpetual with coupon only when ordinary dividends are paid → equity. Shares the <b>holder</b> can put back at par → liability. Shares the <b>entity</b> may call → equity. Green bond with step-up/put if CO₂ targets are missed → debt.</p>` },
    { h: "Servicing and issue costs", b: `
      <ul><li>Payments on equity instruments ("dividends") = <b>distribution of income</b> – directly in equity, not in P&L.</li>
      <li>Payments on liabilities ("interest") = <b>expense</b> in P&L.</li>
      <li><b>Issue costs</b>: for equity, deducted from the amount received (share premium) – also direct costs of buy-backs; for debt, part of the effective interest expense. Other costs (listing fees, bank fees) are expensed.</li></ul>` },
    { h: "Hybrid and compound instruments", b: `
      <p><b>Hybrids</b> combine debt features (coupon, maturity) with equity features (discretionary payments, no or very long maturity, deep <b>subordination</b>). Issuers like them because they can count as equity while being cheaper than shares. Classification depends on the obligation test for each instrument (Orange's perpetual subordinated notes are equity because coupons can be deferred and there's no repayment obligation).</p>
      <p>The feature that protects senior lenders in distress: <b>subordination</b> (plus coupon deferral) – hybrid holders are paid only after senior debt.</p>
      <p><b>Compound instruments</b> (e.g. convertible bonds) contain both a liability and an equity component → <b>split accounting</b> at issue: liability = PV of contractual cash flows at the market rate for similar debt without conversion; equity = total proceeds − liability (convertible of 100 → liability 95, equity 5). The holder does not split – it measures the whole instrument at FVTPL.</p>` },
    { h: "Accounting for equity", b: `
      <p>Equity = contributed capital (<b>share capital</b> at par + <b>share premium</b>/APIC) + retained earnings + accumulated OCI − <b>treasury shares</b>.</p>
      <p>Authorised ≥ issued ≥ outstanding shares. Issued − outstanding = treasury shares; authorised − issued = not yet issued.</p>
      <p><b>Issue</b> of 1,000 shares, par €5, price €15: Cash +15,000; Share capital +5,000; Share premium +10,000. Direct issue costs reduce share premium.</p>
      <p><b>Buy-back</b> (treasury shares): reasons – return cash, raise EPS/ROE, employee plans, M&A, takeover defence, market making. Recorded at cost as a <b>deduction from equity</b> (Pacific: 10,000 shares at $11 → −110,000).</p>
      <p><b>Resale</b> of 1,000 at $15: Cash +15,000; treasury shares +11,000 (less negative); <b>share premium +4,000</b>. Gains/losses on own shares <b>never go through P&L</b>. Cancellation reduces share capital (and premium/retained earnings for the excess).</p>` },
    { h: "Measurement of financial liabilities: amortised cost", b: `
      <p>Two categories: (1) <b>FVTPL</b> – trading liabilities, derivatives with negative value, fair value option (small share; FV changes from own credit risk go to OCI); (2) <b>amortised cost</b> – the vast majority (Airbus ≈ 95%).</p>
      <p class="formula">Amortised cost = initial amount (net proceeds) ± amortisation of discount/premium/costs − repayments</p>
      <p>The <b>effective interest rate</b> equates the net proceeds with the PV of all contractual payments. Each period: <b>interest expense = EIR × opening carrying amount</b>; cash coupon = nominal rate × face value; the difference accretes the carrying amount towards the redemption amount.</p>
      <p>Slide example: issue price 918, face 1,000, coupon 5% (50), 5 years → EIR = 7%. Year 1: interest 64.26, CA 932.26; year 2: 65.26 → 947.52; … year 5 → 1,000.</p>` }
  ],
  formulas: [
    ["Debt-equity test", "Contractual obligation to deliver cash/financial asset? → liability; otherwise equity"],
    ["Compound split", "Liability = PV(contractual CFs at market rate); Equity = Proceeds − Liability"],
    ["Share issue", "Share capital = n × par; Share premium = n × (price − par) − issue costs"],
    ["Treasury share resale", "Share premium Δ = n × (resale price − buy-back cost)"],
    ["Effective interest rate", "Net proceeds = Σ coupon/(1+EIR)<sup>t</sup> + redemption/(1+EIR)<sup>n</sup>"],
    ["Interest expense", "Interest<sub>t</sub> = EIR × CA<sub>t−1</sub>"],
    ["Amortised cost roll-forward", "CA<sub>t</sub> = CA<sub>t−1</sub> + EIR × CA<sub>t−1</sub> − coupon"]
  ],
  takeaways: [
    "IAS 32: an unavoidable contractual obligation to pay cash makes it a liability – names and labels don't matter.",
    "Conditions outside the issuer's control don't turn debt into equity.",
    "Holder put → liability; issuer call → can still be equity.",
    "Dividends on equity go through equity; interest on debt through P&L.",
    "Compound instruments: liability first, equity is the residual.",
    "Treasury shares reduce equity; no P&L gains or losses on own shares.",
    "Most financial liabilities: amortised cost with the effective interest method."
  ],
  traps: [
    "A perpetual 'bond' can be equity – and a 'preferred share' can be debt.",
    "Issue costs are not expensed: equity → share premium; debt → effective interest.",
    "Interest expense ≠ coupon when a bond is issued at a discount/premium.",
    "Issued vs authorised shares differ by unissued shares – treasury shares explain issued vs outstanding.",
    "Cumulative guaranteed preferred dividends + holder put = liability → the CFO's plan would worsen D/E.",
    "Split accounting applies only to the issuer, not the holder."
  ],
  reflections: [
    { q: "The CFO wants to improve D/E by issuing preferred shares with a guaranteed cumulative 5% dividend and a holder put after 2 years. Your advice?", a: "Don't – under IAS 32 they're a <b>financial liability</b>: the guaranteed cumulative dividend is an unavoidable obligation and the holder can demand repayment (put). They'd be shown as debt and the 'dividends' as interest expense, so D/E would get <b>worse</b>, not better." },
    { q: "Why can a 'bond' be equity?", a: "Because classification depends on the contractual obligation, not the name. A perpetual bond with no repayment obligation and coupons the issuer can defer/cancel at its discretion (no cumulative obligation it can't avoid) has no unavoidable cash obligation → equity." },
    { q: "Why is interest expense on a bond issued below par higher than the coupon?", a: "Because the discount (and issue costs) is part of the cost of borrowing. The effective interest method spreads it over the life: expense = EIR × carrying amount, with EIR above the coupon rate; the carrying amount rises to the redemption amount." },
    { q: "What's the single most important feature of a hybrid that protects senior lenders in distress?", a: "<b>Subordination</b>: hybrid holders rank behind senior creditors in liquidation (often combined with the issuer's right to defer coupons), so senior debt has a loss-absorbing cushion." }
  ]
},
{
  id: "t5", code: "T5", title: "KPIs & financial communication",
  reading: "Elliott/Elliott ch. 28–29 · Weygandt et al. ch. 13 · Weetman ch. 13–14 · Cases Topic 5 (Volkswagen)",
  summary: [
    { h: "What KPIs are – and why they need care", b: `
      <p>Financial KPIs are built from accounting numbers but are mostly <b>not defined</b> by IFRS. They answer: did the company earn a profit? Is it enough for the capital used (performance, margins)? Can it repay debt in the long run (<b>solvency</b>) and short run (<b>liquidity</b>)? ESMA guidelines on alternative performance measures have been an enforcement priority.</p>
      <p>Comparisons across firms require the <b>same accounting policies, estimates and ratio definitions</b>. Example: Lufthansa depreciated aircraft over 20 years with 5% residual (4.75% p.a.) while peers used 23–25 years and higher residuals – lower depreciation, not different flying. Analysts adjust the asset base, equity and deferred taxes.</p>` },
    { h: "Management performance measures (ED/2019/7 → IFRS 18)", b: `
      <p>The IASB's project to replace IAS 1 defines subtotals in P&L, improves aggregation, improves the cash flow statement and introduces <b>MPMs</b>: subtotals of income and expenses used in public communication, that complement IFRS subtotals and show management's view (e.g. "adjusted operating profit" excluding restructuring). They must be explained in one note, reconciled, and labelled as not necessarily comparable. Gross profit, operating profit before D&A or profit from continuing operations are <b>not</b> MPMs.</p>` },
    { h: "From sales to net income – and EBITDA", b: `
      <p>Sales − cost of sales = gross margin; ± other operating items = <b>EBITDA</b>; − D&A and impairment = (recurring) operating profit; ± non-recurring = <b>EBIT</b>; − net interest = EBT; − tax = net income (continuing) ± discontinued = net income. EBITDA and recurring operating profit are <b>non-GAAP</b>.</p>
      <p><b>EBITDA</b> = operating profit + depreciation & amortisation. Popular because it removes differences in depreciation policy, capital structure and tax and approximates cash earnings. But it is <b>not regulated</b> and differs from operating cash flow by <b>income tax paid</b> and <b>changes in working capital</b>. Used in valuation multiples and loan covenants (net debt/EBITDA, EBITDA/interest, DSCR = EBITDA/(repayments + interest)). <b>EBITDAaL</b> (after leases) deducts lease payments, relevant since IFRS 16 (Orange).</p>` },
    { h: "ROCE and the DuPont pyramid", b: `
      <p class="formula">ROCE = EBIT × (1 − t) / Capital employed = NOPAT / CE</p>
      <p><b>Capital employed</b> – asset approach: non-current assets (− other non-current liabilities) + <b>working capital needs</b> (inventories + trade receivables − trade payables); financing approach: <b>equity + net financial debt</b> (financial debt − cash). Use year-end or average CE – and be consistent, since there's no standard definition.</p>
      <p class="formula">ROCE = NOPAT/Sales × Sales/CE = NOPAT margin × CE turnover</p>
      <p>Below the top: margin analysis (expense ratios) and turnover analysis (sales/non-current assets, sales/WCN; inventory, receivable and payable turnover). Veolia 2022: 2,548 / 33,564 = 7.59% = 5.94% margin × 1.28 turnover.</p>
      <p>Related ratios: <b>RoE</b> = net income / average equity (return to shareholders); <b>RoA</b> = EBIT / average total assets; <b>RoI</b> = EBIT / invested capital (profit centres).</p>
      <p>ROCE can be gamed: deferring profitable investments shrinks CE and lifts ROCE but can destroy value.</p>` },
    { h: "Economic Value Added (EVA)", b: `
      <p>Value is created only if the return on capital employed exceeds its cost (<b>WACC</b>, blending after-tax cost of debt and cost of equity, e.g. from CAPM).</p>
      <p class="formula">EVA = NOPAT − WACC × CE = (ROCE − WACC) × CE</p>
      <p>EVA in % is the spread ROCE − WACC. Volkswagen and other groups report it by division.</p>` },
    { h: "Free cash flow", b: `
      <p class="formula">FCF to the firm = Operating CF − net capex needed to maintain capacity<br>(valuation form: EBIT(1 − t) + D&A − capex − ΔWCN)</p>
      <p class="formula">FCF to equity = FCFF + net increase in financial debt − financial expenses × (1 − t)<br>(valuation form: NI + D&A − capex − ΔWCN + net borrowing)</p>
      <p>FCFF is what's available to <b>all</b> capital providers – it is <b>before</b> dividends and debt repayments. Debt repayments reduce FCFE, not FCFF. Dividends reduce neither (they are a use of FCFE). For valuation, net interest paid is treated as financing (slide example adds it back to operating CF).</p>` }
  ],
  formulas: [
    ["EBITDA", "Operating profit + depreciation & amortisation (+ impairment)"],
    ["NOPAT", "EBIT × (1 − t)"],
    ["Effective tax rate", "t = income tax expense / EBT"],
    ["Capital employed (financing)", "Equity + financial debt − cash"],
    ["Capital employed (assets)", "Non-current assets (− other NC liabilities) + inventories + receivables − payables"],
    ["ROCE", "NOPAT / CE"],
    ["DuPont", "ROCE = NOPAT/Sales × Sales/CE"],
    ["RoE · RoA", "NI / avg. equity · EBIT / avg. total assets"],
    ["EVA (€)", "NOPAT − WACC × CE = (ROCE − WACC) × CE"],
    ["FCFF", "CFO − net capex  ≈  EBIT(1 − t) + D&A − capex − ΔWCN"],
    ["FCFE", "FCFF + net new borrowing − interest × (1 − t)"],
    ["Covenants", "Net debt / EBITDA · EBITDA / interest · DSCR = EBITDA / (repayments + interest)"]
  ],
  takeaways: [
    "Most KPIs are not defined by IFRS – check definitions and accounting policies before comparing.",
    "Separate KPI changes caused by business from those caused by accounting policies/estimates.",
    "EBITDA ≠ operating cash flow: tax paid and working-capital changes differ.",
    "ROCE = NOPAT margin × CE turnover – two levers.",
    "EVA > 0 only if ROCE > WACC.",
    "FCFF is before debt service and dividends; FCFE is after debt flows."
  ],
  traps: [
    "EBITDA is NOT an IFRS/IAS 1 measure.",
    "ROCE measures return on ALL capital employed (equity + net debt), not just shareholders' capital – that's RoE.",
    "ROCE IS affected by depreciation policy (through EBIT and through CE).",
    "Working capital needs = operating items only (inventories + receivables − payables), not all current assets minus all current liabilities.",
    "Margin is not the only lever – a higher CE turnover also lifts ROCE.",
    "Dividends do not reduce FCF to the firm; debt repayments reduce FCFE, not FCFF."
  ],
  reflections: [
    { q: "Why can two airlines with identical fleets report different operating profits – and how would an analyst fix that?", a: "Different <b>depreciation policies</b> (useful life 20 vs 23–25 years, residual 5% vs 15%) change depreciation, EBIT and asset values. The analyst restates one company to the peer's policy: adjust the asset base and depreciation, with the offsetting change in equity and deferred tax liability." },
    { q: "VW 2021: Automotive ROCE ≈ 11.2% vs Financial Services ≈ 2.1% (my definition). What drives the difference?", a: "Financial Services has a <b>higher NOPAT margin</b> (≈10.3% vs ≈5.0%) but a tiny <b>capital-employed turnover</b> (≈0.20 vs ≈2.25) because it needs a huge, debt-financed balance sheet (leasing and loan receivables). Turnover dominates → much lower ROCE. With WACC 6.2% vs 3.0% Automotive creates value (EVA > 0), FS destroys some on this definition – note FS's capital is mostly debt and a bank-like division is better judged on RoE." },
    { q: "Is EBITDA a good measure of cash generation?", a: "Only roughly. It ignores <b>taxes paid</b>, <b>working-capital</b> investment and <b>capex</b> (and since IFRS 16, lease payments). Operating cash flow and especially free cash flow are better indicators of cash available to capital providers." },
    { q: "How can management raise ROCE in the short run while destroying value?", a: "By cutting or deferring profitable investments (CE shrinks, ROCE rises), selling assets and leasing them back, squeezing suppliers… If projects earning more than WACC are skipped, EVA in the long run falls – value is destroyed." }
  ]
}
];
