import React, { useState, useMemo, useEffect, useRef } from 'react'; import { Sparkles, CreditCard, Wallet, CheckCircle2, X, PiggyBank, Scissors, RefreshCw, Smartphone, Lock, FileText, AlertCircle, AlertTriangle, ArrowRight, ArrowUpRight, ArrowDownLeft, LogOut, Loader2, Wifi, Check, Database, Upload, Bell, RotateCcw, MessageSquarePlus, Download, User, ShoppingBag, Utensils, QrCode, Car, Zap, Home, Users, TrendingUp, TrendingDown, Landmark, ChevronDown, ShieldCheck, Layers, Calendar, } from 'lucide-react'; // ============================================================================ // 1. V2 FINTECH DESIGN SYSTEM, GLASS TOKENS & MICRO-MOTION // ============================================================================ const EDITORIAL_STYLES = ` @keyframes fadeSlideUp { from { opacity: 0; transform: translateY(12px) scale(0.99); } to { opacity: 1; transform: translateY(0) scale(1); } } @keyframes headShake { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(-7deg); } 50% { transform: rotate(7deg); } 75% { transform: rotate(-4deg); } } @keyframes gentleBounce { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } } @keyframes blinkEyes { 0%, 94%, 100% { transform: scaleY(1); } 97% { transform: scaleY(0.12); } } @keyframes cardSheen { 0% { transform: translateX(-140%) skewX(-20deg); } 100% { transform: translateX(240%) skewX(-20deg); } } .animate-fade-up { animation: fadeSlideUp 0.32s cubic-bezier(0.16, 1, 0.3, 1) both; } .animate-head-shake { transform-origin: 100px 68px; animation: headShake 0.42s ease-in-out 2; } .animate-gentle-bounce { animation: gentleBounce 0.75s ease-in-out infinite; } .animate-eye-blink { transform-origin: center 58px; animation: blinkEyes 4.6s infinite; } .sp-canvas { background-color: #ecf2ef; background-image: radial-gradient(at 12% 8%, rgba(16, 185, 129, 0.10) 0px, transparent 48%), radial-gradient(at 88% 4%, rgba(15, 118, 110, 0.09) 0px, transparent 44%), radial-gradient(at 50% 95%, rgba(18, 53, 43, 0.06) 0px, transparent 55%); } .sp-glass { background: rgba(255, 255, 255, 0.76); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border: 1px solid rgba(16, 38, 31, 0.08); box-shadow: 0 1px 0 0 rgba(255, 255, 255, 0.9) inset, 0 12px 32px -14px rgba(16, 38, 31, 0.08); } .sp-glass-subtle { background: rgba(244, 248, 246, 0.68); border: 1px solid rgba(16, 38, 31, 0.07); box-shadow: 0 1px 0 0 rgba(255, 255, 255, 0.75) inset; } .sp-hero-dark { background: radial-gradient(120% 100% at 100% 0%, rgba(20, 184, 166, 0.24) 0%, transparent 55%), linear-gradient(135deg, #0b221b 0%, #113429 55%, #091b15 100%); box-shadow: 0 1px 0 0 rgba(255, 255, 255, 0.12) inset, 0 22px 44px -18px rgba(9, 27, 21, 0.42); } .sp-card-sheen::after { content: ''; position: absolute; inset: 0; width: 45%; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent); animation: cardSheen 5.5s ease-in-out infinite; pointer-events: none; } .sp-num { font-variant-numeric: tabular-nums; } `; // ============================================================================ // 2. CATEGORIES, CREDITS/DEBITS NORMALIZATION & FULL PDF TELEMETRY // ============================================================================ const DEBIT_CATEGORIES = [ 'Online Shopping', 'Groceries & Dining', 'UPI Scan & Pay', 'Travel & Commute', 'Utilities & Bills', 'Rent & Housing', 'Friends & Family UPI', 'Subscriptions', 'Self Transfer', 'Bank Fees', ]; const CREDIT_CATEGORIES = [ 'Salary & Income', 'Refunds & Cashback', 'UPI Received', 'Bank Interest', ]; const ALL_CATEGORIES = [...DEBIT_CATEGORIES, ...CREDIT_CATEGORIES]; const CATEGORY_REWARD_NOTES = { 'Online Shopping': { rewardable: true, note: 'Eligible for 5% online cashback cards.' }, 'Groceries & Dining': { rewardable: true, note: 'Eligible for up to 10% dining & grocery multipliers.' }, 'UPI Scan & Pay': { rewardable: true, note: 'Eligible via RuPay Credit Card on UPI QR.' }, 'Travel & Commute': { rewardable: true, note: 'Eligible for 3%–8% travel & fuel rewards.' }, 'Utilities & Bills': { rewardable: true, note: 'Eligible for 2%–10% capped utility rewards.' }, 'Rent & Housing': { rewardable: false, note: '0% card rewards (rent excluded by issuers).' }, 'Friends & Family UPI': { rewardable: false, note: '0% card rewards (P2P UPI excluded).' }, Subscriptions: { rewardable: true, note: 'Tracked separately for easy cancellation.' }, 'Self Transfer': { rewardable: false, note: 'Excluded from spend & reward math.' }, 'Bank Fees': { rewardable: false, note: 'Avoidable fee — excluded from rewards.' }, 'Salary & Income': { rewardable: false, note: 'Inflow used to auto-calibrate card income eligibility.' }, 'Refunds & Cashback': { rewardable: false, note: 'Merchant refund or cashback credited.' }, 'UPI Received': { rewardable: false, note: 'Incoming P2P split or reimbursement.' }, 'Bank Interest': { rewardable: false, note: 'Savings account interest credit.' }, }; const CATEGORY_VISUALS = { 'Online Shopping': { icon: ShoppingBag, short: 'Shopping', bestRate: 0.05 }, 'Groceries & Dining': { icon: Utensils, short: 'Food & Grocery', bestRate: 0.1 }, 'UPI Scan & Pay': { icon: QrCode, short: 'Merchant QR', bestRate: 0.03 }, 'Travel & Commute': { icon: Car, short: 'Travel & Cabs', bestRate: 0.08 }, 'Utilities & Bills': { icon: Zap, short: 'Bills & Wi-Fi', bestRate: 0.1 }, 'Rent & Housing': { icon: Home, short: 'House Rent', bestRate: 0 }, 'Friends & Family UPI': { icon: Users, short: 'Family & Friends', bestRate: 0 }, Subscriptions: { icon: RefreshCw, short: 'Subscriptions', bestRate: 0.05 }, 'Self Transfer': { icon: ArrowRight, short: 'Self Transfer', bestRate: 0 }, 'Bank Fees': { icon: AlertCircle, short: 'Bank Charges', bestRate: 0 }, 'Salary & Income': { icon: Landmark, short: 'Salary Credit', bestRate: 0 }, 'Refunds & Cashback': { icon: ArrowDownLeft, short: 'Refund / Cashback', bestRate: 0 }, 'UPI Received': { icon: Users, short: 'UPI Inflow', bestRate: 0 }, 'Bank Interest': { icon: PiggyBank, short: 'Savings Interest', bestRate: 0 }, }; function humanizeNarration(narration = '') { const n = narration.toUpperCase(); if (n.includes('SALARY') || n.includes('PAYROLL')) return { brand: 'Monthly Salary Credit', subtitle: 'Employer NEFT Inflow' }; if (n.includes('REFUND') || n.includes('REVERSAL')) return { brand: 'Merchant Refund', subtitle: 'Order Reversal Credited' }; if (n.includes('INT CREDIT') || n.includes('INTEREST')) return { brand: 'Quarterly Bank Interest', subtitle: 'Savings Account Yield' }; if (n.includes('UPI CR') || n.includes('RECEIVED FROM')) return { brand: 'UPI Split Received', subtitle: 'Incoming Peer Transfer' }; if (n.includes('SWIGGY')) return { brand: 'Swiggy', subtitle: 'Food & Instamart Order' }; if (n.includes('ZOMATO')) return { brand: 'Zomato', subtitle: 'Dining & Delivery' }; if (n.includes('BLINKIT')) return { brand: 'Blinkit', subtitle: 'Quick Grocery' }; if (n.includes('AMAZON')) return { brand: 'Amazon India', subtitle: 'Online Marketplace' }; if (n.includes('FLIPKART')) return { brand: 'Flipkart', subtitle: 'Online Shopping' }; if (n.includes('MAKE MY TRIP') || n.includes('MAKEMYTRIP') || n.includes('FLIGHT')) return { brand: 'MakeMyTrip Flights', subtitle: 'Holiday & Travel Booking' }; if (n.includes('BHARATPE')) return { brand: 'Cafe & Snacks QR', subtitle: 'BharatPe Merchant UPI' }; if (n.includes('KIRANA')) return { brand: 'Neighborhood Kirana', subtitle: 'Scan & Pay Merchant QR' }; if (n.includes('NOBROKER') || n.includes('RENT')) return { brand: 'Monthly House Rent', subtitle: 'NoBroker / Landlord Transfer' }; if (n.includes('MOM')) return { brand: 'Mom (Family Transfer)', subtitle: 'Personal UPI P2P' }; if (n.includes('FRIEND')) return { brand: 'Friend UPI Split', subtitle: 'Personal UPI P2P' }; if (n.includes('UBER')) return { brand: 'Uber Rides', subtitle: 'City & Airport Commute' }; if (n.includes('AIRTEL')) return { brand: 'Airtel Fiber', subtitle: 'Broadband & Utility Bill' }; if (n.includes('ELECTRICITY')) return { brand: 'State Electricity Board', subtitle: 'Monthly Power Bill' }; if (n.includes('NETFLIX')) return { brand: 'Netflix', subtitle: 'Monthly Entertainment Plan' }; if (n.includes('OTT')) return { brand: 'OTT Streaming', subtitle: 'Recurring Digital Plan' }; if (n.includes('GYM')) return { brand: 'Gold’s Gym', subtitle: 'Fitness Auto-Debit' }; if (n.includes('SELF')) return { brand: 'Savings Self-Transfer', subtitle: 'Internal Account Move' }; if (n.includes('FEE')) return { brand: 'Bank SMS / Balance Fee', subtitle: 'Avoidable Account Charge' }; const cleaned = narration .replace(/UPI|QR|IMPS|NEFT|ORDER|PAYMENT|-/gi, ' ') .replace(/\s+/g, ' ') .trim() .toLowerCase() .replace(/\b\w/g, (c) => c.toUpperCase()); return { brand: cleaned || 'Statement Entry', subtitle: 'Parsed from Bank PDF' }; } function formatFriendlyDate(isoDate = '') { const parts = isoDate.split('-'); if (parts.length !== 3) return isoDate; const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; const m = months[Math.max(0, Math.min(11, Number(parts[1]) - 1))]; return `${Number(parts[2])} ${m}`; } function detectCategoryAndKind(narration = '', explicitEntryType = null) { const n = narration.toUpperCase(); const isCredit = explicitEntryType === 'CREDIT' || (!explicitEntryType && (n.includes('SALARY') || n.includes('PAYROLL') || n.includes('REFUND') || n.includes('UPI CR') || n.includes('RECEIVED FROM') || n.includes('INT CREDIT') || n.includes('CREDITED'))); if (isCredit) { if (n.includes('SALARY') || n.includes('PAYROLL')) { return { entryType: 'CREDIT', category: 'Salary & Income', txnKind: 'INCOME' }; } if (n.includes('REFUND') || n.includes('CASHBACK') || n.includes('REVERSAL')) { return { entryType: 'CREDIT', category: 'Refunds & Cashback', txnKind: 'REFUND' }; } if (n.includes('INT CREDIT') || n.includes('INTEREST')) { return { entryType: 'CREDIT', category: 'Bank Interest', txnKind: 'INCOME' }; } return { entryType: 'CREDIT', category: 'UPI Received', txnKind: 'P2P_IN' }; } if (n.includes('SELF') || n.includes('IMPS SELF') || n.includes('CC BILL')) { return { entryType: 'DEBIT', category: 'Self Transfer', txnKind: 'TRANSFER' }; } if (n.includes('RENT') || n.includes('NOBROKER') || n.includes('LANDLORD')) { return { entryType: 'DEBIT', category: 'Rent & Housing', txnKind: 'RENT' }; } if (n.includes('FRIEND') || n.includes('MOM') || n.includes('FAMILY') || n.includes('SENT TO')) { return { entryType: 'DEBIT', category: 'Friends & Family UPI', txnKind: 'P2P' }; } if (n.includes('FEE') || n.includes('CHARGE') || n.includes('PENALTY')) { return { entryType: 'DEBIT', category: 'Bank Fees', txnKind: 'FEE' }; } if (n.includes('NETFLIX') || n.includes('SPOTIFY') || n.includes('GYM') || n.includes('OTT')) { return { entryType: 'DEBIT', category: 'Subscriptions', txnKind: 'SPEND' }; } if (n.includes('UPI QR') || n.includes('KIRANA') || n.includes('BHARATPE')) { return { entryType: 'DEBIT', category: 'UPI Scan & Pay', txnKind: 'SPEND' }; } if (n.includes('SWIGGY') || n.includes('ZOMATO') || n.includes('BLINKIT') || n.includes('ZEPTO')) { return { entryType: 'DEBIT', category: 'Groceries & Dining', txnKind: 'SPEND' }; } if (n.includes('UBER') || n.includes('INDIGO') || n.includes('IRCTC') || n.includes('IOCL') || n.includes('HPCL') || n.includes('MAKEMYTRIP')) { return { entryType: 'DEBIT', category: 'Travel & Commute', txnKind: 'SPEND' }; } if (n.includes('ELECTRICITY') || n.includes('AIRTEL') || n.includes('JIO')) { return { entryType: 'DEBIT', category: 'Utilities & Bills', txnKind: 'SPEND' }; } return { entryType: 'DEBIT', category: 'Online Shopping', txnKind: 'SPEND' }; } function getKindAndTypeForCategory(category) { if (category === 'Salary & Income' || category === 'Bank Interest') { return { entryType: 'CREDIT', txnKind: 'INCOME' }; } if (category === 'Refunds & Cashback') { return { entryType: 'CREDIT', txnKind: 'REFUND' }; } if (category === 'UPI Received') { return { entryType: 'CREDIT', txnKind: 'P2P_IN' }; } if (category === 'Self Transfer') return { entryType: 'DEBIT', txnKind: 'TRANSFER' }; if (category === 'Rent & Housing') return { entryType: 'DEBIT', txnKind: 'RENT' }; if (category === 'Friends & Family UPI') return { entryType: 'DEBIT', txnKind: 'P2P' }; if (category === 'Bank Fees') return { entryType: 'DEBIT', txnKind: 'FEE' }; return { entryType: 'DEBIT', txnKind: 'SPEND' }; } function normalizeLedgerRow(raw) { const auto = detectCategoryAndKind(raw.narration, raw.entryType); const category = raw.category || auto.category; const derived = getKindAndTypeForCategory(category); const entryType = raw.entryType || derived.entryType; const txnKind = raw.txnKind || derived.txnKind; const amount = Math.max(0, Number(raw.amount) || 0); const dedupeKey = `${raw.date}|${entryType}|${raw.narration.trim().toUpperCase()}|${Math.round(amount)}`; return { id: raw.id || `txn-${Math.random().toString(36).slice(2, 9)}`, date: raw.date || '2026-12-18', time: raw.time || '02:15 PM', narration: raw.narration || 'Statement Row', amount, entryType, category, autoCategory: auto.category, txnKind, reportedBalance: raw.reportedBalance != null ? Number(raw.reportedBalance) : null, source: raw.source || 'PDF Statement', userOverride: Boolean(raw.userOverride), dedupeKey, }; } function mergeNormalizedLedger(existingRows, incomingRows) { const map = new Map(); existingRows.forEach((r) => { const norm = normalizeLedgerRow(r); map.set(norm.dedupeKey, norm); }); let addedCount = 0; let dedupedCount = 0; incomingRows.forEach((r) => { const norm = normalizeLedgerRow(r); if (map.has(norm.dedupeKey)) { dedupedCount += 1; } else { map.set(norm.dedupeKey, norm); addedCount += 1; } }); return { rows: Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date)), addedCount, dedupedCount, }; } function computeRunningBalances(rows, openingBalance = 54200) { const chronological = [...rows].sort((a, b) => { const cmp = a.date.localeCompare(b.date); if (cmp !== 0) return cmp; return (a.id || '').localeCompare(b.id || ''); }); let running = openingBalance; let minBalance = openingBalance; let minBalanceDate = chronological[0]?.date || '2026-12-01'; let peakBalance = openingBalance; const balanceById = new Map(); const dailyEndBalances = new Map(); chronological.forEach((row) => { if (row.entryType === 'CREDIT') { running += row.amount; } else { running -= row.amount; } if (row.reportedBalance != null && !Number.isNaN(row.reportedBalance)) { running = row.reportedBalance; } balanceById.set(row.id, running); dailyEndBalances.set(row.date, running); if (running < minBalance) { minBalance = running; minBalanceDate = row.date; } if (running > peakBalance) { peakBalance = running; } }); return { openingBalance, closingBalance: Math.max(0, running), rawClosingBalance: running, minBalance, minBalanceDate, peakBalance, balanceById, dailyBalanceSeries: Array.from(dailyEndBalances.entries()) .map(([date, balance]) => ({ date, balance })) .sort((a, b) => a.date.localeCompare(b.date)), }; } function parsePdfStatementRows(fileName = 'bank-statement.pdf', mode = 'balanced') { const stamp = Date.now(); const safeSource = `PDF (${fileName})`; if (mode === 'overspend') { const overspendRows = [ { date: '2026-12-22', time: '08:10 PM', narration: 'MAKEMYTRIP HOLIDAY FLIGHT BOOKING', amount: 34500, entryType: 'DEBIT' }, { date: '2026-12-21', time: '07:45 PM', narration: 'AMAZON INDIA ELECTRONICS PURCHASE', amount: 28900, entryType: 'DEBIT' }, { date: '2026-12-18', time: '09:20 PM', narration: 'ZOMATO WEEKEND DINING', amount: 4600, entryType: 'DEBIT' }, ]; return overspendRows.map((item, idx) => normalizeLedgerRow({ id: `pdf-over-${stamp}-${idx}`, ...item, source: safeSource }) ); } const sampleTemplates = [ { date: '2026-12-01', time: '09:15 AM', narration: 'NEFT SALARY CREDIT - ACME TECH INDIA', amount: 88500, entryType: 'CREDIT' }, { date: '2026-12-20', time: '06:45 PM', narration: 'AMAZON PAY SHOPPING ORDER', amount: 6400, entryType: 'DEBIT' }, { date: '2026-12-19', time: '03:10 PM', narration: 'SWIGGY ORDER REFUND REVERSAL', amount: 480, entryType: 'CREDIT' }, { date: '2026-12-18', time: '01:14 PM', narration: 'UPI QR - LOCAL KIRANA & VEGETABLES', amount: 2850, entryType: 'DEBIT' }, { date: '2026-12-16', time: '04:32 PM', narration: 'BLINKIT EXPRESS GROCERIES', amount: 3950, entryType: 'DEBIT' }, { date: '2026-12-15', time: '09:05 PM', narration: 'UPI CR - RECEIVED FROM ROHIT DINNER SPLIT', amount: 1850, entryType: 'CREDIT' }, { date: '2026-12-14', time: '08:15 PM', narration: 'UPI - SENT TO FRIEND ROHIT', amount: 2200, entryType: 'DEBIT' }, { date: '2026-12-12', time: '07:50 PM', narration: 'SWIGGY FOOD DELIVERY', amount: 2650, entryType: 'DEBIT' }, { date: '2026-12-08', time: '10:05 AM', narration: 'ELECTRICITY BILL PAYMENT', amount: 2900, entryType: 'DEBIT' }, { date: '2026-12-05', time: '09:00 AM', narration: 'OTT STREAMING SUB', amount: 499, entryType: 'DEBIT' }, ]; return sampleTemplates.map((item, idx) => normalizeLedgerRow({ id: `pdf-${stamp}-${idx}`, ...item, source: safeSource, }) ); } function parseSmsAlertText(rawText = '') { const lines = rawText .split(/\n+/) .map((l) => l.trim()) .filter(Boolean); return lines.map((line, i) => { const upper = line.toUpperCase(); const isCredit = upper.includes('CREDITED') || upper.includes('RECEIVED') || upper.includes('REFUND'); const amountMatch = line.match(/(?:INR|RS\.?|₹|\$)\s*([0-9,]+(?:\.[0-9]{1,2})?)/i); const amount = amountMatch ? Number(amountMatch[1].replace(/,/g, '')) : 450; const balMatch = line.match(/(?:AVL\s*BAL|AVAILABLE\s*BAL(?:ANCE)?|BAL)\s*[:=-]?\s*(?:INR|RS\.?|₹)?\s*([0-9,]+(?:\.[0-9]{1,2})?)/i); const reportedBalance = balMatch ? Number(balMatch[1].replace(/,/g, '')) : null; const merchantMatch = line.match(/(?:AT|TO|FROM|VIA|PAID\s+TO)\s+([A-Z0-9 *&._-]{3,28})/i); const merchant = merchantMatch ? merchantMatch[1].trim() : isCredit ? 'BANK CREDIT ALERT' : line.slice(0, 28); return normalizeLedgerRow({ id: `sms-${Date.now()}-${i}`, date: '2026-12-22', time: '04:15 PM', narration: isCredit ? `CREDITED - ${merchant.toUpperCase()}` : merchant.toUpperCase(), amount, entryType: isCredit ? 'CREDIT' : 'DEBIT', reportedBalance, source: 'SMS Paste', }); }); } const INITIAL_OPENING_BALANCE = 54200; const INITIAL_TRANSACTIONS = [ { date: '2026-12-01', time: '09:15 AM', narration: 'NEFT SALARY CREDIT - ACME TECH INDIA', amount: 88500, entryType: 'CREDIT', source: 'Sample PDF' }, { date: '2026-12-02', time: '12:00 PM', narration: 'SMS ALERT & MIN BAL FEE', amount: 177, entryType: 'DEBIT', source: 'Sample PDF' }, { date: '2026-12-03', time: '11:00 AM', narration: 'QUARTERLY SAVINGS INT CREDIT', amount: 640, entryType: 'CREDIT', source: 'Sample PDF' }, { date: '2026-12-04', time: '02:00 PM', narration: 'IMPS SELF TRANSFER TO SAVINGS', amount: 12000, entryType: 'DEBIT', source: 'Sample PDF' }, { date: '2026-12-05', time: '07:00 AM', narration: 'GOLD GYM AUTO DEBIT', amount: 1500, entryType: 'DEBIT', source: 'Sample PDF' }, { date: '2026-12-06', time: '08:00 AM', narration: 'NETFLIX INDIA MONTHLY PLAN', amount: 649, entryType: 'DEBIT', source: 'Sample PDF' }, { date: '2026-12-07', time: '03:00 PM', narration: 'AIRTEL FIBER BROADBAND BILL', amount: 1179, entryType: 'DEBIT', source: 'Sample PDF' }, { date: '2026-12-09', time: '11:20 AM', narration: 'UBER AIRPORT & CITY RIDES', amount: 2800, entryType: 'DEBIT', source: 'Sample PDF' }, { date: '2026-12-10', time: '05:10 PM', narration: 'UPI - SENT TO MOM FAMILY SUPPORT', amount: 5000, entryType: 'DEBIT', source: 'Sample PDF' }, { date: '2026-12-11', time: '09:30 AM', narration: 'NOBROKER HOUSE RENT TRANSFER', amount: 22000, entryType: 'DEBIT', source: 'Sample PDF' }, { date: '2026-12-15', time: '01:15 PM', narration: 'UPI QR - KIRANA & VEGETABLES', amount: 2150, entryType: 'DEBIT', source: 'Sample PDF' }, { date: '2026-12-16', time: '09:10 PM', narration: 'UPI CR - RECEIVED FROM ROHIT DINNER SPLIT', amount: 1850, entryType: 'CREDIT', source: 'Sample PDF' }, { date: '2026-12-17', time: '08:25 PM', narration: 'ZOMATO DINING & DELIVERY', amount: 3400, entryType: 'DEBIT', source: 'Sample PDF' }, { date: '2026-12-19', time: '04:40 PM', narration: 'FLIPKART ONLINE ELECTRONICS', amount: 7800, entryType: 'DEBIT', source: 'Sample PDF' }, { date: '2026-12-21', time: '06:10 PM', narration: 'UPI QR - BHARATPE COFFEE & SNACKS', amount: 980, entryType: 'DEBIT', source: 'Sample PDF' }, { date: '2026-12-22', time: '02:32 PM', narration: 'SWIGGY DINING & DELIVERY', amount: 1420, entryType: 'DEBIT', source: 'Sample PDF' }, ].map((row, i) => normalizeLedgerRow({ ...row, id: `init-${i}` })); // ============================================================================ // 3. CARD CATALOG (68 INDIAN CARDS) & MATCHING ENGINE // ============================================================================ function buildProductionCardCatalog() { const flagships = [ { id: 'sbi-cashback', name: 'SBI Cashback Card', issuer: 'SBI Card', network: 'Visa', annualFee: 999, feeWaiverSpend: 200000, minMonthlyIncome: 35000, monthlyCap: 5000, rates: { 'Online Shopping': 0.05, 'Groceries & Dining': 0.05, 'Travel & Commute': 0.05, 'UPI Scan & Pay': 0.01, 'Utilities & Bills': 0.0, Subscriptions: 0.05, }, highlights: 'Flat 5% online cashback across most merchants with minimal restrictions.', }, { id: 'hsbc-live-plus', name: 'HSBC Live+ Cashback', issuer: 'HSBC India', network: 'Visa', annualFee: 999, feeWaiverSpend: 200000, minMonthlyIncome: 40000, monthlyCap: 1000, rates: { 'Groceries & Dining': 0.1, 'Online Shopping': 0.015, 'Travel & Commute': 0.015, 'UPI Scan & Pay': 0.015, 'Utilities & Bills': 0.0, Subscriptions: 0.015, }, highlights: '10% accelerated cashback on dining, delivery & groceries up to ₹1,000/mo.', }, { id: 'hdfc-swiggy', name: 'Swiggy HDFC Bank Card', issuer: 'HDFC Bank', network: 'Mastercard', annualFee: 500, feeWaiverSpend: 200000, minMonthlyIncome: 25000, monthlyCap: 3500, rates: { 'Groceries & Dining': 0.1, 'Online Shopping': 0.05, 'Travel & Commute': 0.01, 'UPI Scan & Pay': 0.01, 'Utilities & Bills': 0.01, Subscriptions: 0.05, }, highlights: '10% on Swiggy/Instamart + 5% across leading online shopping apps.', }, { id: 'icici-amazon-pay', name: 'Amazon Pay ICICI', issuer: 'ICICI Bank', network: 'Visa', annualFee: 0, feeWaiverSpend: 0, minMonthlyIncome: 25000, monthlyCap: 99999, rates: { 'Online Shopping': 0.05, 'Groceries & Dining': 0.02, 'Utilities & Bills': 0.02, 'Travel & Commute': 0.01, 'UPI Scan & Pay': 0.01, Subscriptions: 0.01, }, highlights: 'Lifetime Free (₹0 fee) with uncapped 5% on Amazon & 2% on bills.', }, { id: 'tata-neu-infinity', name: 'Tata Neu Infinity RuPay', issuer: 'HDFC Bank', network: 'RuPay', annualFee: 1499, feeWaiverSpend: 300000, minMonthlyIncome: 75000, monthlyCap: 4500, rates: { 'UPI Scan & Pay': 0.015, 'Groceries & Dining': 0.05, 'Online Shopping': 0.05, 'Utilities & Bills': 0.05, 'Travel & Commute': 0.05, Subscriptions: 0.015, }, highlights: 'RuPay UPI QR coverage plus 5% NeuCoins on bills and groceries.', }, { id: 'axis-airtel', name: 'Airtel Axis Bank Card', issuer: 'Axis Bank', network: 'Mastercard', annualFee: 500, feeWaiverSpend: 200000, minMonthlyIncome: 25000, monthlyCap: 1500, rates: { 'Utilities & Bills': 0.1, 'Groceries & Dining': 0.1, 'Online Shopping': 0.01, 'Travel & Commute': 0.01, 'UPI Scan & Pay': 0.01, Subscriptions: 0.01, }, highlights: '10% on utilities & 10% on dining/grocery partners up to monthly cap.', }, { id: 'hdfc-infinia', name: 'HDFC Infinia Metal', issuer: 'HDFC Bank', network: 'Visa', annualFee: 12500, feeWaiverSpend: 1000000, minMonthlyIncome: 150000, monthlyCap: 15000, rates: { 'Online Shopping': 0.066, 'Groceries & Dining': 0.066, 'Travel & Commute': 0.1, 'Utilities & Bills': 0.033, 'UPI Scan & Pay': 0.033, Subscriptions: 0.033, }, highlights: 'Flagship travel & lifestyle multiplier for ₹1.5L+/mo earners.', }, { id: 'kiwi-yes-rupay', name: 'Yes Bank Kiwi RuPay UPI', issuer: 'Yes Bank', network: 'RuPay', annualFee: 0, feeWaiverSpend: 0, minMonthlyIncome: 20000, monthlyCap: 2500, rates: { 'UPI Scan & Pay': 0.03, 'Online Shopping': 0.01, 'Groceries & Dining': 0.01, 'Travel & Commute': 0.01, 'Utilities & Bills': 0.01, Subscriptions: 0.01, }, highlights: 'Lifetime Free RuPay UPI card earning up to 3% on merchant QR scans.', }, ]; const issuers = [ 'HDFC Bank', 'SBI Card', 'ICICI Bank', 'Axis Bank', 'Kotak Bank', 'IDFC FIRST', 'IndusInd Bank', 'AU Bank', 'HSBC India', 'Federal Bank', 'Yes Bank', 'RBL Bank', 'BOBCARD', ]; const archetypes = [ { suffix: 'Millennia Cashback', network: 'Visa', annualFee: 1000, feeWaiverSpend: 150000, minMonthlyIncome: 30000, monthlyCap: 2000, rates: { 'Online Shopping': 0.04, 'Groceries & Dining': 0.025, 'Travel & Commute': 0.01, 'Utilities & Bills': 0.01, 'UPI Scan & Pay': 0.01, Subscriptions: 0.02 }, highlights: 'Balanced online shopping & lifestyle cashback card.' }, { suffix: 'RuPay UPI Edge', network: 'RuPay', annualFee: 0, feeWaiverSpend: 0, minMonthlyIncome: 20000, monthlyCap: 1500, rates: { 'UPI Scan & Pay': 0.022, 'Groceries & Dining': 0.015, 'Online Shopping': 0.01, 'Travel & Commute': 0.01, 'Utilities & Bills': 0.01, Subscriptions: 0.01 }, highlights: 'Zero-fee RuPay card built for daily merchant QR UPI.' }, { suffix: 'Travel & Fuel Miles', network: 'Mastercard', annualFee: 1500, feeWaiverSpend: 250000, minMonthlyIncome: 55000, monthlyCap: 4000, rates: { 'Travel & Commute': 0.055, 'Online Shopping': 0.02, 'Groceries & Dining': 0.02, 'Utilities & Bills': 0.01, 'UPI Scan & Pay': 0.01, Subscriptions: 0.01 }, highlights: 'Accelerated points on flights, cabs, and fuel.' }, { suffix: 'Everyday Bills & Dining', network: 'Visa', annualFee: 499, feeWaiverSpend: 100000, minMonthlyIncome: 25000, monthlyCap: 1800, rates: { 'Groceries & Dining': 0.045, 'Utilities & Bills': 0.04, 'Online Shopping': 0.015, 'Travel & Commute': 0.01, 'UPI Scan & Pay': 0.01, Subscriptions: 0.015 }, highlights: 'Strong rewards on utility bills, dining, and groceries.' }, { suffix: 'Premier Metal', network: 'Mastercard', annualFee: 5000, feeWaiverSpend: 600000, minMonthlyIncome: 140000, monthlyCap: 10000, rates: { 'Online Shopping': 0.045, 'Groceries & Dining': 0.045, 'Travel & Commute': 0.06, 'Utilities & Bills': 0.02, 'UPI Scan & Pay': 0.02, Subscriptions: 0.03 }, highlights: 'High-limit travel & lounge card for affluent spenders.' }, ]; const generated = [...flagships]; let idx = 0; for (const issuer of issuers) { for (const arch of archetypes) { if (generated.length >= 68) break; idx += 1; generated.push({ id: `card-${idx}-${issuer.toLowerCase().replace(/[^a-z0-9]/g, '')}`, name: `${issuer.split(' ')[0]} ${arch.suffix}`, issuer, network: arch.network, annualFee: arch.annualFee, feeWaiverSpend: arch.feeWaiverSpend, minMonthlyIncome: arch.minMonthlyIncome, monthlyCap: arch.monthlyCap, rates: arch.rates, highlights: arch.highlights, }); } if (generated.length >= 68) break; } return generated; } const DEFAULT_CATALOG = buildProductionCardCatalog(); const STORAGE_KEY_ACCOUNTS = 'statementpulse_accounts_v1'; function loadSavedAccounts() { try { const raw = localStorage.getItem(STORAGE_KEY_ACCOUNTS); const parsed = raw ? JSON.parse(raw) : {}; return parsed && typeof parsed === 'object' ? parsed : {}; } catch { return {}; } } function saveAccountSnapshot(accountKey, snapshot) { if (!accountKey || accountKey === 'guest') return; try { const all = loadSavedAccounts(); all[accountKey] = { ...snapshot, updatedAt: new Date().toISOString(), }; localStorage.setItem(STORAGE_KEY_ACCOUNTS, JSON.stringify(all)); } catch { // Ignore storage quota or private-mode errors } } function resolveCardSurface(issuer = '') { const lower = issuer.toLowerCase(); if (lower.includes('hsbc')) return 'from-[#7f1d1d] via-[#450a0a] to-[#1c1917] text-white'; if (lower.includes('hdfc')) return 'from-[#1e293b] via-[#0f172a] to-[#1e1b4b] text-white'; if (lower.includes('sbi')) return 'from-[#0c4a6e] via-[#0f172a] to-[#164e63] text-white'; if (lower.includes('icici')) return 'from-[#78350f] via-[#292524] to-[#451a03] text-white'; if (lower.includes('axis')) return 'from-[#4a044e] via-[#1e1b4b] to-[#0f172a] text-white'; return 'from-[#064e3b] via-[#0f172a] to-[#134e4a] text-white'; } function scoreCardsForSpend(catalog, categoryTotals, monthlyIncome) { const rewardableMonthly = Object.entries(categoryTotals).reduce((sum, [cat, amt]) => { return CATEGORY_REWARD_NOTES[cat]?.rewardable ? sum + amt : sum; }, 0); const annualRewardable = rewardableMonthly * 12; return catalog .filter((card) => (card.minMonthlyIncome || 0) <= monthlyIncome) .map((card) => { let rawMonthlyReward = 0; const breakdown = []; Object.entries(categoryTotals).forEach(([cat, amt]) => { if (!CATEGORY_REWARD_NOTES[cat]?.rewardable || amt <= 0) return; const rate = card.rates?.[cat] || 0; const earned = amt * rate; rawMonthlyReward += earned; if (earned > 0) breakdown.push({ category: cat, rate, monthlyEarned: Math.round(earned) }); }); const cappedMonthlyReward = Math.min(rawMonthlyReward, card.monthlyCap || 99999); const grossAnnualReward = Math.round(cappedMonthlyReward * 12); const feeWaived = card.annualFee > 0 && card.feeWaiverSpend > 0 && annualRewardable >= card.feeWaiverSpend; const effectiveFee = feeWaived ? 0 : card.annualFee; const netAnnualValue = Math.max(0, grossAnnualReward - effectiveFee); breakdown.sort((a, b) => b.monthlyEarned - a.monthlyEarned); return { ...card, grossAnnualReward, effectiveFee, feeWaived, netAnnualValue, monthlyNetValue: Math.round(netAnnualValue / 12), topDrivers: breakdown.slice(0, 2), }; }) .sort((a, b) => b.netAnnualValue - a.netAnnualValue); } const formatINR = (val) => { const num = Math.round(Number(val) || 0); return num < 0 ? `-₹${Math.abs(num).toLocaleString('en-IN')}` : `₹${num.toLocaleString('en-IN')}`; }; function downloadMonthlyIcsReminder() { const ics = [ 'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//StatementPulse//Monthly PDF Reminder//EN', 'BEGIN:VEVENT', 'UID:statementpulse-monthly-pdf@local', 'DTSTAMP:20261223T090000Z', 'DTSTART:20270105T090000', 'RRULE:FREQ=MONTHLY;BYMONTHDAY=5', 'SUMMARY:Upload Bank PDF Statement — StatementPulse', 'DESCRIPTION:Export last month PDF statement from your bank app to check savings rate, available balance yield, and Top 5 credit cards.', 'END:VEVENT', 'END:VCALENDAR', ].join('\r\n'); const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'statementpulse-monthly-reminder.ics'; a.click(); URL.revokeObjectURL(url); } // ============================================================================ // 4. V2 3D-SHADED INTERACTIVE MONKEY MASCOT & MODERN UI PRIMITIVES // ============================================================================ function EditorialMonkeyMascot({ mood = 'idle', lookX = 0, speech = '', onTickle }) { const headClass = mood === 'disappointed' ? 'animate-head-shake' : mood === 'celebrating' || mood === 'laughing' ? 'animate-gentle-bounce' : ''; return (
{speech && (
{speech}
)} 
); } function CategoryPillSelector({ value, onChange }) { const [open, setOpen] = useState(false); const containerRef = useRef(null); useEffect(() => { if (!open) return undefined; const handleOutside = (e) => { if (containerRef.current && !containerRef.current.contains(e.target)) { setOpen(false); } }; document.addEventListener('mousedown', handleOutside); return () => document.removeEventListener('mousedown', handleOutside); }, [open]); const currentVis = CATEGORY_VISUALS[value] || { icon: Wallet, short: value, bestRate: 0 }; const CurrentIcon = currentVis.icon; return (
setOpen((v) => !v)} className="inline-flex items-center gap-1.5 rounded-full bg-white/90 hover:bg-white border border-[#10261f]/12 px-2.5 py-1 text-[11px] font-semibold text-[#10261f] shadow-2xs transition cursor-pointer" > {value} {open && (
Reclassify Entry

{ALL_CATEGORIES.map((cat) => { const vis = CATEGORY_VISUALS[cat] || { icon: Wallet, bestRate: 0 }; const Icon = vis.icon; const isCreditCat = CREDIT_CATEGORIES.includes(cat); const active = cat === value; return ( { onChange(cat); setOpen(false); }} className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-left text-[11px] font-semibold transition cursor-pointer ${ active ? 'bg-[#0d2921] text-white' : 'text-[#10261f] hover:bg-[#e8f1ec]' }`} > {cat} 0 ? 'bg-[#e3efe9] text-[#0f5c55]' : 'bg-slate-100 text-slate-500' }`} > {isCreditCat ? 'IN' : vis.bestRate > 0 ? `${Math.round(vis.bestRate * 100)}%` : '0%'} ); })}
)}
); } function InteractiveBalanceChart({ series = [], openingBalance = 54200 }) { const [hoverIdx, setHoverIdx] = useState(null); if (series.length < 2) return null; const minBal = Math.min(openingBalance, ...series.map((b) => b.balance)); const maxBal = Math.max(openingBalance + 1000, ...series.map((b) => b.balance)); const span = Math.max(1, maxBal - minBal); const pts = series.map((b, i) => { const x = 28 + (i / Math.max(1, series.length - 1)) * 584; const y = 122 - ((b.balance - minBal) / span) * 88; return { ...b, x, y }; }); // Smooth cubic bezier path const smoothLine = pts.reduce((acc, p, i, arr) => { if (i === 0) return `M ${p.x} ${p.y}`; const prev = arr[i - 1]; const cx = (prev.x + p.x) / 2; return `${acc} C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`; }, ''); const areaPath = `${smoothLine} L ${pts[pts.length - 1].x} 138 L ${pts[0].x} 138 Z`; const activeIndex = hoverIdx != null ? hoverIdx : pts.length - 1; const activePt = pts[activeIndex] || pts[pts.length - 1]; const deltaFromOpen = activePt.balance - openingBalance; return (
{formatFriendlyDate(activePt.date)} Closing Balance: {formatINR(activePt.balance)}
= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800' }`} > {deltaFromOpen >= 0 ? '+' : ''} {formatINR(deltaFromOpen)} vs Opening
setHoverIdx(null)} > 
{formatFriendlyDate(p.date)}
); } // ============================================================================ // 5. V2 ONBOARDING (ONE-TIME BENTO INTRO -> GUEST OR MOBILE ACCOUNT) // ============================================================================ function OnboardingFlow({ onComplete }) { const [showIntro, setShowIntro] = useState(() => { try { return localStorage.getItem('sp_intro_seen_v1') !== '1'; } catch { return true; } }); const [introIndex, setIntroIndex] = useState(0); const [authMode, setAuthMode] = useState('login'); const [authMethod, setAuthMethod] = useState('mobile'); const [step, setStep] = useState('login'); const [mobile, setMobile] = useState(''); const [userName, setUserName] = useState('Rahul'); const [acceptedTerms, setAcceptedTerms] = useState(true); const [showTermsModal, setShowTermsModal] = useState(false); const [monthlyReminders, setMonthlyReminders] = useState(true); const [otpDigits, setOtpDigits] = useState(['', '', '', '']); const [otpStatus, setOtpStatus] = useState('idle'); const otpRef0 = useRef(null); const otpRef1 = useRef(null); const otpRef2 = useRef(null); const otpRef3 = useRef(null); const otpRefs = [otpRef0, otpRef1, otpRef2, otpRef3]; const [pdfFileName, setPdfFileName] = useState('hdfc-dec-2026-statement.pdf'); const pdfInputRef = useRef(null); const [parseStage, setParseStage] = useState(0); const [errorMsg, setErrorMsg] = useState(''); const [tickle, setTickle] = useState(false); const markIntroSeen = () => { try { localStorage.setItem('sp_intro_seen_v1', '1'); } catch { // Ignore storage restrictions } setShowIntro(false); }; useEffect(() => { if (step !== 'parsing') return undefined; setParseStage(0); const t1 = setTimeout(() => setParseStage(1), 450); const t2 = setTimeout(() => setParseStage(2), 950); const t3 = setTimeout(() => { const normalizedMobile = mobile.trim() || '111'; const accountKey = authMethod === 'guest' ? 'guest' : `mobile:${normalizedMobile}`; onComplete({ mode: authMethod === 'guest' ? 'guest' : 'mobile', accountKey, mobile: authMethod === 'guest' ? '' : normalizedMobile, name: userName.trim() || (authMethod === 'guest' ? 'Guest' : 'Rahul'), pdfFileName, reminderEnabled: monthlyReminders, }); }, 1450); return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); }; }, [step, userName, pdfFileName, monthlyReminders, authMethod, mobile, onComplete]); const introSlides = [ { eyebrow: '01 / Private Statement Intelligence', title: 'Drop one bank PDF. Unlock your true cashflow & Top 5 cards.', body: 'Sign in with your mobile number to build a multi-month timeline—or launch an ephemeral Guest session that wipes clean on exit.', metricBadge: '68+ Indian Cards Scored Live', highlights: [ { tag: 'Step 01', title: 'Mobile or Guest', sub: 'Persist history or zero-trace exit' }, { tag: 'Step 02', title: 'Drop Bank PDF', sub: 'HDFC, ICICI, SBI, Axis, HSBC' }, { tag: 'Step 03', title: 'Net Value Rank', sub: 'Fee waivers & monthly caps applied' }, ], }, { eyebrow: '02 / Complete Ledger Telemetry', title: 'Beyond raw debits—salary credits, refunds & balance curve.', body: 'StatementPulse reconstructs your daily running balance, auto-calibrates card eligibility from salary inflows, and flags overspending early.', metricBadge: '100% Honest Reward Math', highlights: [ { tag: 'Inflows', title: 'Salary & Refunds', sub: 'Auto-unlocks eligible card tiers' }, { tag: 'Liquidity', title: 'Balance Scrubber', sub: 'Spots lowest dip & sweepable cash' }, { tag: 'Guardrails', title: '0% Rent & P2P', sub: 'Never inflates projected cashback' }, ], }, { eyebrow: '03 / Zero-API Monthly Ritual', title: 'No bank passwords. Built for a calm 60-second check-in.', body: 'Everything parses locally with 5th-of-month calendar reminders and an offline SMS alert paste box for mid-month updates.', metricBadge: 'Local-First Privacy Architecture', highlights: [ { tag: 'Guest Mode', title: 'RAM-Only Session', sub: 'Purged automatically on logout' }, { tag: 'Saved Mobile', title: 'Custom Rules', sub: 'Remembers merchant category edits' }, { tag: 'Day 05 Habit', title: '.ICS + SMS Sync', sub: 'Stay on top of monthly caps' }, ], }, ]; const handleTickle = () => { setTickle(true); setTimeout(() => setTickle(false), 900); }; const handleSendOtp = (e) => { e.preventDefault(); const cleaned = mobile.trim(); if (cleaned !== '111' && !/^\d{10}$/.test(cleaned)) { setErrorMsg('Enter 111 for instant testing or a 10-digit Indian mobile number.'); return; } if (!acceptedTerms) { setErrorMsg('Please accept the Terms & PDF Privacy Policy.'); return; } setAuthMethod('mobile'); setErrorMsg(''); setOtpDigits(['', '', '', '']); setOtpStatus('idle'); setStep('otp'); setTimeout(() => otpRefs[0].current?.focus(), 80); }; const handleContinueAsGuest = () => { if (!acceptedTerms) { setErrorMsg('Please accept the Terms & PDF Privacy Policy.'); return; } setErrorMsg(''); setAuthMethod('guest'); setUserName('Guest'); setStep('pdf'); }; const verifyOtpCode = (code) => { if (code === '1234') { setOtpStatus('success'); setErrorMsg(''); setTimeout(() => { setStep('name'); }, 420); } else { setOtpStatus('error'); setErrorMsg('Incorrect OTP. Use 1234 to continue.'); } }; const handleOtpChange = (index, val) => { const digit = val.replace(/\D/g, '').slice(-1); const next = [...otpDigits]; next[index] = digit; setOtpDigits(next); setOtpStatus('idle'); setErrorMsg(''); if (digit && index < 3) otpRefs[index + 1].current?.focus(); const joined = next.join(''); if (joined.length === 4) verifyOtpCode(joined); }; const handleOtpKeyDown = (index, e) => { if (e.key === 'Backspace' && !otpDigits[index] && index > 0) { otpRefs[index - 1].current?.focus(); } }; const fillOtpPreset = (code) => { setOtpDigits(code.split('')); verifyOtpCode(code); }; const handleNameSubmit = (e) => { e.preventDefault(); if (!userName.trim()) { setErrorMsg('Tell Momo what to call you.'); return; } setErrorMsg(''); setStep('pdf'); }; const handleStartParse = () => { if (!pdfFileName) { setErrorMsg('Choose a PDF statement or click Use Sample PDF.'); return; } setErrorMsg(''); setStep('parsing'); }; const lookX = step === 'login' ? mobile.length > 0 ? Math.min(4.5, -3 + mobile.length) : 0 : step === 'name' ? Math.min(4.5, -2 + userName.length * 0.5) : -3.5 + otpDigits.filter(Boolean).length * 2.2; const mood = tickle ? 'laughing' : otpStatus === 'error' || errorMsg ? 'disappointed' : otpStatus === 'success' || step === 'pdf' ? 'celebrating' : 'idle'; const speech = tickle ? 'Hehe! Ready to crunch your PDF!' : step === 'login' ? authMode === 'signup' ? 'Mobile saves history • Guest wipes on exit' : 'Hey! Try ID 111 or Guest Mode' : step === 'otp' ? 'Sandbox OTP is 1234' : step === 'name' ? 'What should we call you?' : step === 'pdf' ? authMethod === 'guest' ? 'Guest session: zero data stored' : 'Drop your monthly PDF statement' : 'Mapping credits, balance & Top 5 cards...'; return (
StatementPulse V2
{!showIntro && ( { setIntroIndex(0); setShowIntro(true); }} className="px-3 py-1.5 rounded-full sp-glass text-[11px] font-semibold text-[#0f5c55] hover:bg-white transition cursor-pointer" > Replay Tour )} Zero-Password PDF Engine
{showIntro ? (
{introSlides[introIndex].eyebrow}
Skip tour
{introSlides[introIndex].title}
{introSlides[introIndex].body}

{introSlides[introIndex].highlights.map((item) => (
{item.tag}
{item.title}

{item.sub}

))}
{introSlides.map((_, i) => ( setIntroIndex(i)} aria-label={`Slide ${i + 1}`} className={`h-2 rounded-full transition-all cursor-pointer ${ i === introIndex ? 'w-8 bg-[#0d2921]' : 'w-2 bg-[#10261f]/20 hover:bg-[#10261f]/35' }`} /> ))} {introSlides[introIndex].metricBadge}
{introIndex > 0 && ( setIntroIndex((i) => i - 1)} className="px-4 py-2.5 rounded-2xl bg-white/80 border border-[#10261f]/10 text-xs font-semibold text-[#234238] hover:bg-white transition cursor-pointer" > Back )} {introIndex < introSlides.length - 1 ? ( setIntroIndex((i) => i + 1)} className="px-5 py-2.5 rounded-2xl sp-hero-dark text-white text-xs font-bold flex items-center gap-1.5 hover:opacity-95 transition cursor-pointer" > Continue ) : ( Get Started )}
) : (
{step === 'login' ? 'Welcome to StatementPulse' : step === 'otp' ? 'Enter Verification Code' : step === 'name' ? 'Personalize Your Workspace' : step === 'pdf' ? 'Drop Your Bank PDF' : 'Building Cashflow Intelligence'}
{step === 'login' ? 'Save multi-month insights via mobile, or explore as Guest' : step === 'otp' ? `4-digit code sent to +91 ${mobile || '111'}` : step === 'name' ? 'Step 1 of 2 • How should Momo greet you?' : step === 'pdf' ? 'Step 2 of 2 • Extracts credits, debits & running balance' : 'Computing savings rate, balance dip & Top 5 cards'}

{errorMsg && (
{errorMsg}
)} {step === 'login' && (
{ setAuthMode('login'); setErrorMsg(''); }} className={`py-2 rounded-xl transition cursor-pointer ${ authMode === 'login' ? 'bg-white text-[#0d241d] shadow-xs' : 'text-[#527064] hover:text-[#10261f]' }`} > Log In { setAuthMode('signup'); setErrorMsg(''); }} className={`py-2 rounded-xl transition cursor-pointer ${ authMode === 'signup' ? 'bg-white text-[#0d241d] shadow-xs' : 'text-[#527064] hover:text-[#10261f]' }`} > Sign Up
Mobile Number (saves history) { setMobile('111'); setErrorMsg(''); }} className="text-[11px] font-bold text-[#0f766e] hover:underline cursor-pointer" > Fill sandbox ID: 111
+91 
{mobile}
 { setMobile(e.target.value.replace(/\D/g, '').slice(0, 10)); setErrorMsg(''); }} placeholder="111 or 10-digit mobile" className="w-full bg-transparent text-sm font-semibold text-[#0d241d] outline-none sp-num placeholder:text-[#8aa197]" />
 { setAcceptedTerms(e.target.checked); setErrorMsg(''); }} className="mt-0.5 h-4 w-4 rounded accent-[#0d2921] cursor-pointer" /> I agree to local PDF statement parsing under the{' '} setShowTermsModal(true)} className="underline font-semibold text-[#0d241d] cursor-pointer" > Privacy Terms . {authMode === 'signup' ? 'Create Saved Account' : 'Continue with Mobile'}
or zero-trace session
Continue as Guest Wiped on exit
)} {step === 'otp' && (
Sandbox code: 1234 fillOtpPreset('1234')} className="px-2.5 py-1 rounded-lg bg-[#0d2921] text-emerald-200 text-[11px] font-bold cursor-pointer shrink-0" > Auto-Fill 1234
{otpDigits.map((digit, idx) => ( 
{digit}
 handleOtpChange(idx, e.target.value)} onKeyDown={(e) => handleOtpKeyDown(idx, e)} className={`h-12 sm:h-14 w-full min-w-0 rounded-2xl border text-center text-lg font-bold outline-none transition sp-num ${ otpStatus === 'error' ? 'border-rose-500 bg-rose-50 text-rose-700' : otpStatus === 'success' ? 'border-emerald-600 bg-emerald-50 text-emerald-900' : 'border-[#10261f]/15 bg-white shadow-sm focus:border-[#0f766e] focus:ring-2 focus:ring-[#0f766e]/15' }`} /> ))}
fillOtpPreset('9999')} className="text-rose-700 hover:underline font-medium cursor-pointer" > Simulate wrong OTP { setErrorMsg(''); setStep('login'); }} className="text-[#527064] hover:text-[#0d241d] font-medium cursor-pointer" > Change mobile
)} {step === 'name' && (
What do we call you? 
{userName}
 { setUserName(e.target.value); setErrorMsg(''); }} placeholder="e.g. Rahul" className="w-full rounded-2xl border border-[#10261f]/12 bg-white px-4 py-3 text-sm font-semibold text-[#0d241d] outline-none shadow-2xs focus:border-[#0f766e]" />
 setMonthlyReminders(e.target.checked)} className="h-4 w-4 accent-[#0f766e] cursor-pointer" /> Enable 5th-of-month PDF statement reminder
setStep('otp')} className="px-4 py-2.5 rounded-2xl bg-white border border-[#10261f]/12 text-xs font-semibold text-[#3d574d] cursor-pointer" > Back Continue
)} {step === 'pdf' && (
{authMethod === 'guest' ? 'Guest Mode • Data stays in RAM and wipes when you exit.' : `Saved Account (+91 ${mobile || '111'}) • History & custom rules persist.`}
No file chosen { const f = e.target.files?.[0]; if (f) { setPdfFileName(f.name); setErrorMsg(''); } }} className="hidden" />
pdfInputRef.current?.click()} className="group rounded-2xl border-2 border-dashed border-[#0f766e]/35 hover:border-[#0f766e] bg-white/75 hover:bg-white p-6 text-center cursor-pointer transition space-y-2" >
{pdfFileName ? pdfFileName : 'Tap to choose Bank Statement PDF'}

Auto-detects Salary Credits, Debits & Closing Balance

{ setPdfFileName('hdfc-dec-2026-statement.pdf'); setErrorMsg(''); }} className="px-3.5 py-3 rounded-2xl bg-white border border-[#10261f]/12 text-xs font-semibold text-[#234238] hover:bg-[#f4f8f6] cursor-pointer" > Sample PDF Launch Dashboard
)} {step === 'parsing' && (
{[ 'Separating Salary Credits, Refunds & Real Debits', 'Building Interactive Balance Curve & Savings Verdict', 'Ranking 68+ Indian Cards Against Your Spend Mix', ].map((label, idx) => (
= idx ? 'bg-white/90 shadow-2xs' : 'opacity-55' }`} > {parseStage > idx ? ( ) : parseStage === idx ? ( ) : ( )} = idx ? 'font-semibold text-[#0d241d]' : 'text-[#6c887b]'}> {label}
))}
)}
)}
Local-first PDF cashflow & card intelligence v2.0 • Zero external bank APIs
{showTermsModal && (
Privacy & Data Lifecycle
setShowTermsModal(false)} className="cursor-pointer">
StatementPulse parses credits, debits, and running balances locally. Mobile accounts store normalized history in your device storage; Guest sessions wipe clean immediately on exit.

{ setAcceptedTerms(true); setShowTermsModal(false); }} className="w-full py-2.5 rounded-2xl sp-hero-dark text-white text-xs font-bold cursor-pointer" > Got It, Accept
)}
); } // ============================================================================ // 6. V2 MODERN FINTECH APPLICATION SHELL & VIEWS // ============================================================================ function StatementPulseApp() { const [isAuthenticated, setIsAuthenticated] = useState(false); const [accountMode, setAccountMode] = useState('mobile'); // 'guest' | 'mobile' const [accountKey, setAccountKey] = useState('mobile:111'); const [userName, setUserName] = useState('Rahul'); const [activeTab, setActiveTab] = useState('home'); const [openingBalance] = useState(INITIAL_OPENING_BALANCE); const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS); const [disabledSubs, setDisabledSubs] = useState([]); const [spendFilter, setSpendFilter] = useState('all'); const [selectedDay, setSelectedDay] = useState('all'); const [selectedCategoryFocus, setSelectedCategoryFocus] = useState('all'); const [showRawPdfText, setShowRawPdfText] = useState(false); const [overspendSimActive, setOverspendSimActive] = useState(false); const [manualIncomeOverride, setManualIncomeOverride] = useState(null); const [catalogCards, setCatalogCards] = useState(DEFAULT_CATALOG); const [pinnedCardId, setPinnedCardId] = useState(null); const [pdfModalOpen, setPdfModalOpen] = useState(false); const [uploadedPdfName, setUploadedPdfName] = useState('hdfc-dec-2026-statement.pdf'); const [parsingPdf, setParsingPdf] = useState(false); const modalPdfRef = useRef(null); const [smsModalOpen, setSmsModalOpen] = useState(false); const [smsText, setSmsText] = useState( 'HDFC Bank: INR 12,500.00 CREDITED to A/c XX4821 via UPI FROM CLIENT BONUS. Avl Bal: INR 96,450.\nAxis Bank: Spent INR 850.00 at SWIGGY ON 22-12-26.' ); const [catalogModalOpen, setCatalogModalOpen] = useState(false); const [customCardJson, setCustomCardJson] = useState(''); const [catalogSyncMsg, setCatalogSyncMsg] = useState(''); const [reminderEnabled, setReminderEnabled] = useState(true); const [statusMessage, setStatusMessage] = useState('Live PDF Telemetry'); const [upgradeModalOpen, setUpgradeModalOpen] = useState(false); const [upgradeMobile, setUpgradeMobile] = useState(''); const [upgradeName, setUpgradeName] = useState('Rahul'); const activeTransactions = useMemo( () => transactions.filter((t) => !disabledSubs.includes(t.id)), [transactions, disabledSubs] ); useEffect(() => { if (!isAuthenticated || accountMode !== 'mobile' || !accountKey || accountKey === 'guest') { return; } saveAccountSnapshot(accountKey, { userName, transactions, disabledSubs, manualIncomeOverride, uploadedPdfName, reminderEnabled, }); }, [ isAuthenticated, accountMode, accountKey, userName, transactions, disabledSubs, manualIncomeOverride, uploadedPdfName, reminderEnabled, ]); const handleOnboardingComplete = ({ mode, accountKey: key, name, pdfFileName, reminderEnabled: rem }) => { const file = pdfFileName || 'hdfc-dec-2026-statement.pdf'; setAccountMode(mode); setAccountKey(key); setReminderEnabled(Boolean(rem)); setUploadedPdfName(file); if (mode === 'mobile') { const saved = loadSavedAccounts()[key]; if (saved && Array.isArray(saved.transactions) && saved.transactions.length > 0) { setUserName(saved.userName || name || 'Rahul'); setDisabledSubs(Array.isArray(saved.disabledSubs) ? saved.disabledSubs : []); setManualIncomeOverride(saved.manualIncomeOverride ?? null); const merged = mergeNormalizedLedger(saved.transactions, parsePdfStatementRows(file)); setTransactions(merged.rows); setStatusMessage(`Synced history (+${merged.addedCount} new)`); } else { setUserName(name || 'Rahul'); setDisabledSubs([]); setManualIncomeOverride(null); const merged = mergeNormalizedLedger(INITIAL_TRANSACTIONS, parsePdfStatementRows(file)); setTransactions(merged.rows); setStatusMessage(`Parsed ${file}`); } } else { setUserName(name || 'Guest'); setDisabledSubs([]); setManualIncomeOverride(null); setTransactions(parsePdfStatementRows(file)); setStatusMessage('Ephemeral Guest Session'); } setIsAuthenticated(true); setActiveTab('home'); }; const handleExitOrLogout = () => { if (accountMode === 'guest') { setTransactions([]); setDisabledSubs([]); setManualIncomeOverride(null); setPinnedCardId(null); setUserName('Guest'); } setIsAuthenticated(false); }; const handleUpgradeGuestToMobile = () => { const cleaned = upgradeMobile.trim(); if (cleaned !== '111' && !/^\d{10}$/.test(cleaned)) return; const nextKey = `mobile:${cleaned}`; const finalName = upgradeName.trim() || 'Rahul'; setAccountMode('mobile'); setAccountKey(nextKey); setUserName(finalName); saveAccountSnapshot(nextKey, { userName: finalName, transactions, disabledSubs, manualIncomeOverride, uploadedPdfName, reminderEnabled, }); setUpgradeModalOpen(false); setStatusMessage(`Saved to +91 ${cleaned}`); }; const balanceTelemetry = useMemo( () => computeRunningBalances(activeTransactions, openingBalance), [activeTransactions, openingBalance] ); const ledgerMetrics = useMemo(() => { let totalCredited = 0; let salaryCredited = 0; let realOutflowExSelf = 0; let selfTransferOut = 0; let rewardableSpend = 0; let feesAndSubs = 0; const categoryTotals = {}; const creditTotals = {}; activeTransactions.forEach((t) => { if (t.entryType === 'CREDIT') { totalCredited += t.amount; if (t.category === 'Salary & Income') salaryCredited += t.amount; creditTotals[t.category] = (creditTotals[t.category] || 0) + t.amount; } else { if (t.txnKind === 'TRANSFER') { selfTransferOut += t.amount; } else { realOutflowExSelf += t.amount; categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount; if (CATEGORY_REWARD_NOTES[t.category]?.rewardable) { rewardableSpend += t.amount; } if (t.category === 'Subscriptions' || t.category === 'Bank Fees') { feesAndSubs += t.amount; } } } }); const refundsAndOtherCredits = Math.max(0, totalCredited - salaryCredited); const netMonthlyCashflow = totalCredited - realOutflowExSelf; const savingsRatePct = totalCredited > 0 ? Math.round((netMonthlyCashflow / totalCredited) * 100) : 0; const spendToIncomePct = totalCredited > 0 ? Math.round((realOutflowExSelf / totalCredited) * 100) : 0; const cashflowStatus = netMonthlyCashflow < 0 ? 'OVERSPENDING' : savingsRatePct < 15 ? 'TIGHT_BUFFER' : 'HEALTHY'; const pausedSubSavingsAnnual = transactions .filter((t) => t.category === 'Subscriptions' && disabledSubs.includes(t.id)) .reduce((sum, t) => sum + t.amount * 12, 0); return { totalCredited, salaryCredited, refundsAndOtherCredits, realOutflowExSelf, selfTransferOut, rewardableSpend, feesAndSubs, categoryTotals, creditTotals, netMonthlyCashflow, savingsRatePct, spendToIncomePct, cashflowStatus, pausedSubSavingsAnnual, }; }, [activeTransactions, transactions, disabledSubs]); const effectiveMonthlyIncome = manualIncomeOverride != null ? manualIncomeOverride : ledgerMetrics.salaryCredited > 0 ? ledgerMetrics.salaryCredited : 75000; const dailyTimeline = useMemo(() => { const map = new Map(); activeTransactions .filter((t) => t.txnKind !== 'TRANSFER') .forEach((t) => { const prev = map.get(t.date) || { date: t.date, totalSpend: 0, totalCredit: 0, rewardable: 0, count: 0, }; if (t.entryType === 'CREDIT') { prev.totalCredit += t.amount; } else { prev.totalSpend += t.amount; if (CATEGORY_REWARD_NOTES[t.category]?.rewardable) prev.rewardable += t.amount; } prev.count += 1; map.set(t.date, prev); }); return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date)); }, [activeTransactions]); const topMerchants = useMemo(() => { const map = new Map(); activeTransactions .filter((t) => t.entryType === 'DEBIT' && t.txnKind !== 'TRANSFER') .forEach((t) => { const { brand } = humanizeNarration(t.narration); const prev = map.get(brand) || { brand, total: 0, count: 0, category: t.category, rewardable: Boolean(CATEGORY_REWARD_NOTES[t.category]?.rewardable), }; prev.total += t.amount; prev.count += 1; map.set(brand, prev); }); return Array.from(map.values()) .sort((a, b) => b.total - a.total) .slice(0, 5); }, [activeTransactions]); const simplifiedTransactions = useMemo(() => { return transactions .filter((t) => { if (selectedDay !== 'all' && t.date !== selectedDay) return false; if (selectedCategoryFocus !== 'all' && t.category !== selectedCategoryFocus) return false; if (spendFilter === 'credits') return t.entryType === 'CREDIT'; if (spendFilter === 'rewardable') return t.entryType === 'DEBIT' && CATEGORY_REWARD_NOTES[t.category]?.rewardable; if (spendFilter === 'non_rewardable') return t.entryType === 'DEBIT' && !CATEGORY_REWARD_NOTES[t.category]?.rewardable; return true; }) .sort((a, b) => b.date.localeCompare(a.date)); }, [transactions, selectedDay, selectedCategoryFocus, spendFilter]); const scoredCards = useMemo( () => scoreCardsForSpend(catalogCards, ledgerMetrics.categoryTotals, effectiveMonthlyIncome), [catalogCards, ledgerMetrics.categoryTotals, effectiveMonthlyIncome] ); const topFiveCards = useMemo(() => scoredCards.slice(0, 5), [scoredCards]); const topCard = topFiveCards[0] || scoredCards[0]; const selectedCard = topFiveCards.find((c) => c.id === pinnedCardId) || topCard; // Smart 2-card RuPay UPI companion detection const companionRupayCard = useMemo(() => { if (!selectedCard || selectedCard.network === 'RuPay') return null; return scoredCards.find((c) => c.network === 'RuPay' && c.annualFee === 0) || null; }, [selectedCard, scoredCards]); const emergencyBuffer = 25000; const sweepableBalance = Math.max(0, balanceTelemetry.closingBalance - emergencyBuffer); const idleCashAnnualGain = Math.round(sweepableBalance * 0.037); const totalAnnualSavings = (topCard?.netAnnualValue || 0) + ledgerMetrics.pausedSubSavingsAnnual + idleCashAnnualGain; const subscriptionRows = useMemo( () => transactions.filter((t) => t.category === 'Subscriptions'), [transactions] ); const handleUploadNewPdf = () => { if (parsingPdf) return; setParsingPdf(true); setTimeout(() => { const incoming = parsePdfStatementRows(uploadedPdfName); setTransactions((prev) => { const merged = mergeNormalizedLedger(prev, incoming); setStatusMessage(`+${merged.addedCount} rows merged`); return merged.rows; }); setParsingPdf(false); setPdfModalOpen(false); }, 700); }; const handleToggleOverspendDemo = () => { if (overspendSimActive) { setTransactions((prev) => prev.filter((t) => !String(t.id).startsWith('pdf-over-'))); setOverspendSimActive(false); setStatusMessage('Healthy balance restored'); } else { const spikeRows = parsePdfStatementRows(uploadedPdfName, 'overspend'); setTransactions((prev) => mergeNormalizedLedger(prev, spikeRows).rows); setOverspendSimActive(true); setStatusMessage('Overspend alert simulated'); } }; const handleImportSms = () => { const incoming = parseSmsAlertText(smsText); if (!incoming.length) return; setTransactions((prev) => { const merged = mergeNormalizedLedger(prev, incoming); setStatusMessage(`SMS +${merged.addedCount} merged`); return merged.rows; }); setSmsModalOpen(false); }; const handleCategoryChange = (id, newCategory) => { const derived = getKindAndTypeForCategory(newCategory); setTransactions((prev) => prev.map((row) => row.id === id ? { ...row, category: newCategory, entryType: derived.entryType, txnKind: derived.txnKind, userOverride: true, } : row ) ); }; const handleResetCategoryRule = (id) => { setTransactions((prev) => prev.map((row) => { if (row.id !== id) return row; const derived = getKindAndTypeForCategory(row.autoCategory); return { ...row, category: row.autoCategory, entryType: derived.entryType, txnKind: derived.txnKind, userOverride: false, }; }) ); }; const toggleSubscription = (id) => { setDisabledSubs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])); }; const handleToggleReminder = async () => { const next = !reminderEnabled; setReminderEnabled(next); if (next && typeof window !== 'undefined' && 'Notification' in window) { try { await Notification.requestPermission(); } catch { // Ignore blocked sandbox notification prompt } } setStatusMessage(next ? '5th Reminder Active' : 'Reminder Paused'); }; const handleUpsertCatalogCard = () => { if (!customCardJson.trim()) { const bonusCard = { id: `hsbc-travel-one-${Date.now()}`, name: 'HSBC TravelOne Edition', issuer: 'HSBC India', network: 'Mastercard', annualFee: 4999, feeWaiverSpend: 800000, minMonthlyIncome: 75000, monthlyCap: 8000, rates: { 'Travel & Commute': 0.08, 'Online Shopping': 0.03, 'Groceries & Dining': 0.04, 'UPI Scan & Pay': 0.02, 'Utilities & Bills': 0.01, Subscriptions: 0.02, }, highlights: 'Synced via daily update — 8% travel & 4% dining.', }; setCatalogCards((prev) => [bonusCard, ...prev]); setCatalogSyncMsg('Synced HSBC TravelOne Edition.'); return; } try { const parsed = JSON.parse(customCardJson); const list = Array.isArray(parsed) ? parsed : [parsed]; const valid = list.filter((c) => c && c.id && c.name && c.rates); if (!valid.length) { setCatalogSyncMsg('JSON must include id, name, and rates.'); return; } setCatalogCards((prev) => { const map = new Map(prev.map((c) => [c.id, c])); valid.forEach((c) => map.set(c.id, c)); return Array.from(map.values()); }); setCustomCardJson(''); setCatalogSyncMsg(`Upserted ${valid.length} card rule(s).`); } catch { setCatalogSyncMsg('Invalid JSON syntax.'); } }; if (!isAuthenticated) { return ; } const maxDaySpend = Math.max(1, ...dailyTimeline.map((d) => Math.max(d.totalSpend, d.totalCredit * 0.35))); const activeDayCount = Math.max(1, dailyTimeline.length); const dailyAvgSpend = Math.round(ledgerMetrics.realOutflowExSelf / 30); const peakDay = dailyTimeline.reduce( (best, cur) => (cur.totalSpend > (best?.totalSpend || 0) ? cur : best), dailyTimeline[0] || null ); const nonRewardableTotal = Math.max(0, ledgerMetrics.realOutflowExSelf - ledgerMetrics.rewardableSpend); const rewardableSharePct = Math.round( (ledgerMetrics.rewardableSpend / Math.max(1, ledgerMetrics.rewardableSpend + nonRewardableTotal)) * 100 ); const navItems = [ { id: 'home', label: 'Pulse & Balance', shortLabel: 'Pulse', icon: Sparkles }, { id: 'spending', label: 'Cashflow Digest', shortLabel: 'Spends', icon: Wallet }, { id: 'cards', label: `Top 5 Cards (${catalogCards.length})`, shortLabel: 'Top 5', icon: CreditCard }, ]; const annualRewardableProjected = ledgerMetrics.rewardableSpend * 12; return (
{/* V2 Floating Frosted Top Command Bar */}
{userName}’s Pulse
{accountMode === 'guest' ? ( Guest • Ephemeral ) : ( Saved )}
Avl: {formatINR(balanceTelemetry.closingBalance)} • {statusMessage}

{/* Desktop Center Segmented Pill Nav */}
{navItems.map((t) => { const Icon = t.icon; const active = activeTab === t.id; return ( setActiveTab(t.id)} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${ active ? 'bg-white text-[#0c221b] shadow-xs' : 'text-[#49655a] hover:text-[#0c221b]' }`} > {t.label} ); })}
{/* Right Quick Actions */}
{accountMode === 'guest' && ( { setUpgradeName('Rahul'); setUpgradeMobile(''); setUpgradeModalOpen(true); }} className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-600/30 text-amber-950 text-xs font-bold transition cursor-pointer" > Save History )} {overspendSimActive ? 'Reset Sim' : 'Sim Overspend'}  setPdfModalOpen(true)} className="px-3 py-1.5 rounded-xl sp-hero-dark text-white text-xs font-bold flex items-center gap-1.5 hover:opacity-95 transition cursor-pointer" > PDF 
{/* Mobile Native-Style Floating Glass Dock */}
{navItems.map((t) => { const Icon = t.icon; const active = activeTab === t.id; return ( setActiveTab(t.id)} className={`py-2 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${ active ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-300/25' : 'text-emerald-100/65 hover:text-white' }`} > {t.shortLabel} ); })}
{/* ================================================================ TAB 1: PULSE & RUNNING BALANCE ================================================================ */} {activeTab === 'home' && (
{/* High-Contrast Obsidian-Emerald Command Hero */}
{ledgerMetrics.cashflowStatus === 'OVERSPENDING' ? ( Overspending Alert • Debits Exceeded Credits ) : ledgerMetrics.cashflowStatus === 'TIGHT_BUFFER' ? ( Tight Buffer • {ledgerMetrics.savingsRatePct}% Saved ) : ( Healthy Pulse • {ledgerMetrics.savingsRatePct}% Net Savings Rate )}
{ledgerMetrics.netMonthlyCashflow >= 0 ? `You saved ${formatINR(ledgerMetrics.netMonthlyCashflow)} this cycle` : `Overspent by ${formatINR(Math.abs(ledgerMetrics.netMonthlyCashflow))} this cycle`}
Out of {formatINR(ledgerMetrics.totalCredited)} credited in your PDF, real spends were{' '} {formatINR(ledgerMetrics.realOutflowExSelf)} ({ledgerMetrics.spendToIncomePct}% utilization), leaving{' '} {formatINR(balanceTelemetry.closingBalance)} available.

{/* Floating Optimization Value Glass Pill */}
Unlockable Annual Value

+{formatINR(totalAnnualSavings)} /yr

setActiveTab('cards')} className="pt-1 inline-flex items-center gap-1 text-xs font-bold text-emerald-300 hover:text-emerald-200 cursor-pointer" > See Top 5 card match
{/* 4 Glass Telemetry Tiles Inside Hero */}
Opening Balance

{formatINR(balanceTelemetry.openingBalance)}

Cycle start

Total Credited

+{formatINR(ledgerMetrics.totalCredited)}

Salary {formatINR(ledgerMetrics.salaryCredited)}

Real Outflow

{formatINR(ledgerMetrics.realOutflowExSelf)}

Excl. {formatINR(ledgerMetrics.selfTransferOut)} self-move

Closing Available

{formatINR(balanceTelemetry.closingBalance)}

Low: {formatINR(balanceTelemetry.minBalance)} ({formatFriendlyDate(balanceTelemetry.minBalanceDate)})

{/* Sleek Inflow Utilization Meter */}
Inflow Utilization: {ledgerMetrics.spendToIncomePct}% spent Healthy target ≤ 75%
100 ? 'bg-rose-400' : ledgerMetrics.spendToIncomePct > 80 ? 'bg-amber-300' : 'bg-emerald-400' }`} style={{ width: `${Math.min(100, Math.max(6, ledgerMetrics.spendToIncomePct))}%` }} />
{/* Interactive Scrubber Balance Chart */}
Available Balance Trajectory
Hover or tap any node to inspect exact daily closing balance after credits & bills

5th Reminder (.ics)
{/* 3 Actionable Optimization Bento Cards */}
setActiveTab('cards')} className="group rounded-3xl sp-glass p-5 space-y-3 hover:bg-white/90 transition cursor-pointer" >
01 • Best Card Upgrade
+{formatINR(topCard?.netAnnualValue || 0)}/yr

{topCard?.name} calibrated from your{' '} {formatINR(effectiveMonthlyIncome)}/mo PDF income.

02 • Idle Balance Sweep
+{formatINR(idleCashAnnualGain)}/yr

Retain {formatINR(emergencyBuffer)} cushion & auto-sweep{' '} {formatINR(sweepableBalance)} at ~6.7% FD yield.

setActiveTab('spending')} className="group rounded-3xl sp-glass p-5 space-y-3 hover:bg-white/90 transition cursor-pointer" >
03 • Recurring & Fees
{formatINR(ledgerMetrics.pausedSubSavingsAnnual || ledgerMetrics.feesAndSubs * 12)}/yr

{ledgerMetrics.pausedSubSavingsAnnual > 0 ? 'Saved from paused subscriptions.' : `${formatINR(ledgerMetrics.feesAndSubs)}/mo in subscriptions & avoidable bank charges.`}

)} {/* ================================================================ TAB 2: VISUAL CASHFLOW & SPENDS DIGEST ================================================================ */} {activeTab === 'spending' && (
{/* Cashflow Split Header */}
Simplified PDF Digest • {activeDayCount} Active Days
+{formatINR(ledgerMetrics.totalCredited)} In vs {formatINR(ledgerMetrics.realOutflowExSelf)} Out
setSmsModalOpen(true)} className="px-4 py-2.5 rounded-2xl sp-hero-dark text-white text-xs font-bold inline-flex items-center gap-2 self-start hover:opacity-95 transition cursor-pointer" > Paste Bank SMS
{/* Segmented Rewardability Bar */}
{rewardableSharePct}% Card-Rewardable ({formatINR(ledgerMetrics.rewardableSpend)}) {100 - rewardableSharePct}% 0%-Reward Rent & P2P ({formatINR(nonRewardableTotal)})
Closing Balance

{formatINR(balanceTelemetry.closingBalance)}

Daily Spend Pace

{formatINR(dailyAvgSpend)}/d

Peak Spend Day

{peakDay ? `${formatFriendlyDate(peakDay.date)} (${formatINR(peakDay.totalSpend)})` : '—'}

Net Cycle Delta

= 0 ? 'text-[#0f766e]' : 'text-rose-700' }`} > {ledgerMetrics.netMonthlyCashflow >= 0 ? '+' : ''} {formatINR(ledgerMetrics.netMonthlyCashflow)}

{/* Credits Pill Strip */}
Verified Inflows & Credits (+{formatINR(ledgerMetrics.totalCredited)})
Salary credits calibrate card eligibility automatically

setSpendFilter(spendFilter === 'credits' ? 'all' : 'credits')} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${ spendFilter === 'credits' ? 'bg-[#0d2921] text-white' : 'bg-emerald-600/12 text-[#0f5c55] hover:bg-emerald-600/20' }`} > {spendFilter === 'credits' ? 'Showing Credits ×' : 'Isolate Credits'}
{Object.entries(ledgerMetrics.creditTotals).map(([cat, amt]) => { const vis = CATEGORY_VISUALS[cat] || { icon: ArrowDownLeft, short: cat }; const Icon = vis.icon; return (
{vis.short}

{cat}

+{formatINR(amt)}
); })}
{/* Interactive Daily Spend Rhythm */}
Daily Rhythm Strip
Tap any bar to filter that date • Emerald dots indicate credit inflows

{selectedDay !== 'all' && ( setSelectedDay('all')} className="px-3 py-1 rounded-full bg-[#0d2921] text-white text-xs font-bold cursor-pointer" > {formatFriendlyDate(selectedDay)} × )}
{dailyTimeline.map((d) => { const baseVal = d.totalSpend > 0 ? d.totalSpend : d.totalCredit * 0.25; const heightPct = Math.max(16, Math.round((baseVal / maxDaySpend) * 100)); const isSelected = selectedDay === d.date; const mostlyRewardable = d.rewardable >= d.totalSpend * 0.5 && d.totalSpend > 0; return ( setSelectedDay(isSelected ? 'all' : d.date)} className={`group flex flex-col items-center gap-1.5 p-1.5 rounded-2xl transition cursor-pointer ${ isSelected ? 'bg-[#0d2921]/10 ring-1 ring-[#0d2921]' : 'hover:bg-white/70' }`} > {d.totalCredit > 0 && ( )} {d.totalSpend > 0 ? d.totalSpend >= 1000 ? `${(d.totalSpend / 1000).toFixed(1)}k` : d.totalSpend : `+${Math.round(d.totalCredit / 1000)}k`}
0 ? 'bg-emerald-500' : mostlyRewardable ? 'bg-[#0f766e]/85 group-hover:bg-[#0f766e]' : 'bg-[#94aca1] group-hover:bg-[#759184]' }`} style={{ height: `${heightPct}%` }} />
{formatFriendlyDate(d.date)}
 ); })}
{/* Spend Buckets Bento + Top Merchants */}
Interactive Spend Buckets
Tap a bucket to drill down

{selectedCategoryFocus !== 'all' && ( setSelectedCategoryFocus('all')} className="text-xs font-bold text-[#0f766e] hover:underline cursor-pointer" > Reset filter )}
{Object.entries(ledgerMetrics.categoryTotals) .sort((a, b) => b[1] - a[1]) .map(([cat, amt]) => { const meta = CATEGORY_REWARD_NOTES[cat] || { rewardable: false }; const vis = CATEGORY_VISUALS[cat] || { icon: Wallet, short: cat, bestRate: 0 }; const Icon = vis.icon; const sharePct = Math.round( (amt / Math.max(1, ledgerMetrics.realOutflowExSelf)) * 100 ); const isFocused = selectedCategoryFocus === cat; const estMonthlyCashback = Math.round(amt * (vis.bestRate || 0)); return ( setSelectedCategoryFocus(isFocused ? 'all' : cat)} className={`text-left rounded-2xl border p-4 transition cursor-pointer flex flex-col justify-between gap-3 ${ isFocused ? 'bg-[#0d2921] text-white border-[#0d2921] shadow-md' : 'bg-white/70 hover:bg-white border-[#10261f]/8' }`} >
{vis.short}

{formatINR(amt)}

{sharePct}%
{meta.rewardable ? `Potential: +${formatINR(estMonthlyCashback)}/mo cashback` : 'Excluded from credit card rewards (0%)'}

 ); })}
Top Merchants
Humanized from bank codes

{topMerchants.map((m, idx) => (
{idx + 1}
{m.brand}

{m.count}x • {m.rewardable ? 'Reward eligible' : '0% category'}

{formatINR(m.total)}
))}
{/* Subscriptions Simulator */} {subscriptionRows.length > 0 && (
Recurring Auto-Debits
Toggle pause to simulate higher monthly savings and closing balance

{subscriptionRows.map((sub) => { const paused = disabledSubs.includes(sub.id); const clean = humanizeNarration(sub.narration); return (
{clean.brand}

{formatINR(sub.amount)}/mo • Saves {formatINR(sub.amount * 12)}/yr

toggleSubscription(sub.id)} className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer ${ paused ? 'bg-emerald-600/15 text-[#0f5c55]' : 'bg-[#0d2921] text-white hover:opacity-90' }`} > {paused ? 'Paused ✓' : 'Pause Sim'}
); })}
)} {/* Clean Activity Cards with Custom Category Popover */}
{[ { id: 'all', label: 'All Activity' }, { id: 'credits', label: 'Money In' }, { id: 'rewardable', label: 'Rewardable' }, { id: 'non_rewardable', label: '0% Rent & P2P' }, ].map((f) => ( setSpendFilter(f.id)} className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${ spendFilter === f.id ? 'bg-[#0d2921] text-white shadow-2xs' : 'bg-white/70 text-[#425e53] hover:bg-white' }`} > {f.label} ))}
setShowRawPdfText((v) => !v)} className="text-xs font-semibold text-[#527064] hover:text-[#0c221b] cursor-pointer" > {showRawPdfText ? 'Hide PDF narration' : 'Inspect PDF narration'}
{simplifiedTransactions.map((row) => { const clean = humanizeNarration(row.narration); const vis = CATEGORY_VISUALS[row.category] || { icon: Wallet, bestRate: 0 }; const Icon = vis.icon; const isCredit = row.entryType === 'CREDIT'; const isRewardable = !isCredit && CATEGORY_REWARD_NOTES[row.category]?.rewardable; const potentialBack = Math.round(row.amount * (vis.bestRate || 0)); const runningBalAfter = balanceTelemetry.balanceById.get(row.id); return (
{clean.brand} {row.userOverride && ( Custom )}

{formatFriendlyDate(row.date)} • {clean.subtitle}

{runningBalAfter != null && (
Bal: {formatINR(runningBalAfter)}

)} {showRawPdfText && (
{row.narration}

)}
{isCredit ? `+${formatINR(row.amount)}` : formatINR(row.amount)}

{isCredit ? 'Inflow' : isRewardable ? `Up to +${formatINR(potentialBack)}` : '0% Rule'}
Category rule
handleCategoryChange(row.id, nextCat)} /> {row.userOverride && ( handleResetCategoryRule(row.id)} title="Reset to auto-detected category" className="p-1.5 rounded-full bg-white border border-[#10261f]/12 text-[#425e53] hover:text-[#0c221b] cursor-pointer" > )}
); })}
)} {/* ================================================================ TAB 3: V2 METALLIC 3D TOP 5 CARDS & FEE-WAIVER ENGINE ================================================================ */} {activeTab === 'cards' && (
{/* Income Calibration & Catalog Sync Bar */}
setManualIncomeOverride(null)} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer sp-num ${ manualIncomeOverride === null ? 'bg-white text-[#0c221b] shadow-2xs' : 'text-[#49655a]' }`} > Auto PDF Salary ({formatINR(ledgerMetrics.salaryCredited || 75000)}/mo) {[ { label: '₹25k/mo', val: 25000 }, { label: '₹75k/mo', val: 75000 }, { label: '₹1.5L+/mo', val: 160000 }, ].map((opt) => ( setManualIncomeOverride(opt.val)} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${ manualIncomeOverride === opt.val ? 'bg-white text-[#0c221b] shadow-2xs' : 'text-[#49655a]' }`} > {opt.label} ))}
{ setCatalogSyncMsg(''); setCatalogModalOpen(true); }} className="px-3.5 py-2 rounded-2xl bg-white/85 hover:bg-white border border-[#10261f]/12 text-xs font-bold text-[#0c221b] flex items-center gap-1.5 shadow-2xs transition cursor-pointer" > Catalog Sync
{/* Metallic 3D Card Spotlight + Fee Waiver Progress */} {selectedCard && (
{selectedCard.issuer}
{/* Metallic EMV Chip SVG */}
•••• 4829
StatementPulse Verified

{selectedCard.name}

{selectedCard.network}
{selectedCard.id === topCard?.id ? '#1 Highest Net Value' : 'Selected Spotlight'}
{selectedCard.name}
+{formatINR(selectedCard.netAnnualValue)}/yr

Net ~{formatINR(selectedCard.monthlyNetValue)}/mo after fee

{selectedCard.highlights}

{/* Annual Fee Waiver Progress Tracker */}
{selectedCard.annualFee === 0 ? 'Lifetime Free Card (₹0 Annual Fee)' : selectedCard.feeWaived ? `Annual Fee (${formatINR(selectedCard.annualFee)}) Auto-Waived ✓` : `Fee Waiver Progress (${formatINR(annualRewardableProjected)} / ${formatINR(selectedCard.feeWaiverSpend)})`} Cap: {formatINR(selectedCard.monthlyCap)}/mo
{selectedCard.annualFee > 0 && selectedCard.feeWaiverSpend > 0 && (
)}
{selectedCard.topDrivers.map((d) => ( {d.category}: {(d.rate * 100).toFixed(1)}% (+{formatINR(d.monthlyEarned)}/mo) ))}
)} {/* Smart 2-Card RuPay UPI Companion Recommendation */} {companionRupayCard && (ledgerMetrics.categoryTotals['UPI Scan & Pay'] || 0) > 0 && (
Zero-Fee 2-Card Combo Tip

Pair {selectedCard?.name} with {companionRupayCard.name} (₹0 Fee)

Covers your {formatINR(ledgerMetrics.categoryTotals['UPI Scan & Pay'])}/mo merchant QR scans on RuPay UPI without extra annual fees.

setPinnedCardId(companionRupayCard.id)} className="px-4 py-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/15 text-xs font-bold shrink-0 cursor-pointer" > Inspect RuPay Card
)} {/* Top 5 Ranked Grid */}
{topFiveCards.map((card, i) => { const isSelected = selectedCard?.id === card.id; return ( setPinnedCardId(card.id)} className={`text-left rounded-3xl p-5 transition cursor-pointer space-y-2.5 ${ isSelected ? 'bg-[#0d2921] text-white shadow-lg' : 'sp-glass hover:bg-white/90 text-[#0c221b]' }`} >
#{i + 1} Match +{formatINR(card.netAnnualValue)}/yr
{card.name}

{card.issuer} • {card.network} {card.effectiveFee === 0 ? '₹0 Fee' : `Fee ${formatINR(card.effectiveFee)}`}
 ); })}
)}
{/* Guest -> Mobile Upgrade Modal */} {upgradeModalOpen && (
Save Guest Analysis to Mobile
setUpgradeModalOpen(false)} className="cursor-pointer">
Persist your current PDF cashflow and category rules so they load automatically next month.

{upgradeName}
 setUpgradeName(e.target.value)} placeholder="Your name" className="w-full rounded-2xl border border-[#10261f]/12 bg-[#f4f8f6] px-4 py-2.5 text-sm font-semibold text-[#0c221b] outline-none" /> 
{upgradeMobile}
 setUpgradeMobile(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="111 or 10-digit mobile number" className="w-full rounded-2xl border border-[#10261f]/12 bg-[#f4f8f6] px-4 py-2.5 text-sm font-semibold text-[#0c221b] outline-none sp-num" /> Save & Persist History
)} {/* Upload PDF Modal */} {pdfModalOpen && (
Merge Bank Statement PDF
setPdfModalOpen(false)} className="cursor-pointer">
No file chosen { const f = e.target.files?.[0]; if (f) setUploadedPdfName(f.name); }} className="hidden" />
modalPdfRef.current?.click()} className="rounded-2xl border-2 border-dashed border-[#0f766e]/35 hover:border-[#0f766e] bg-[#f4f8f6] p-6 text-center cursor-pointer transition" >
{uploadedPdfName}

Deduplicates existing rows & updates running balance

{parsingPdf && } {parsingPdf ? 'Extracting Telemetry...' : 'Parse & Re-Rank Top 5'}
)} {/* Offline SMS Parser Modal */} {smsModalOpen && (
Offline Credit / Spend SMS Parser
setSmsModalOpen(false)} className="cursor-pointer">
Paste bank/UPI alerts — detects CREDITED inflows, spends, and Avl Bal stamps offline.

 setSmsText(e.target.value)}
              className="w-full rounded-2xl border border-[#10261f]/12 bg-[#f4f8f6] p-3.5 text-xs font-mono text-[#0c221b] outline-none"
            />
            <button
              type="button"
              onClick={handleImportSms}
              className="w-full py-3 rounded-2xl sp-hero-dark text-white text-xs font-bold cursor-pointer"
            >
              Parse Alerts & Update Balance
            </button>
          </div>
        </div>
      )}

      {/* Catalog Upgrade Modal */}
      {catalogModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#071712]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-[2rem] sp-glass bg-white/95 p-6 space-y-4 animate-fade-up">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0c221b]">Card Rule Sync ({catalogCards.length} Cards)</h3>
              <button type="button" onClick={() => setCatalogModalOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4 text-[#4b665c]" />
              </button>
            </div>
            <p className="text-xs text-[#425e53]">
              Leave blank to simulate a daily catalog update, or paste a custom card rule JSON.
            </p>
            <textarea
              rows={4}
              value={customCardJson}
              onChange={(e) => setCustomCardJson(e.target.value)}
              placeholder='{"id":"custom-1","name":"Custom Card","issuer":"HSBC India","network":"Visa","annualFee":0,"monthlyCap":3000,"rates":{"Online Shopping":0.06}}'
              className="w-full rounded-2xl border border-[#10261f]/12 bg-[#f4f8f6] p-3.5 text-[11px] font-mono text-[#0c221b] outline-none"
            />
            {catalogSyncMsg && (
              <p className="text-xs font-semibold text-[#0f766e] flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                {catalogSyncMsg}
              </p>
            )}
            <button
              type="button"
              onClick={handleUpsertCatalogCard}
              className="w-full py-3 rounded-2xl sp-hero-dark text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-300" />
              <span>Sync Catalog</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#faf9f6] text-[#0f172a] flex flex-col items-center justify-center p-6 text-center space-y-3">
          <AlertCircle className="w-7 h-7 text-rose-600" />
          <p className="text-sm font-bold">Something went wrong.</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="px-4 py-2 rounded-xl bg-[#0f172a] text-white text-xs font-bold cursor-pointer"
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <StatementPulseApp />
    </ErrorBoundary>
  );
}
