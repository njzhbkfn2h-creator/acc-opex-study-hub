/* Parameterised question generators → unlimited calculation practice.
   Each gen() returns {q, ans, tol, unit, ex}. Numbers are fresh every time. */
window.AO = window.AO || {};
(function () {
  const r = (a, b, step = 1) => { const n = Math.round((b - a) / step); return +(a + step * Math.floor(Math.random() * (n + 1))).toFixed(6); };
  const f = (x, d = 0) => (+x).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const AF = (i, n) => (1 - Math.pow(1 + i, -n)) / i;
  AO.generators = [
    { id: "g-gw", t: "goodwill", name: "Goodwill from a PPA", gen() {
      const bv = r(200, 900, 10), fvd = r(0, 300, 10), pct = [60, 70, 75, 80, 100][r(0, 4)], prem = r(20, 250, 10);
      const fv = bv + fvd, price = Math.round(pct / 100 * fv + prem), gw = price - pct / 100 * fv;
      return { q: `P buys ${pct}% of S for ${f(price)}. S's book value of net assets is ${f(bv)}; fair-value step-ups on identifiable assets total ${f(fvd)}. Goodwill (partial goodwill method, NCI at share of net assets)?`, ans: gw, tol: 1, unit: "",
        ex: `FV of net assets = ${f(bv)} + ${f(fvd)} = ${f(fv)}; ${pct}% = ${f(pct / 100 * fv, 1)} → goodwill = ${f(price)} − ${f(pct / 100 * fv, 1)} = <b>${f(gw, 1)}</b>.` };
    }},
    { id: "g-nci", t: "nci", name: "NCI in the balance sheet", gen() {
      const pct = [55, 60, 65, 70, 75, 80, 90][r(0, 6)], e0 = r(100, 600, 10), ni = r(10, 150, 5), div = r(0, 1) ? 0 : Math.round(ni * r(0.2, 0.6, 0.1));
      const e1 = e0 + ni - div, nci = (100 - pct) / 100 * e1;
      return { q: `P acquired ${pct}% of S when S's equity (at fair value) was ${f(e0)}. This year S earned ${f(ni)} and paid dividends of ${f(div)}. NCI in the consolidated balance sheet at year end?`, ans: nci, tol: 0.6, unit: "",
        ex: `S's equity now = ${f(e0)} + ${f(ni)} − ${f(div)} = ${f(e1)} → NCI = ${100 - pct}% × ${f(e1)} = <b>${f(nci, 1)}</b>. NCI share of NI = ${f((100 - pct) / 100 * ni, 1)}.` };
    }},
    { id: "g-coni", t: "nci", name: "Consolidated NI – group share", gen() {
      const pct = [60, 70, 75, 80][r(0, 3)], nip = r(50, 500, 5), nis = r(20, 300, 5);
      const g = nip + pct / 100 * nis;
      return { q: `Parent's own net income ${f(nip)} (excluding any dividend from S); subsidiary S (owned ${pct}%) earns ${f(nis)}. No intra-group transactions. Consolidated net income attributable to owners of the parent?`, ans: g, tol: 0.6, unit: "",
        ex: `Consolidated NI = ${f(nip)} + 100% × ${f(nis)} = ${f(nip + nis)}; NCI = ${100 - pct}% × ${f(nis)} = ${f((100 - pct) / 100 * nis, 1)} → group share <b>${f(g, 1)}</b>.` };
    }},
    { id: "g-eqm", t: "equity-meth", name: "Equity method carrying amount", gen() {
      const pct = [20, 25, 30, 35, 40][r(0, 4)], e0 = r(100, 500, 10), cost = Math.round(pct / 100 * e0 + r(0, 30, 5)), ni = r(10, 120, 5), dv = r(0, 1) ? 0 : r(5, 40, 5);
      const ca = cost + pct / 100 * (ni - dv);
      return { q: `P buys ${pct}% of associate A for ${f(cost)} (A's equity ${f(e0)}). In year 1 A earns ${f(ni)} and pays total dividends of ${f(dv)}. Carrying amount of the investment at year end?`, ans: ca, tol: 0.3, unit: "",
        ex: `${f(cost)} + ${pct}% × ${f(ni)} − ${pct}% × ${f(dv)} = <b>${f(ca, 2)}</b>. Share of profit in P&L ${f(pct / 100 * ni, 2)}; dividends received reduce the investment, they are not income.${cost > pct / 100 * e0 ? ` Implicit goodwill inside the line: ${f(cost - pct / 100 * e0, 1)}.` : ""}` };
    }},
    { id: "g-imp", t: "impairment", name: "Impairment loss (FVLCS vs VIU)", gen() {
      const ca = r(100, 600, 10) * 1000, n = r(3, 6), cf = r(15, 120, 5) * 1000, i = r(5, 12, 1) / 100, fv = Math.round(ca * r(0.55, 1.05, 0.05) / 1000) * 1000, cts = r(0, 15, 5) * 1000;
      const viu = cf * AF(i, n), fvlcs = fv - cts, ra = Math.max(viu, fvlcs), loss = Math.max(0, ca - ra);
      return { q: `Machine: carrying amount €${f(ca)}, remaining life ${n} years, expected cash flows €${f(cf)} p.a. (year end), pre-tax discount rate ${f(i * 100)}%. Fair value €${f(fv)}, costs to sell €${f(cts)}. Impairment loss (0 if none)?`, ans: loss, tol: Math.max(50, loss * 0.005), unit: "€",
        ex: `VIU = ${f(cf)} × AF(${f(i * 100)}%, ${n}) = ${f(cf)} × ${AF(i, n).toFixed(4)} = ${f(viu)}; FVLCS = ${f(fvlcs)}; RA = max = ${f(ra)} → loss = ${loss ? f(ca) + " − " + f(ra) + " = <b>" + f(loss) + "</b>" : "<b>0</b> (RA ≥ CA)"}.` };
    }},
    { id: "g-rev", t: "impairment", name: "Reversal of an impairment", gen() {
      const cost = r(200, 800, 20) * 1000, life = r(5, 10), y = r(1, 2), lossFrac = r(0.15, 0.35, 0.05);
      const dep0 = cost / life, caN = cost - y * dep0, ra1 = Math.round(caN * (1 - lossFrac) / 1000) * 1000;
      const rem = life - y, dep1 = ra1 / rem, k = r(1, 2), caNow = ra1 - k * dep1, capAmt = cost - (y + k) * dep0;
      const newRa = Math.round(caNow * r(1.1, 1.6, 0.1) / 1000) * 1000, rev = Math.max(0, Math.min(newRa, capAmt) - caNow);
      return { q: `Asset cost €${f(cost)}, straight-line over ${life} years. After ${y} year(s) it was impaired to €${f(ra1)} and then depreciated over the remaining ${rem} years. ${k} year(s) later its recoverable amount is re-estimated at €${f(newRa)}. Reversal of impairment loss?`, ans: rev, tol: 2, unit: "€",
        ex: `Current CA = ${f(ra1)} − ${k} × ${f(dep1)} = ${f(caNow)}. Cap = CA without impairment = ${f(cost)} − ${y + k} × ${f(dep0)} = ${f(capAmt)}. Reversal = min(${f(newRa)}, ${f(capAmt)}) − ${f(caNow)} = <b>${f(rev)}</b>.` };
    }},
    { id: "g-cgu", t: "cgu", name: "CGU loss allocation", gen() {
      const gw = r(50, 400, 10) * 1000, a = r(200, 900, 10) * 1000, b = r(200, 900, 10) * 1000, tot = gw + a + b;
      const ra = Math.round(tot * r(0.55, 0.95, 0.05) / 1000) * 1000, loss = tot - ra, rest = Math.max(0, loss - gw), aCut = rest * a / (a + b);
      return { q: `CGU: goodwill €${f(gw)}, building €${f(a)}, machinery €${f(b)}. Recoverable amount of the CGU €${f(ra)}; no individual recoverable amounts known. Carrying amount of the BUILDING after the impairment?`, ans: a - aCut, tol: 2, unit: "€",
        ex: `Loss = ${f(tot)} − ${f(ra)} = ${f(loss)}. Goodwill first: −${f(Math.min(gw, loss))}. ${rest ? `Remaining ${f(rest)} pro rata: building ${f(rest)} × ${f(a)}/${f(a + b)} = ${f(aCut)} → <b>${f(a - aCut)}</b>.` : `Nothing left for other assets → building stays <b>${f(a)}</b>.`}` };
    }},
    { id: "g-uop", t: "ppe", name: "Units-of-production depreciation", gen() {
      const cost = r(200, 900, 10) * 1000, rv = Math.round(cost * r(0, 0.3, 0.05) / 1000) * 1000, u = [r(20, 80, 5), r(80, 200, 10), r(80, 200, 10), r(30, 120, 10)], tot = u.reduce((a, b) => a + b, 0), yr = r(0, 3);
      const d = (cost - rv) * u[yr] / tot;
      return { q: `Machine cost €${f(cost)}, residual value €${f(rv)}. Expected output (thousand units): ${u.map((x, i) => "year " + (i + 1) + ": " + x).join(", ")}. Depreciation in year ${yr + 1}?`, ans: d, tol: 2, unit: "€",
        ex: `(${f(cost)} − ${f(rv)}) × ${u[yr]}/${tot} = <b>${f(d)}</b>.` };
    }},
    { id: "g-comp", t: "ppe", name: "Component depreciation", gen() {
      const cost = r(2, 12) * 1e6, life = [25, 30, 40][r(0, 2)], cc = r(0.5, 2, 0.25) * 1e6, cl = [10, 12, 15, 20][r(0, 3)];
      const d = (cost - cc) / life + cc / cl;
      return { q: `Building bought for €${f(cost)}, useful life ${life} years. A significant component (roof/lifts) costing €${f(cc)} must be replaced after ${cl} years. Annual depreciation (no residual values)?`, ans: d, tol: 2, unit: "€",
        ex: `Structure (${f(cost)} − ${f(cc)})/${life} = ${f((cost - cc) / life)}; component ${f(cc)}/${cl} = ${f(cc / cl)} → <b>${f(d)}</b>.` };
    }},
    { id: "g-lease-liab", t: "lease-acc", name: "Lease liability & ROU asset", gen() {
      const p = r(5, 80) * 1000, n = r(3, 12), i = r(3, 9, 0.5) / 100, adv = r(0, 1), idc = r(0, 1) ? r(1, 10) * 1000 : 0, inc = idc && r(0, 1) ? r(1, Math.max(1, idc / 1000)) * 1000 : 0;
      const nFut = adv ? n - 1 : n, liab = p * AF(i, nFut), rou = liab + (adv ? p : 0) + idc - inc;
      return { q: `Lease of ${n} annual payments of €${f(p)}${adv ? ", the first one paid at commencement, the others at year ends" : ", paid at each year end"}; rate ${f(i * 100, 1)}%. Initial direct costs €${f(idc)}, lease incentive received €${f(inc)}. Right-of-use asset at commencement?`, ans: rou, tol: Math.max(5, rou * 0.002), unit: "€",
        ex: `Liability = PV of the ${nFut} future payments = ${f(p)} × ${AF(i, nFut).toFixed(4)} = ${f(liab)}. ROU = ${f(liab)}${adv ? " + " + f(p) + " (paid at commencement)" : ""} + ${f(idc)} − ${f(inc)} = <b>${f(rou)}</b>.` };
    }},
    { id: "g-lease-int", t: "lease-acc", name: "Lease: year-1 P&L charge", gen() {
      const p = r(5, 60) * 1000, n = r(3, 10), i = r(3, 9, 0.5) / 100, life = n + r(0, 10);
      const liab = p * AF(i, n), int = liab * i, dep = liab / Math.min(n, life);
      return { q: `Lease: ${n} payments of €${f(p)} at each year end, rate ${f(i * 100, 1)}%, no other costs; asset's useful life ${life} years, no ownership transfer. Total expense in P&L in year 1 (depreciation + interest)?`, ans: int + dep, tol: Math.max(5, (int + dep) * 0.002), unit: "€",
        ex: `Liability = ROU = ${f(p)} × ${AF(i, n).toFixed(4)} = ${f(liab)}. Depreciation ${f(liab)}/${Math.min(n, life)} = ${f(dep)}; interest ${f(i * 100, 1)}% × ${f(liab)} = ${f(int)} → <b>${f(int + dep)}</b> (vs cash paid ${f(p)} – front-loaded).` };
    }},
    { id: "g-eir", t: "amortized", name: "Bond: interest expense at EIR", gen() {
      const face = 1000, c = r(2, 7, 0.5) / 100, n = r(3, 8), ei = c + r(0.5, 3, 0.5) / 100;
      const price = Math.round(face * c * AF(ei, n) + face * Math.pow(1 + ei, -n));
      // recompute exact EIR for the rounded price
      let lo = 0.0001, hi = 0.3; for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; (face * c * AF(m, n) + face * Math.pow(1 + m, -n) > price) ? lo = m : hi = m; }
      const e = lo, i1 = price * e, ca1 = price + i1 - face * c;
      return { q: `A bond with face value 1,000, annual coupon ${f(c * 100, 1)}% and ${n} years to maturity is issued for ${f(price)} (EIR ≈ ${f(e * 100, 2)}%). Carrying amount at the end of year 1 (amortised cost)?`, ans: ca1, tol: 0.6, unit: "",
        ex: `Interest expense = ${f(e * 100, 2)}% × ${f(price)} = ${f(i1, 2)}; coupon ${f(face * c, 2)} → CA = ${f(price)} + ${f(i1, 2)} − ${f(face * c, 2)} = <b>${f(ca1, 2)}</b>.` };
    }},
    { id: "g-conv", t: "hybrid", name: "Convertible bond split", gen() {
      const face = r(10, 100, 5) * 1e6, c = r(0, 3, 0.5) / 100, m = c + r(2, 5, 0.5) / 100, n = r(3, 7);
      const liab = face * c * AF(m, n) + face * Math.pow(1 + m, -n), eq = face - liab;
      return { q: `A convertible bond is issued at par €${f(face)}, coupon ${f(c * 100, 1)}% p.a., ${n} years. Similar debt without conversion option yields ${f(m * 100, 1)}%. Equity component at issue?`, ans: eq, tol: Math.max(500, eq * 0.003), unit: "€",
        ex: `Liability = PV at ${f(m * 100, 1)}% = ${f(face * c)} × ${AF(m, n).toFixed(4)} + ${f(face)} × ${Math.pow(1 + m, -n).toFixed(4)} = ${f(liab)}. Equity = ${f(face)} − ${f(liab)} = <b>${f(eq)}</b>.` };
    }},
    { id: "g-shares", t: "equity-acc", name: "Share issue with costs", gen() {
      const n = r(1, 50) * 1000, par = [1, 2, 5, 10][r(0, 3)], pr = par + r(1, 40), cost = Math.round(n * pr * r(0.01, 0.04, 0.01));
      const sp = n * (pr - par) - cost;
      return { q: `${f(n)} new shares, par €${par}, issued at €${pr} for cash. Direct issue costs (underwriting, legal) €${f(cost)}. Increase in share premium?`, ans: sp, tol: 1, unit: "€",
        ex: `Share capital ${f(n)} × ${par} = ${f(n * par)}; premium ${f(n)} × (${pr} − ${par}) = ${f(n * (pr - par))} − issue costs ${f(cost)} = <b>${f(sp)}</b>. Costs are not expensed.` };
    }},
    { id: "g-ts", t: "equity-acc", name: "Treasury share resale", gen() {
      const nb = r(5, 50) * 1000, pb = r(8, 60), ns = r(1, nb / 1000) * 1000, ps = pb + r(-6, 12);
      const d = ns * (ps - pb);
      return { q: `A company bought back ${f(nb)} own shares at €${pb}. It now resells ${f(ns)} of them at €${ps}. Effect on share premium (negative if it decreases)?`, ans: d, tol: 1, unit: "€",
        ex: `Treasury shares are reduced at cost: ${f(ns)} × ${pb} = ${f(ns * pb)}; cash ${f(ns * ps)} → difference <b>${f(d)}</b> to share premium (a shortfall beyond available premium would go to retained earnings). Never P&L.` };
    }},
    { id: "g-roce", t: "roce", name: "ROCE after tax", gen() {
      const s = r(500, 5000, 50), m = r(0.04, 0.2, 0.01), ebit = Math.round(s * m), t = r(20, 32) / 100, eq = r(200, 3000, 50), nd = r(-100, 2000, 50);
      const ce = eq + nd, roce = ebit * (1 - t) / ce * 100;
      return { q: `Sales ${f(s)}, EBIT ${f(ebit)}, tax rate ${f(t * 100)}%, equity ${f(eq)}, financial debt ${f(nd + 150)}, cash 150. ROCE after tax (% on year-end capital employed)?`, ans: roce, tol: 0.05, unit: "%",
        ex: `NOPAT = ${f(ebit)} × (1 − ${t}) = ${f(ebit * (1 - t), 1)}; CE = ${f(eq)} + ${f(nd + 150)} − 150 = ${f(ce)} → ROCE = <b>${roce.toFixed(2)}%</b> = margin ${(ebit * (1 - t) / s * 100).toFixed(2)}% × turnover ${(s / ce).toFixed(3)}.` };
    }},
    { id: "g-dupont", t: "roce", name: "DuPont: CE turnover", gen() {
      const s = r(1000, 20000, 100), ce = r(500, 15000, 100);
      return { q: `Sales ${f(s)}, average capital employed ${f(ce)}. Capital employed turnover (sales / CE)?`, ans: s / ce, tol: 0.005, unit: "×",
        ex: `${f(s)} / ${f(ce)} = <b>${(s / ce).toFixed(3)}</b>. ROCE = NOPAT margin × CE turnover.` };
    }},
    { id: "g-eva", t: "eva", name: "EVA", gen() {
      const ce = r(500, 20000, 100), roce = r(2, 18, 0.5), w = r(5, 10, 0.5);
      const eva = (roce - w) / 100 * ce;
      return { q: `Capital employed ${f(ce)}, ROCE ${roce}%, WACC ${w}%. EVA (in currency units)?`, ans: eva, tol: 0.6, unit: "",
        ex: `(${roce}% − ${w}%) × ${f(ce)} = <b>${f(eva, 1)}</b> → ${eva >= 0 ? "value created" : "value destroyed"}. Equivalent: NOPAT ${f(roce / 100 * ce, 1)} − ${w}% × ${f(ce)}.` };
    }},
    { id: "g-fcf", t: "fcf", name: "FCFF (valuation form)", gen() {
      const ebit = r(100, 2000, 10), t = r(20, 32) / 100, da = r(20, 600, 10), capex = r(30, 800, 10), dwc = r(-100, 200, 10);
      const fcf = ebit * (1 - t) + da - capex - dwc;
      return { q: `EBIT ${f(ebit)}, tax rate ${f(t * 100)}%, depreciation & amortisation ${f(da)}, capex ${f(capex)}, increase in working capital needs ${f(dwc)}${dwc < 0 ? " (i.e. a decrease)" : ""}. Free cash flow to the firm?`, ans: fcf, tol: 0.6, unit: "",
        ex: `${f(ebit)} × (1 − ${t}) + ${f(da)} − ${f(capex)} − (${f(dwc)}) = <b>${f(fcf, 1)}</b>.` };
    }},
    { id: "g-fcfe", t: "fcf", name: "FCF to equity", gen() {
      const fcff = r(-100, 1500, 10), nb = r(-300, 400, 10), int = r(10, 150, 5), t = r(20, 32) / 100;
      const fcfe = fcff + nb - int * (1 - t);
      return { q: `FCF to the firm ${f(fcff)}; new borrowing minus repayments ${f(nb)}; financial expenses ${f(int)}; tax rate ${f(t * 100)}%. Free cash flow to equity?`, ans: fcfe, tol: 0.6, unit: "",
        ex: `${f(fcff)} + (${f(nb)}) − ${f(int)} × (1 − ${t}) = <b>${f(fcfe, 1)}</b>.` };
    }},
    { id: "g-ebitda", t: "kpi", name: "EBITDA & leverage", gen() {
      const op = r(50, 900, 10), da = r(20, 400, 10), nd = r(100, 4000, 50);
      return { q: `Operating profit ${f(op)}, depreciation & amortisation ${f(da)}, net financial debt ${f(nd)}. Net debt / EBITDA?`, ans: nd / (op + da), tol: 0.01, unit: "×",
        ex: `EBITDA = ${f(op)} + ${f(da)} = ${f(op + da)} → ${f(nd)} / ${f(op + da)} = <b>${(nd / (op + da)).toFixed(2)}×</b>.` };
    }},
    { id: "g-func", t: "fs-is", name: "By nature → cost of sales", gen() {
      const rm = r(1000, 9000, 100), op = r(500, 3000, 50), opP = r(0.2, 0.6, 0.1), emp = r(1000, 6000, 100), empP = r(0.4, 0.8, 0.1), dep = r(200, 1500, 50), depP = r(0.6, 0.95, 0.05);
      const cos = rm + op * opP + emp * empP + dep * depP;
      return { q: `Convert to 'by function'. Raw materials ${f(rm)} (all production); other purchases ${f(op)} (${Math.round(opP * 100)}% production); employee costs ${f(emp)} (${Math.round(empP * 100)}% production); depreciation ${f(dep)} (${Math.round(depP * 100)}% production); the rest is SG&A. Cost of sales?`, ans: cos, tol: 1, unit: "",
        ex: `${f(rm)} + ${f(op * opP)} + ${f(emp * empP)} + ${f(dep * depP)} = <b>${f(cos)}</b>.` };
    }}
  ];
})();
