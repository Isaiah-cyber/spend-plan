'use client';

import { useState, useEffect } from 'react';
import styles from './spend-plan.module.css';

export const dynamic = 'force-dynamic';

// ─── Types ───────────────────────────────────────────────────────────────
interface IncomeRow { id: number; source: string; gross: string; net: string; }
interface SavingsRow { id: number; type: string; amount: string; balance: string; }
interface FixedRow { id: number; type: string; amount: string; dueDate: string; paid: boolean; }
interface VariableRow { id: number; type: string; amount: string; paid: boolean; }
interface AllowanceRow { id: number; person: string; amount: string; frequency: string; }
interface DebtRow { id: number; type: string; amount: string; interest: string; balance: string; dueDate: string; notes: string; }
interface AnnualRow { id: number; amount: string; dueDate: string; }
interface MonthData {
  date: string; name: string; contact: string;
  income: IncomeRow[]; savings: SavingsRow[];
  fixed: FixedRow[]; variable: VariableRow[];
  allowances: AllowanceRow[]; debts: DebtRow[];
  annual: AnnualRow[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────
function fmt(n: number) { return '$' + n.toFixed(2); }
function parseNum(s: string) { return parseFloat(s.replace(/[^0-9.-]/g, '')) || 0; }
function monthKey(month: string) { return 'sp_' + month; }

function emptyMonth(monthStr: string): MonthData {
  return {
    date: monthStr, name: 'Isaiah', contact: '',
    income: [
      { id: 1, source: 'Military Pay (Monthly Total)', gross: '3182.06', net: '1915.11' },
      { id: 2, source: '', gross: '', net: '' },
      { id: 3, source: '', gross: '', net: '' },
      { id: 4, source: '', gross: '', net: '' },
    ],
    savings: [
      { id: 1, type: 'Savings', amount: '200.00', balance: '1500.00' },
      { id: 2, type: '', amount: '', balance: '' },
      { id: 3, type: '', amount: '', balance: '' },
      { id: 4, type: '', amount: '', balance: '' },
      { id: 5, type: '', amount: '', balance: '' },
    ],
    fixed: [
      { id: 1, type: 'Cell Phone', amount: '50.00', dueDate: '1st', paid: false },
      { id: 2, type: 'Internet', amount: '65.00', dueDate: '25th', paid: false },
      { id: 3, type: 'Motorcycle Insurance', amount: '37.45', dueDate: '26th', paid: false },
      { id: 4, type: 'Adobe', amount: '27.05', dueDate: '11th', paid: false },
      { id: 5, type: 'Apple', amount: '5.40', dueDate: '22nd', paid: false },
      { id: 6, type: 'Renter\u2019s Insurance', amount: '27.39', dueDate: '26th', paid: false },
      { id: 7, type: 'Google Sub', amount: '2.12', dueDate: '3rd', paid: false },
      { id: 8, type: 'Amazon Prime', amount: '8.11', dueDate: '22nd', paid: false },
      { id: 9, type: 'PlayStation', amount: '10.81', dueDate: '23rd', paid: false },
      { id: 10, type: '', amount: '', dueDate: '', paid: false },
      { id: 11, type: '', amount: '', dueDate: '', paid: false },
      { id: 12, type: '', amount: '', dueDate: '', paid: false },
      { id: 13, type: '', amount: '', dueDate: '', paid: false },
      { id: 14, type: '', amount: '', dueDate: '', paid: false },
      { id: 15, type: '', amount: '', dueDate: '', paid: false },
    ],
    variable: [
      { id: 1, type: 'Grocery', amount: '200.00', paid: false },
      { id: 2, type: 'Dining Out', amount: '60.00', paid: false },
      { id: 3, type: 'Retail', amount: '75.00', paid: false },
      { id: 4, type: 'Haircuts', amount: '60.00', paid: false },
      { id: 5, type: 'Entertainment', amount: '100.00', paid: false },
      { id: 6, type: 'Girlfriend', amount: '65.00', paid: false },
      { id: 7, type: 'Motorcycle Gas', amount: '30.00', paid: false },
      { id: 8, type: 'Car Gas', amount: '110.00', paid: false },
      { id: 9, type: 'Auto Insurance', amount: '120.00', paid: false },
      { id: 10, type: 'Maintenance', amount: '20.00', paid: false },
      { id: 11, type: '', amount: '', paid: false },
      { id: 12, type: '', amount: '', paid: false },
      { id: 13, type: '', amount: '', paid: false },
      { id: 14, type: '', amount: '', paid: false },
      { id: 15, type: '', amount: '', paid: false },
    ],
    allowances: [
      { id: 1, person: 'Isaiah', amount: '40.00', frequency: 'Weekly' },
      { id: 2, person: '', amount: '', frequency: '' },
      { id: 3, person: '', amount: '', frequency: '' },
      { id: 4, person: '', amount: '', frequency: '' },
    ],
    debts: [
      { id: 1, type: 'Personal Loan', amount: '132.57', interest: '11.00', balance: '5522.05', dueDate: '12th', notes: 'Motorcycle Loan' },
      { id: 2, type: 'Auto Loan', amount: '250.00', interest: '6.00', balance: '13500.00', dueDate: 'N/A', notes: '' },
      { id: 3, type: '', amount: '', interest: '', balance: '', dueDate: '', notes: '' },
      { id: 4, type: '', amount: '', interest: '', balance: '', dueDate: '', notes: '' },
      { id: 5, type: '', amount: '', interest: '', balance: '', dueDate: '', notes: '' },
      { id: 6, type: '', amount: '', interest: '', balance: '', dueDate: '', notes: '' },
      { id: 7, type: '', amount: '', interest: '', balance: '', dueDate: '', notes: '' },
      { id: 8, type: '', amount: '', interest: '', balance: '', dueDate: '', notes: '' },
    ],
    annual: [
      { id: 1, amount: '27.00', dueDate: '' },
      { id: 2, amount: '', dueDate: '' },
      { id: 3, amount: '', dueDate: '' },
      { id: 4, amount: '', dueDate: '' },
      { id: 5, amount: '', dueDate: '' },
      { id: 6, amount: '', dueDate: '' },
      { id: 7, amount: '', dueDate: '' },
      { id: 8, amount: '', dueDate: '' },
    ],
  };
}

function loadMonth(month: string): MonthData {
  if (typeof window === 'undefined') return emptyMonth(month);
  try {
    const raw = localStorage.getItem(monthKey(month));
    return raw ? JSON.parse(raw) : emptyMonth(month);
  } catch { return emptyMonth(month); }
}

function doSave(month: string, d: MonthData) {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(monthKey(month), JSON.stringify(d)); } catch {}
}

function updateRow<T extends { id: number }>(arr: T[], id: number, patch: Partial<T>): T[] {
  return arr.map(r => (r as any).id === id ? { ...r, ...patch } as T : r);
}

// ─── Component ──────────────────────────────────────────────────────────
export default function SpendPlanPage() {
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const [monthLabel, setMonthLabel] = useState(thisMonth);
  const [data, setData] = useState<MonthData>(() => emptyMonth(thisMonth));
  const [saved, setSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Load saved data after mount
  useEffect(() => {
    const saved = loadMonth(thisMonth);
    setData(saved);
    setLoaded(true);
  }, []);

  // Save whenever month changes
  useEffect(() => {
    if (!loaded) return;
    doSave(monthLabel, data);
    setSaved(true);
    const t = setTimeout(() => setSaved(false), 1500);
    return () => clearTimeout(t);
  }, [data, monthLabel, loaded]);

  const clearMonth = () => {
    if (typeof window !== 'undefined' && !confirm('Clear all entries for this month?')) return;
    const fresh = emptyMonth(monthLabel);
    setData(fresh);
  };

  // ─── Computations ───────────────────────────────────────────────────
  const totalNet = data.income.reduce((s, r) => s + parseNum(r.net), 0);
  const totalFixed = data.fixed.reduce((s, r) =>
    r.type && !r.type.includes('PlayStation') ? s + parseNum(r.amount) : s, 0);
  const totalVariable = data.variable.reduce((s, r) => r.type ? s + parseNum(r.amount) : s, 0);
  const totalAllowances = data.allowances.reduce((s, r) =>
    r.amount ? s + parseNum(r.amount) * (r.frequency === 'Weekly' ? 4 : 1) : s, 0);
  const totalDebts = data.debts.reduce((s, r) => r.type ? s + parseNum(r.amount) : s, 0);
  const totalSavings = data.savings.reduce((s, r) => r.amount ? s + parseNum(r.amount) : s, 0);
  const totalAnnual = data.annual.reduce((s, r) => r.amount ? s + parseNum(r.amount) / 12 : s, 0);

  const totalExpenses = totalFixed + totalVariable + totalAllowances + totalDebts + totalAnnual;
  const undecided = totalNet - totalExpenses - totalSavings;
  const totalBalanceSavings = data.savings.reduce((s, r) => s + parseNum(r.balance), 0);
  const totalBalanceDebts = data.debts.reduce((s, r) => s + parseNum(r.balance), 0);
  const avgPct = totalNet > 0 ? ((totalSavings / totalNet) * 100).toFixed(2) : '0.00';

  const suggestedLiving = totalNet * 0.70;
  const suggestedDebts = totalNet * 0.20;
  const suggestedSavingsAmt = totalNet * 0.10;
  const currentLiving = totalFixed + totalVariable;

  // ─── Row update helper ───────────────────────────────────────────────
  function setIncome(id: number, field: string, val: string) {
    setData(d => ({ ...d, income: updateRow(d.income, id, { [field]: val }) }));
  }
  function setSavings(id: number, field: string, val: string) {
    setData(d => ({ ...d, savings: updateRow(d.savings, id, { [field]: val }) }));
  }
  function setFixed(id: number, field: string, val: any) {
    setData(d => ({ ...d, fixed: updateRow(d.fixed, id, { [field]: val }) }));
  }
  function setVariable(id: number, field: string, val: any) {
    setData(d => ({ ...d, variable: updateRow(d.variable, id, { [field]: val }) }));
  }
  function setAllowance(id: number, field: string, val: string) {
    setData(d => ({ ...d, allowances: updateRow(d.allowances, id, { [field]: val }) }));
  }
  function setDebt(id: number, field: string, val: string) {
    setData(d => ({ ...d, debts: updateRow(d.debts, id, { [field]: val }) }));
  }
  function setAnnual(id: number, field: string, val: string) {
    setData(d => ({ ...d, annual: updateRow(d.annual, id, { [field]: val }) }));
  }

  function changeMonth(delta: number) {
    const [y, m] = monthLabel.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    const nm = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    setMonthLabel(nm);
    setData(loadMonth(nm));
  }

  const monthDisplay = (() => {
    const [y, m] = monthLabel.split('-').map(Number);
    return new Date(y, m - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  })();

  const num = (val: string) =>
    <input className={styles.numInput} value={val} placeholder='0.00'
      onChange={e => {}} />;

  return (
    <div className={styles.page}>
      {/* Top bar */}
      <div className={styles.topBar}>
        <div className={styles.monthNav}>
          <button className={styles.navBtn} onClick={() => changeMonth(-1)}>{'<'}</button>
          <span className={styles.monthLabel}>{monthDisplay}</span>
          <button className={styles.navBtn} onClick={() => changeMonth(1)}>{'>'}</button>
          <button className={styles.todayBtn} onClick={() => { setMonthLabel(thisMonth); setData(loadMonth(thisMonth)); }}>Today</button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {saved && <span className={styles.savedBadge}>✓ Saved</span>}
          <button className={styles.clearBtn} onClick={clearMonth} style={{ margin: 0, width: 'auto', padding: '6px 14px', fontSize: 13 }}>Clear</button>
        </div>
      </div>

      {/* Banner */}
      <div className={styles.banner}>
        <h1 className={styles.bannerTitle}>SPEND PLAN</h1>
        <div className={styles.bannerMeta}>
          <span>Date: <input className={styles.metaInput} value={data.date}
            onChange={e => setData(d => ({ ...d, date: e.target.value }))}
            placeholder='YYYY-MM-DD' /></span>
          <span>Name: <input className={styles.metaInput} value={data.name}
            onChange={e => setData(d => ({ ...d, name: e.target.value }))}
            placeholder='Your name' /></span>
          <span>Contact: <input className={styles.metaInput} value={data.contact}
            onChange={e => setData(d => ({ ...d, contact: e.target.value }))}
            placeholder='Phone / Email' /></span>
        </div>
      </div>

      {/* Main grid */}
      <div className={styles.layout}>
        {/* Left column */}
        <div className={styles.leftCol}>
          {/* INCOME */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>INCOME</div>
            <table className={styles.table}>
              <thead><tr><th>Source</th><th>Gross</th><th>Net</th></tr></thead>
              <tbody>
                {data.income.map(r => (
                  <tr key={r.id}>
                    <td><input className={styles.textInput} value={r.source} onChange={e => setIncome(r.id, 'source', e.target.value)} placeholder='Select One' /></td>
                    <td><input className={styles.numInput} value={r.gross} placeholder='0.00' onChange={e => setIncome(r.id, 'gross', e.target.value)} /></td>
                    <td><input className={styles.numInput} value={r.net} placeholder='0.00' onChange={e => setIncome(r.id, 'net', e.target.value)} /></td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><td colSpan={2} className={styles.totalLabel}>Total Net</td><td className={styles.totalCell}>{fmt(totalNet)}</td></tr></tfoot>
            </table>
          </div>

          {/* SAVINGS */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>SAVINGS / INVESTING</div>
            <table className={styles.table}>
              <thead><tr><th>Type</th><th>Amount</th><th>Balance</th></tr></thead>
              <tbody>
                {data.savings.map(r => (
                  <tr key={r.id}>
                    <td><input className={styles.textInput} value={r.type} onChange={e => setSavings(r.id, 'type', e.target.value)} placeholder='Select One' /></td>
                    <td><input className={styles.numInput} value={r.amount} placeholder='0.00' onChange={e => setSavings(r.id, 'amount', e.target.value)} /></td>
                    <td><input className={styles.numInput} value={r.balance} placeholder='0.00' onChange={e => setSavings(r.id, 'balance', e.target.value)} /></td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><td className={styles.totalLabel}>Total Savings</td><td colSpan={2} className={styles.totalCell}>{fmt(totalSavings)}</td></tr></tfoot>
            </table>
          </div>

          {/* FIXED EXPENSES */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>FIXED EXPENSES</div>
            <table className={styles.table}>
              <thead><tr><th>☑</th><th>Type</th><th>Amount</th><th>Due</th></tr></thead>
              <tbody>
                {data.fixed.map(r => {
                  const struck = r.type.toLowerCase().includes('playstation');
                  return (
                    <tr key={r.id} className={struck ? styles.struckRow : ''}>
                      <td><input type='checkbox' checked={r.paid} onChange={e => setFixed(r.id, 'paid', e.target.checked)} /></td>
                      <td><input className={styles.textInput} value={r.type} onChange={e => setFixed(r.id, 'type', e.target.value)} placeholder='Expense type' /></td>
                      <td><input className={styles.numInput} value={r.amount} placeholder='0.00' onChange={e => setFixed(r.id, 'amount', e.target.value)} /></td>
                      <td><input className={styles.textInput} value={r.dueDate} onChange={e => setFixed(r.id, 'dueDate', e.target.value)} placeholder='1st' style={{ width: 44 }} /></td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot><tr><td colSpan={2} className={styles.totalLabel}>Total Fixed</td><td colSpan={2} className={styles.totalCell}>{fmt(totalFixed)}</td></tr></tfoot>
            </table>
          </div>
        </div>

        {/* Right column */}
        <div className={styles.rightCol}>
          {/* Rule table */}
          <div className={styles.section}>
            <table className={`${styles.table} ${styles.ruleTable}`}>
              <thead><tr className={styles.goldHeader}><th></th><th>Living Expense</th><th>Debts</th><th>Savings</th></tr></thead>
              <tbody>
                <tr><td className={styles.ruleLabel}>Rule =</td><td>70</td><td>20</td><td>10</td></tr>
                <tr><td className={styles.ruleLabel}>Suggested =</td><td>{fmt(suggestedLiving)}</td><td>{fmt(suggestedDebts)}</td><td>{fmt(suggestedSavingsAmt)}</td></tr>
                <tr><td className={styles.ruleLabel}>Current =</td><td>{fmt(currentLiving)}</td><td>{fmt(totalDebts)}</td><td>{fmt(totalSavings)}</td></tr>
              </tbody>
            </table>
          </div>

          {/* SUMMARY */}
          <div className={styles.summaryBox}>
            <div className={styles.summaryHeader}>SUMMARY</div>
            <div className={styles.summaryBody}>
              <div className={styles.summaryRow}><span>Income</span><span>{fmt(totalNet)}</span></div>
              <div className={styles.summaryRow}><span>Expenses</span><span>{fmt(totalExpenses)}</span></div>
              <div className={styles.summaryRow}><span>Savings</span><span>{fmt(totalSavings)}</span></div>
              <div className={`${styles.summaryRow} ${undecided < 0 ? styles.negative : ''}`}><span>Undecided</span><span>{fmt(undecided)}</span></div>
              <div className={styles.balanceBox}>
                <div className={styles.balanceBoxHeader}>Total Balances</div>
                <div className={styles.summaryRow}><span>Savings</span><span>{fmt(totalBalanceSavings)}</span></div>
                <div className={styles.summaryRow}><span>Debts</span><span>{fmt(totalBalanceDebts)}</span></div>
                <div className={styles.summaryRow}><span>Avg. %</span><span>{avgPct}%</span></div>
              </div>
            </div>
          </div>

          {/* ALLOWANCES */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>ALLOWANCES</div>
            <table className={styles.table}>
              <thead><tr><th>Person</th><th>Amount</th><th>Frequency</th></tr></thead>
              <tbody>
                {data.allowances.map(r => (
                  <tr key={r.id}>
                    <td><input className={styles.textInput} value={r.person} onChange={e => setAllowance(r.id, 'person', e.target.value)} placeholder='Name' /></td>
                    <td><input className={styles.numInput} value={r.amount} placeholder='0.00' onChange={e => setAllowance(r.id, 'amount', e.target.value)} /></td>
                    <td><select className={styles.selectInput} value={r.frequency} onChange={e => setAllowance(r.id, 'frequency', e.target.value)}>
                      <option value=''>Select</option><option>Weekly</option><option>Monthly</option><option>Biweekly</option>
                    </select></td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><td className={styles.totalLabel}>Monthly Total</td><td colSpan={2} className={styles.totalCell}>{fmt(totalAllowances)}</td></tr></tfoot>
            </table>
          </div>

          {/* VARIABLE */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>VARIABLE EXPENSES</div>
            <table className={styles.table}>
              <thead><tr><th>☑</th><th>Type</th><th>Amount</th></tr></thead>
              <tbody>
                {data.variable.map(r => (
                  <tr key={r.id}>
                    <td><input type='checkbox' checked={r.paid} onChange={e => setVariable(r.id, 'paid', e.target.checked)} /></td>
                    <td><input className={styles.textInput} value={r.type} onChange={e => setVariable(r.id, 'type', e.target.value)} placeholder='Expense type' /></td>
                    <td><input className={styles.numInput} value={r.amount} placeholder='0.00' onChange={e => setVariable(r.id, 'amount', e.target.value)} /></td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><td colSpan={2} className={styles.totalLabel}>Total Variable</td><td className={styles.totalCell}>{fmt(totalVariable)}</td></tr></tfoot>
            </table>
          </div>

          {/* ANNUAL */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>ANNUAL EXPENSES</div>
            <table className={`${styles.table}`}>
              <thead><tr><th>Amount</th><th>Due Date</th></tr></thead>
              <tbody>
                {data.annual.map(r => (
                  <tr key={r.id}>
                    <td><input className={styles.numInput} value={r.amount} placeholder='0.00' onChange={e => setAnnual(r.id, 'amount', e.target.value)} /></td>
                    <td><input className={styles.textInput} value={r.dueDate} onChange={e => setAnnual(r.id, 'dueDate', e.target.value)} placeholder='MM/DD' style={{ width: 60 }} /></td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><td className={styles.totalLabel}>Monthly Avg</td><td className={styles.totalCell}>{fmt(totalAnnual)}</td></tr></tfoot>
            </table>
          </div>
        </div>
      </div>

      {/* DEBTS */}
      <div className={styles.debtsSection}>
        <div className={styles.section}>
          <div className={styles.sectionHeader}>DEBTS</div>
          <table className={`${styles.table} ${styles.debtTable}`}>
            <thead><tr><th>Type</th><th>Payment</th><th>Interest %</th><th>Balance</th><th>Due Date</th><th>Notes</th></tr></thead>
            <tbody>
              {data.debts.map(r => (
                <tr key={r.id}>
                  <td><input className={styles.textInput} value={r.type} onChange={e => setDebt(r.id, 'type', e.target.value)} placeholder='Debt type' /></td>
                  <td><input className={styles.numInput} value={r.amount} placeholder='0.00' onChange={e => setDebt(r.id, 'amount', e.target.value)} /></td>
                  <td><input className={styles.numInput} value={r.interest} placeholder='0.00' onChange={e => setDebt(r.id, 'interest', e.target.value)} /></td>
                  <td><input className={styles.numInput} value={r.balance} placeholder='0.00' onChange={e => setDebt(r.id, 'balance', e.target.value)} /></td>
                  <td><input className={styles.textInput} value={r.dueDate} onChange={e => setDebt(r.id, 'dueDate', e.target.value)} placeholder='N/A' style={{ width: 44 }} /></td>
                  <td><input className={styles.textInput} value={r.notes} onChange={e => setDebt(r.id, 'notes', e.target.value)} placeholder='Notes' /></td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><td colSpan={3} className={styles.totalLabel}>Total Monthly Debts</td><td colSpan={3} className={styles.totalCell}>{fmt(totalDebts)}</td></tr></tfoot>
          </table>
        </div>
      </div>

      <div className={styles.footer}>
        <span>Data saved locally in your browser — no account needed.</span>
        <span>{Object.keys(typeof window !== 'undefined' ? localStorage : {}).filter(k => k.startsWith('sp_')).length} months stored.</span>
      </div>
    </div>
  );
}