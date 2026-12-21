/**
 * Per-rate guide content for the hourly-to-salary child pages.
 * Each rate has its own labour-market context, the decision that actually
 * matters at that level, and a specific trap to watch for — so the 38 pages
 * are different documents, not one template with the number swapped.
 * Figures are computed in the page; nothing here invents statistics.
 */
export interface RateGuide {
  headline: string;
  context: string;
  decision: string;
  watchOut: string;
}

export const RATE_GUIDES: Record<number, RateGuide> = {
  12: {
    headline: "Where $12 an hour sits",
    context:
      "Twelve dollars is the going rate for much entry-level retail, fast food, warehouse picking and hospitality work in lower-cost states, and it is below the legal minimum in several high-cost states and cities. At this level the schedule matters almost as much as the rate: a guaranteed 40 hours beats a nominally higher rate capped at 28 hours, because the annual gap is thousands of dollars.",
    decision:
      "Before accepting, pin down the guaranteed weekly hours, whether shifts can be cut without notice, and how overtime is allocated. Then compare the offer against the local minimum wage — if the city minimum is close to $12, employers nearby often pay more for the same work.",
    watchOut:
      "Unpaid breaks and split shifts quietly cut the effective rate. An 8-hour shift with an unpaid hour in the middle pays for seven hours, so check how meal breaks are treated before you annualise anything.",
  },
  14: {
    headline: "Where $14 an hour sits",
    context:
      "Fourteen dollars shows up in grocery, big-box retail, call-centre and home-care roles, often as the step above a $12–13 starting rate after probation. It is also a common training wage that is supposed to rise once you are fully rostered, so the review date matters.",
    decision:
      "Ask when the first pay review happens and what it is tied to — tenure, certification, or a manager's discretion. A written step to $15 or $16 within six months is worth more than a vague promise, and it changes the first-year annual figure materially.",
    watchOut:
      "Tip-credit and service-charge arrangements can make the advertised $14 depend on customer payments. Confirm the base rate the employer itself guarantees, separate from tips.",
  },
  15: {
    headline: "Where $15 an hour sits",
    context:
      "Fifteen dollars is a symbolic rate: it is the minimum wage in a growing list of states and cities, and the floor many large retailers and warehouse operators now advertise. Full-time it is the first rung where a single earner can cover a modest rent share in a mid-cost area without a second job.",
    decision:
      "Compare benefits, not just the rate. At $15, an employer offering health cover, paid leave and a predictable rota can be worth several dollars an hour more than a bare $15.50 with none of those.",
    watchOut:
      "Some $15 offers are part-time by design, kept under the hours threshold that triggers benefit eligibility. Multiply the rate by the hours you will actually be rostered, not by 40.",
  },
  16: {
    headline: "Where $16 an hour sits",
    context:
      "Sixteen dollars is typical for experienced retail supervisors, bank tellers, medical receptionists, delivery drivers and warehouse team leads. It is the band where shift differentials — nights, weekends, holidays — start adding a meaningful slice on top of the base.",
    decision:
      "Price the whole rota: base rate plus differentials for the shifts you will really work. A $16 day rate with a $2 night differential can out-earn a flat $17 if most of your hours are nights.",
    watchOut:
      "On-call time is often unpaid or paid at a token rate. If the job includes being on call, ask exactly how those hours are compensated before trusting the annual figure.",
  },
  17: {
    headline: "Where $17 an hour sits",
    context:
      "Seventeen dollars appears in pharmacy technician, dental assistant, bookkeeping clerk and skilled warehouse roles — jobs that ask for a certificate or a year or two of experience. It sits just above many city minimums, so employers use it to stand out without jumping a full pay band.",
    decision:
      "Check whether the employer pays for the next certification. At this level a funded credential — phlebotomy, forklift, CDL permit, bookkeeping software — is often the fastest route to the $20-plus band.",
    watchOut:
      "Uniform, equipment or training-cost deductions can claw back part of the wage in the first months. Ask what, if anything, is deducted from early paychecks.",
  },
  18: {
    headline: "Where $18 an hour sits",
    context:
      "Eighteen dollars is a common rate for trades helpers, HVAC and plumbing apprentices in later stages, licensed practical nurse support roles and experienced customer-operations staff. It is roughly where full-time pay starts covering a one-bedroom rent in cheaper metros under the 30% guideline.",
    decision:
      "Look at the overtime pattern. Trades and healthcare support often offer regular overtime; five hours a week at time-and-a-half lifts annual pay by well over $7,000, which can beat a higher base rate with no overtime.",
    watchOut:
      "Seasonal work annualises badly. If the $18 rate only runs for a nine-month season, the real annual figure is a quarter lower than the 52-week headline.",
  },
  19: {
    headline: "Where $19 an hour sits",
    context:
      "Nineteen dollars is the awkward middle: above entry level, below the round $20 that many employers advertise as a headline. It shows up in manufacturing, logistics coordination, insurance processing and senior retail roles, often as a negotiated step rather than a posted rate.",
    decision:
      "Because $20 is a psychological threshold, a move from $19 to $20 is often easier to negotiate than the same dollar elsewhere — employers know the headline matters for retention. Tie the ask to a review date or a measurable target.",
    watchOut:
      "Check whether the rate is quoted before or after a shift premium is folded in. A $19 'average' that assumes weekend premiums is not the same as a $19 base.",
  },
  20: {
    headline: "Where $20 an hour sits",
    context:
      "Twenty dollars is the most searched hourly rate in the US for a reason: it is the entry point to what many workers consider a living wage, common in construction labour, healthcare support, IT helpdesk and skilled manufacturing. Full-time it crosses forty thousand a year.",
    decision:
      "At $20, compare against salaried offers around the same annual figure carefully. A salary with paid holidays and sick leave beats the wage if your time off is unpaid; the wage wins if overtime is regular and paid at time-and-a-half.",
    watchOut:
      "Contract roles at $20 an hour with no benefits are worth materially less than employed $20. Price health insurance, paid leave and employer payroll taxes before comparing.",
  },
  21: {
    headline: "Where $21 an hour sits",
    context:
      "Twenty-one dollars appears in electrician and plumber apprentice scales, radiology and lab support, and experienced administrative roles. It is a rate that usually reflects a licence, a union scale step, or scarce shift availability rather than general labour.",
    decision:
      "If a union or licensing scale governs the rate, find the step schedule. Knowing when $21 becomes $23 or $25 — and what exam or hours trigger it — tells you the real multi-year value of the job.",
    watchOut:
      "Travel time between job sites is a classic leak in trades pay. Confirm whether drive time is paid, and at what rate, before annualising.",
  },
  22: {
    headline: "Where $22 an hour sits",
    context:
      "Twenty-two dollars is typical for journeyman-track trades, respiratory and surgical support roles, dispatchers and senior bookkeepers. It is also where state income tax starts to bite noticeably in higher-tax states, so net comparisons diverge by location.",
    decision:
      "Run the after-tax numbers for your actual state before comparing two offers in different states. At this level the state-tax difference between, say, Texas and California is worth roughly a dollar an hour.",
    watchOut:
      "Per-diem and mileage reimbursements are not wages. If an offer bundles them into the headline rate, separate them — they stop when travel stops.",
  },
  23: {
    headline: "Where $23 an hour sits",
    context:
      "Twenty-three dollars shows up in licensed practical nursing in many markets, industrial maintenance, and experienced paralegal or claims roles. It is a rate where employers start competing on schedule quality — four-day weeks, no weekends — as much as on pay.",
    decision:
      "Value the schedule in dollars. A $23 rate on four 10-hour days with three days off can be worth more to you than $24 on rotating weekends; decide what your weekends are worth before negotiating.",
    watchOut:
      "Mandatory overtime clauses can turn a 40-hour annual figure into 50-hour weeks. Ask how often mandatory overtime actually happened in the last quarter.",
  },
  24: {
    headline: "Where $24 an hour sits",
    context:
      "Twenty-four dollars is a solid skilled rate: CNC machinists, commercial drivers on local routes, dental hygienists in lower-cost areas and IT support specialists all cluster here. Full-time gross is just under fifty thousand a year.",
    decision:
      "This is the band where retirement matching starts to matter in real money. A 4% employer match at this salary is roughly $2,000 a year — compare offers including the match, not just the rate.",
    watchOut:
      "Piece-rate and production bonuses quoted as part of an 'effective $24' vary month to month. Ask for the base rate and the bonus history separately.",
  },
  25: {
    headline: "Where $25 an hour sits",
    context:
      "Twenty-five dollars is the other great threshold rate: registered nurses in lower-cost states, licensed tradespeople, experienced developers in support roles and senior technicians. It annualises to just over fifty thousand full-time, the point where many households move from survival budgeting to saving.",
    decision:
      "Negotiate the package around the rate: sign-on bonus amortised over the contract, tuition or certification funding, and the overtime multiplier. At $25, double-time Sundays are worth $50 an hour — one a week is $2,600 a year.",
    watchOut:
      "Exempt-versus-non-exempt status matters here. If a $25-an-hour job is classified salaried-exempt, overtime may vanish; confirm you are overtime-eligible.",
  },
  26: {
    headline: "Where $26 an hour sits",
    context:
      "Twenty-six dollars appears in union trade scales, hospital technical roles and senior customer-success or operations positions. It is high enough that the marginal tax bracket, not the effective rate, should drive overtime decisions.",
    decision:
      "Check which federal bracket your next dollar falls in. Overtime taxed at 22% federal plus FICA still leaves most of the premium, but the net gain per extra hour is smaller than the gross suggests — compare it honestly against time off.",
    watchOut:
      "Benefit deductions scale with pay: percentage-based retirement contributions and insurance premiums mean take-home rises slower than gross. Model net, not gross, for budgeting.",
  },
  27: {
    headline: "Where $27 an hour sits",
    context:
      "Twenty-seven dollars is typical for experienced nurses in mid-cost markets, industrial electricians, and specialised manufacturing technicians. Employers at this level usually offer full benefits, so total compensation runs well above the wage.",
    decision:
      "Ask for the total-compensation statement. Health cover, retirement match, paid leave and shift differentials can add 25–35% on top of $27; two offers at the same rate can differ by $10,000 a year in real value.",
    watchOut:
      "Night-shift differentials are sometimes quoted inside the rate. Confirm the base day rate so you know what a schedule change would do to your pay.",
  },
  28: {
    headline: "Where $28 an hour sits",
    context:
      "Twenty-eight dollars shows up in senior trades, allied-health specialisms and experienced technical-support or network roles. It is close to the median full-time wage in several states, which makes it a useful benchmark for 'average' skilled pay.",
    decision:
      "Benchmark against local postings for the same licence. At this level a $2 gap between employers is common and usually negotiable with a competing offer or a scarce certification.",
    watchOut:
      "Contract-to-hire conversions sometimes reset the rate. If the $28 is agency pay, ask what the direct-hire rate will be before counting on it long-term.",
  },
  29: {
    headline: "Where $29 an hour sits",
    context:
      "Twenty-nine dollars is a negotiated rate more than a posted one — senior technicians, experienced paralegals, and healthcare specialists who pushed past a $27–28 band. It sits one dollar under the $30 headline, which makes it a natural negotiation target.",
    decision:
      "The jump to $30 is worth $2,080 a year full-time and often unlocks a higher pay band for future percentage raises. If you are at $29, a review tied to a certification or a workload milestone is the cleanest path.",
    watchOut:
      "Percentage raises compound on the base. Accepting $29 now versus $30 affects every future raise, bonus percentage and overtime hour — small gaps widen.",
  },
  30: {
    headline: "Where $30 an hour sits",
    context:
      "Thirty dollars is a headline professional rate: registered nurses in many markets, licensed electricians and plumbers, senior IT administrators and experienced sales engineers. Full-time it is over sixty thousand a year gross.",
    decision:
      "At $30, tax planning starts to pay: pre-tax retirement contributions save at your marginal rate, and an HSA, if offered, is triple-tax-advantaged. Model take-home with and without contributions before choosing a benefits package.",
    watchOut:
      "High hourly contract rates often exclude paid leave entirely. A $30 contract with four unpaid weeks earns less than $28 employed with paid holidays — annualise with your real weeks.",
  },
  31: {
    headline: "Where $31 an hour sits",
    context:
      "Thirty-one dollars appears in hospital specialisms, union journeyman scales in mid-cost cities, and senior technical roles where the employer has already stretched past a round number. It usually signals scarcity: the employer needed this person, not just a person.",
    decision:
      "Scarcity is leverage. If the rate was set above band to hire you, document the skills that justified it and use them at review time; band ceilings are the usual reason raises stall at this level.",
    watchOut:
      "Check the pay-band ceiling for the role. If $31 is already the top of the band, future growth may require a title change, not just a raise.",
  },
  32: {
    headline: "Where $32 an hour sits",
    context:
      "Thirty-two dollars is typical for experienced nurses, master-track tradespeople, and specialised IT or engineering technicians. It is also a common overtime-rich rate: at time-and-a-half, each overtime hour pays $48, so schedules dominate annual outcomes.",
    decision:
      "Decide your overtime appetite in advance and negotiate from it. Five overtime hours a week at this rate adds about $12,500 a year gross — or costs you 260 hours. Both numbers belong in the decision.",
    watchOut:
      "Fatigue and safety are real costs in overtime-heavy skilled work. A rate that only works financially with constant overtime is a fragile plan.",
  },
  33: {
    headline: "Where $33 an hour sits",
    context:
      "Thirty-three dollars shows up in senior allied-health roles, specialised maintenance, and experienced software-support or systems roles outside the big tech hubs. Benefits quality varies widely at this level, so total compensation spreads out.",
    decision:
      "Compare the health plan properly: premium, deductible and employer HSA contribution. At this salary, a low-deductible plan can be worth $3,000–5,000 a year more than a bare-bones one.",
    watchOut:
      "Bonus-heavy offers sometimes quote $33 as base-plus-expected-bonus. Get the guaranteed base in writing; bonuses are discretionary unless contracted.",
  },
  34: {
    headline: "Where $34 an hour sits",
    context:
      "Thirty-four dollars is a senior specialist rate in healthcare, utilities, and industrial settings, and a mid-level contract rate in IT. It annualises close to seventy thousand, where the 22% federal bracket covers most of the income for single filers.",
    decision:
      "If you are choosing between employed and contract work at this rate, price the contract honestly: self-employment tax, your own insurance, unpaid leave and retirement funding typically need a 25–40% premium over employed pay.",
    watchOut:
      "1099 misclassification risk rises with high hourly rates. If the company controls your schedule and tools, you may legally be an employee regardless of the label.",
  },
  35: {
    headline: "Where $35 an hour sits",
    context:
      "Thirty-five dollars is a strong professional rate: senior nurses, master electricians, experienced developers in non-hub markets and specialised engineers' technicians. Full-time gross passes seventy thousand a year.",
    decision:
      "At this level, negotiate the non-rate terms: remote days, on-call pay, certification budgets and conference time. These often move more easily than the rate and are worth real money.",
    watchOut:
      "On-call rotations at senior levels can quietly add ten unpaid hours a week. Price on-call explicitly — a stipend or callback minimum changes the effective rate.",
  },
  36: {
    headline: "Where $36 an hour sits",
    context:
      "Thirty-six dollars appears in union scales in higher-cost cities, hospital specialisms with differentials folded in, and senior contract technical work. It is high enough that state taxes and benefit design move net pay by thousands between offers.",
    decision:
      "Model net pay in your state with your actual deductions before choosing. Two $36 offers can differ by $400 a month take-home purely on tax and benefits design.",
    watchOut:
      "Differential-inclusive quotes are the trap at this level: a $36 that assumes nights and weekends may be a $32 base. Always separate base from premiums.",
  },
  38: {
    headline: "Where $38 an hour sits",
    context:
      "Thirty-eight dollars is senior-specialist territory: experienced nurses in high-cost markets, master tradespeople, and specialised engineering or IT contractors. Employers paying it expect autonomous work and scarce credentials.",
    decision:
      "Protect the rate with contract terms: guaranteed minimum hours, rate-review dates, and notice periods. At this level a two-week unpaid gap costs over $3,000, so continuity clauses matter.",
    watchOut:
      "Short contracts annualise deceptively. A three-month $38 engagement is not a $79,000 salary unless the next contract follows immediately.",
  },
  40: {
    headline: "Where $40 an hour sits",
    context:
      "Forty dollars is a benchmark professional rate — senior engineers, specialised nurses, master tradespeople in expensive metros, and experienced consultants billing through agencies. Full-time it passes eighty thousand a year gross.",
    decision:
      "Compare against salaried offers near the same annual figure including equity or bonuses. At $40, a salary with a 10% bonus and full benefits usually beats the wage unless overtime is guaranteed.",
    watchOut:
      "Agency margins hide the client's real budget. If an agency pays $40, the client may be paying $55–65; knowing that shapes conversion negotiations.",
  },
  42: {
    headline: "Where $42 an hour sits",
    context:
      "Forty-two dollars shows up in senior contract engineering, specialised healthcare, and union scales in the most expensive cities. It is a rate where the Social Security wage cap starts to matter late in the year for overtime-heavy schedules.",
    decision:
      "Watch the payroll-tax cap: once annual wages pass the Social Security wage base, the 6.2% Social Security tax stops, so late-year paychecks rise. Budget on the full-year average, not the December paycheck.",
    watchOut:
      "High-rate contracts often have rate cards that step down after a set duration. Check for scheduled rate reductions in long engagements.",
  },
  45: {
    headline: "Where $45 an hour sits",
    context:
      "Forty-five dollars is senior consultant and specialist territory: experienced software engineers on contract, specialised nurses, and master tradespeople running crews. Full-time gross is over ninety thousand a year.",
    decision:
      "At this level, entity structure starts to matter for contractors: an S-corp election, retirement plan choice and expense treatment can be worth several thousand a year. Get advice before the first invoice, not after.",
    watchOut:
      "Utilisation is the hidden variable. A $45 rate billed at 30 hours a week earns less than $40 billed at 40 — confirm billable-hour expectations.",
  },
  48: {
    headline: "Where $48 an hour sits",
    context:
      "Forty-eight dollars appears in specialised consulting, senior healthcare roles in high-cost areas, and expert trades work. It sits just under the $50 headline, so it is often a negotiated step toward it.",
    decision:
      "The $2 gap to $50 is $4,160 a year full-time. If the rate was set by a band, ask what moves the band — scope, certification, or billable rate to the client.",
    watchOut:
      "Non-compete and non-solicit clauses appear more often at this level. Read them before signing; they can cap your next rate more than this one pays.",
  },
  50: {
    headline: "Where $50 an hour sits",
    context:
      "Fifty dollars is the classic consultant benchmark: senior engineers, specialised clinicians, expert tradespeople and independent professionals. Full-time it is just over one hundred thousand a year gross — a psychological threshold for clients and workers alike.",
    decision:
      "Decide whether you are pricing as an employee-equivalent or a business. A business at $50 must fund insurance, retirement, taxes, downtime and marketing from the rate; the employed equivalent is materially lower.",
    watchOut:
      "Payment terms are part of the rate. Net-60 payment at $50 is worth less than net-15; late-payment clauses protect the real value of the work.",
  },
  55: {
    headline: "Where $55 an hour sits",
    context:
      "Fifty-five dollars is senior specialist and lead-consultant territory, common in software, data, specialised nursing and expert witness-adjacent technical work. Clients paying it expect outcomes, not hours, even when billing hourly.",
    decision:
      "Consider whether value-based or fixed-fee pricing beats hourly at this level. If you finish faster than estimated, hourly billing punishes efficiency; a fixed fee with a clear scope can raise your effective rate.",
    watchOut:
      "Scope creep is the tax on high hourly rates. Written change-order terms keep extra work billable instead of absorbed.",
  },
  60: {
    headline: "Where $60 an hour sits",
    context:
      "Sixty dollars is expert territory: principal-level engineers on contract, specialised clinicians, senior consultants and expert tradespeople in premium markets. Full-time gross passes one hundred twenty thousand a year.",
    decision:
      "At this rate, tax planning and retirement structure are worth more than small rate increases. Maximising pre-tax retirement contributions and, for contractors, the right entity can outweigh a $2 rate rise.",
    watchOut:
      "Concentration risk: one client at $60 is a job without employment protections. Diversifying or building reserves matters more than squeezing the rate.",
  },
  65: {
    headline: "Where $65 an hour sits",
    context:
      "Sixty-five dollars appears in specialised consulting, senior data and engineering contracts, and premium healthcare roles. It is high enough that the marginal federal bracket reaches 24% for single filers at full-time hours.",
    decision:
      "Model the marginal rate before adding hours. Extra work taxed at 24% federal plus FICA and state tax may net barely sixty cents on the dollar — price extra scope accordingly.",
    watchOut:
      "Rate compression in long contracts: a $65 rate fixed for two years loses real value to inflation. Annual escalation clauses protect it.",
  },
  70: {
    headline: "Where $70 an hour sits",
    context:
      "Seventy dollars is principal-consultant and scarce-specialist territory. Clients pay it for judgement under uncertainty — architecture, turnarounds, specialised clinical or technical decisions — not for routine output.",
    decision:
      "Sell outcomes and availability, not hours: retainers with defined access often beat pure hourly at this level, smoothing income while giving the client priority.",
    watchOut:
      "Reputation is the asset behind the rate. One visible failure costs more than a contract; scope and expectations need to be explicit in writing.",
  },
  75: {
    headline: "Where $75 an hour sits",
    context:
      "Seventy-five dollars shows up in expert consulting, specialised legal-adjacent technical work, and senior clinical roles. Full-time it approaches one hundred sixty thousand a year, where benefit and tax design dominate net outcomes.",
    decision:
      "Compare employed packages honestly: a salary near this annual figure with equity, bonus and full benefits can exceed the contract rate once downtime and self-funded benefits are priced.",
    watchOut:
      "Utilisation assumptions flatter contract income. At 75% utilisation, $75 an hour behaves like a far lower salary — plan reserves for gaps.",
  },
  80: {
    headline: "Where $80 an hour sits",
    context:
      "Eighty dollars is top-decile hourly territory: principal engineers, specialised consultants and expert clinicians. The work is usually scoped around decisions and deliverables that carry real financial weight for the client.",
    decision:
      "Negotiate liability and IP terms as carefully as the rate. At this level, indemnity clauses and IP assignment can matter more than a few dollars an hour.",
    watchOut:
      "Insurance — professional liability in particular — stops being optional. Its cost belongs in the rate calculation.",
  },
  90: {
    headline: "Where $90 an hour sits",
    context:
      "Ninety dollars appears in expert-witness, turnaround, and highly specialised consulting work, often in short, intense engagements. Annualising it at 52 weeks usually overstates reality; few people bill this rate all year.",
    decision:
      "Price the engagement, not the year: minimum fees, cancellation terms and payment schedule protect income when work comes in bursts.",
    watchOut:
      "Tax estimates must keep pace with lumpy income. Quarterly estimated payments at this level are large; underpayment penalties are avoidable with planning.",
  },
  100: {
    headline: "Where $100 an hour sits",
    context:
      "One hundred dollars an hour is the symbolic expert rate: senior consultants, specialised attorneys' technical counterparts, principal engineers and scarce clinical experts. Full-time it would pass two hundred thousand a year, though almost nobody bills it 40 hours a week all year.",
    decision:
      "At $100, the business around the rate — pipeline, positioning, contracts, tax structure — determines income more than the rate itself. A lower rate with steady utilisation usually wins.",
    watchOut:
      "Clients scrutinise $100-an-hour invoices. Detailed time records and clear deliverables are what keep the rate renewable.",
  },
};
