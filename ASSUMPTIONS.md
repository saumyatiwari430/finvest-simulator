# FinVest Pro — Modeling Assumptions & Data Provenance

## 1. Non-Advisory Scope
This application is an educational portfolio simulator, not SEBI-registered investment advice.

## 2. Goal-Mode SIP Solver (Flat-Rate, Step-Up Locked Off)
- **Solver Behavior:** The Goal-mode SIP solver is **flat-rate** (not step-up aware). When `GOAL` mode is active, annual step-up compounding is intentionally disabled in the projection so the terminal corpus stays aligned with the selected target goal rather than overshooting.
- **Annuity-Due Formula:**
  $$\text{PMT} = \frac{\text{Goal}}{\left(\frac{(1 + i)^n - 1}{i}\right)(1 + i)}$$
  where $i = \frac{r}{12}$ is the monthly rate and $n = \text{years} \times 12$.
- **Rounding Note:** Display values round to the nearest integer (`Math.round`), so minor differences between `PMT * n` and displayed corpus are rounding artifacts.

## 3. Return, Scenario Spreads & Risk Score
- **Additive Scenario Spreads:** `BASE` uses asset CAGR; `BULL` adds `+3.5% p.a.`; `CRASH` subtracts `-4.0% p.a.` and applies a `-20%` terminal shock.
- **Inflation Adjustment:** Simplified real-rate approximation (`realRate = nominalRate - inflationRate`) when enabled.
- **Risk vs. Diversification Score:** Risk is bucketed by expected return (`High` at `>= 16%`, `Moderate` at `11–15.9%`, `Low` otherwise). The diversification pill reflects scenario/horizon breadth and is capped at `72/100` in `High` risk mode so it does not imply zero volatility.

## 4. Portfolio P&L & Fee Basis
- `Gross P&L = (Quantity * Current Price) - (Quantity * Avg Buy Price)`
- `Est. Fee Basis = 0.15%` of cost basis (`Quantity * Avg Buy Price`), representing an illustrative brokerage + STT + DP allowance.
- `Net (Fee-Adj.) P&L = Gross P&L - Sum(Est. Fee)`.

## 5. Data Provenance & Fallback
- CoinGecko `/simple/price` is used for Bitcoin (INR) reference pricing (`3500ms` timeout, schema validation).
- Verified responses are labeled `Bitcoin (Ref)`; fallback states are labeled `Bitcoin (Demo Feed)`.
- Equity and mutual fund quotes are simulated/reference data, not a live NSE/BSE feed.

## 6. Currency Conversion
- `USD` display uses a fixed demo rate (`1 USD = 84 INR`).