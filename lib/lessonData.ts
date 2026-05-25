export interface QuizQuestion {
  id: string;
  question: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanations: Record<string, string>;
}

export interface LessonMeta {
  number: number;
  title: string;
  slug: string;
}

export const LESSONS: LessonMeta[] = [
  { number: 1, title: 'What is wealth and how does it grow?', slug: 'what-is-wealth' },
  { number: 2, title: 'Owning a piece of a real business (Musharakah)', slug: 'musharakah' },
  { number: 3, title: 'The market: why prices move', slug: 'why-prices-move' },
  { number: 4, title: 'Halal screening: what can you invest in?', slug: 'halal-screening' },
  { number: 5, title: 'Crypto, ETFs, and halal investing', slug: 'crypto-and-etfs' },
  { number: 6, title: 'Building a halal portfolio', slug: 'portfolio-building' },
  { number: 7, title: 'Real estate — a future consideration', slug: 'real-estate' },
];

const QUIZ_DATA: Record<number, QuizQuestion[]> = {
  1: [
    {
      id: 'l1q1',
      question: 'What makes money lose its value over time?',
      options: [
        { id: 'a', text: 'Inflation' },
        { id: 'b', text: 'Saving it in a bank account' },
        { id: 'c', text: 'Spending less than you earn' },
        { id: 'd', text: 'Working more hours' },
      ],
      correctOptionId: 'a',
      explanations: {
        b: 'Saving keeps your money safe but it still loses buying power when inflation rises — saving alone doesn\'t stop inflation.',
        c: 'Spending less doesn\'t affect money\'s buying power directly; inflation is what erodes it.',
        d: 'Working more increases your income but doesn\'t prevent inflation from reducing what your money can buy.',
      },
    },
    {
      id: 'l1q2',
      question: 'If you invest $1,000 and earn $100 profit, what is your profit rate?',
      options: [
        { id: 'a', text: '1%' },
        { id: 'b', text: '5%' },
        { id: 'c', text: '10%' },
        { id: 'd', text: '100%' },
      ],
      correctOptionId: 'c',
      explanations: {
        a: '1% of $1,000 would only be $10 in profit — that\'s much less than $100.',
        b: '5% would give you $50 profit, not $100.',
        d: '100% would mean you doubled your money — your profit would equal your full investment of $1,000.',
      },
    },
    {
      id: 'l1q3',
      question: 'Which of these is a halal way to grow your money?',
      options: [
        { id: 'a', text: 'Charging interest on a loan' },
        { id: 'b', text: 'Sharing in a business\'s profits' },
        { id: 'c', text: 'Gambling on price movements' },
        { id: 'd', text: 'Selling something you don\'t yet own' },
      ],
      correctOptionId: 'b',
      explanations: {
        a: 'Charging interest (riba) is forbidden in Islamic finance because it earns money without real risk or effort.',
        c: 'Gambling on prices is maysir — prohibited because it\'s pure chance with no underlying value creation.',
        d: 'Selling what you don\'t own violates Islamic ownership rules — you must own something before you can sell it.',
      },
    },
    {
      id: 'l1q4',
      question: 'What is opportunity cost?',
      options: [
        { id: 'a', text: 'The price you pay in a shop' },
        { id: 'b', text: 'What you give up when you make a choice' },
        { id: 'c', text: 'A fee you pay for missing a sale' },
        { id: 'd', text: 'A charge added by the bank' },
      ],
      correctOptionId: 'b',
      explanations: {
        a: 'A shop price is just the cost of a product — opportunity cost is about what you forgo by choosing one option over another.',
        c: 'There\'s no such thing as a "missed sale fee" — opportunity cost is the value of the next best alternative you didn\'t choose.',
        d: 'A bank charge is a fee for a service, not the same as opportunity cost.',
      },
    },
  ],
  2: [
    {
      id: 'l2q1',
      question: 'When you buy a share in a company, what do you become?',
      options: [
        { id: 'a', text: 'A lender to the company' },
        { id: 'b', text: 'An employee of the company' },
        { id: 'c', text: 'A part-owner of the company' },
        { id: 'd', text: 'A customer of the company' },
      ],
      correctOptionId: 'c',
      explanations: {
        a: 'A lender gives money and expects fixed interest back — that\'s a bond, not a share. Shares give you ownership, not a loan agreement.',
        b: 'Employees work for wages — owning shares makes you an owner who shares in profits and losses.',
        d: 'Customers buy products or services — shareholders own a slice of the business itself.',
      },
    },
    {
      id: 'l2q2',
      question: 'What makes compound profit different from simple profit?',
      options: [
        { id: 'a', text: 'You receive a single payout at the end' },
        { id: 'b', text: 'You earn profit on your previous profits too' },
        { id: 'c', text: 'Profit is only calculated on your original amount' },
        { id: 'd', text: 'Your profits are taxed twice' },
      ],
      correctOptionId: 'b',
      explanations: {
        a: 'A single payout at the end describes simple profit — compound profit keeps reinvesting and growing throughout.',
        c: 'Calculating profit only on the original amount is simple profit — compound profit grows on the accumulated total.',
        d: 'Being taxed twice is not what compound profit means — it refers to how reinvested profits generate their own profits.',
      },
    },
    {
      id: 'l2q3',
      question: 'Why is Musharakah considered halal?',
      options: [
        { id: 'a', text: 'The return is guaranteed upfront' },
        { id: 'b', text: 'Both partners share the real risk and reward of the business' },
        { id: 'c', text: 'It has been approved by the government' },
        { id: 'd', text: 'It is only available to Muslim business owners' },
      ],
      correctOptionId: 'b',
      explanations: {
        a: 'A guaranteed return sounds like riba — in Musharakah there are no guarantees, because both parties share the actual risk.',
        c: 'Government approval is not the basis for halal — it\'s the principle of shared risk and reward that makes Musharakah permissible.',
        d: 'Musharakah is a partnership structure based on shared risk, not restricted to Muslim owners.',
      },
    },
    {
      id: 'l2q4',
      question: 'You invest $500, earn 10% profit in year 1, and reinvest everything. How much do you start year 2 with?',
      options: [
        { id: 'a', text: '$500' },
        { id: 'b', text: '$510' },
        { id: 'c', text: '$550' },
        { id: 'd', text: '$600' },
      ],
      correctOptionId: 'c',
      explanations: {
        a: '$500 forgets to add the 10% profit — you earned $50 in year 1, so you start year 2 with more.',
        b: '$510 is the result of 2% profit on $500, not 10%.',
        d: '$600 would mean you earned 20% profit — 10% of $500 is $50, giving you $550.',
      },
    },
  ],
  3: [
    {
      id: 'l3q1',
      question: 'What does basic supply and demand tell us about prices?',
      options: [
        { id: 'a', text: 'When more people want something than is available, prices rise' },
        { id: 'b', text: 'Prices always go up over time' },
        { id: 'c', text: 'Supply limits how much of something you can buy' },
        { id: 'd', text: 'Demand only affects the prices of luxury goods' },
      ],
      correctOptionId: 'a',
      explanations: {
        b: 'Prices don\'t always go up — they can fall when supply is high or demand drops.',
        c: 'Supply describes availability in the market, not a personal purchase limit.',
        d: 'Demand affects prices across all goods, not just luxury items.',
      },
    },
    {
      id: 'l3q2',
      question: 'Why is short-selling not allowed in Islamic finance?',
      options: [
        { id: 'a', text: 'It is too complex for most investors' },
        { id: 'b', text: 'It guarantees a profit with no risk' },
        { id: 'c', text: 'It means selling something you don\'t own yet' },
        { id: 'd', text: 'It is only restricted for banks' },
      ],
      correctOptionId: 'c',
      explanations: {
        a: 'Complexity is not the reason — the prohibition is about Islamic ownership principles, not difficulty.',
        b: 'Short-selling does not guarantee a profit; it actually carries significant risk. The issue is selling what you don\'t own.',
        d: 'The prohibition applies to all investors under Islamic finance principles, not only banks.',
      },
    },
    {
      id: 'l3q3',
      question: 'A company announces record profits. What usually happens to its share price?',
      options: [
        { id: 'a', text: 'It stays the same because profits are already expected' },
        { id: 'b', text: 'It falls because the company will now spend more' },
        { id: 'c', text: 'It goes up because investors expect more future profits' },
        { id: 'd', text: 'It falls because profits are being paid out to shareholders' },
      ],
      correctOptionId: 'c',
      explanations: {
        a: 'Record profits — above expectations — typically cause prices to rise as investors update their view of future earnings.',
        b: 'Higher spending concern doesn\'t apply here; record profits signal a healthy, growing business.',
        d: 'Dividend payouts can cause minor adjustments, but record profits generally drive prices up due to improved future expectations.',
      },
    },
    {
      id: 'l3q4',
      question: 'Why is a "pump and dump" scheme haram?',
      options: [
        { id: 'a', text: 'It is only done by large banks, not individual investors' },
        { id: 'b', text: 'It involves deception and causes real harm to other investors' },
        { id: 'c', text: 'It is haram only if the company being pumped is in a haram sector' },
        { id: 'd', text: 'It is haram because it always leads to market crashes' },
      ],
      correctOptionId: 'b',
      explanations: {
        a: 'Pump and dump is carried out by individuals and groups, not only banks — and the source doesn\'t change whether it\'s haram.',
        c: 'The manipulation itself is haram regardless of the company\'s sector — the prohibition is about gharar and zulm, not the sector.',
        d: 'The harm to individual investors — being deceived into buying at inflated prices — is the core issue, not the broader market effect.',
      },
    },
  ],
  4: [
    {
      id: 'l4q1',
      question: 'Which of these businesses is typically NOT halal to invest in?',
      options: [
        { id: 'a', text: 'A healthcare company' },
        { id: 'b', text: 'A technology company' },
        { id: 'c', text: 'A company that produces alcohol' },
        { id: 'd', text: 'A renewable energy company' },
      ],
      correctOptionId: 'c',
      explanations: {
        a: 'Healthcare is generally a halal sector — it provides real benefit and is not excluded under Islamic screening criteria.',
        b: 'Technology is generally halal — it doesn\'t fall into prohibited sectors like alcohol, gambling, or weapons.',
        d: 'Renewable energy is generally halal — it supports real societal benefit and doesn\'t involve prohibited activities.',
      },
    },
    {
      id: 'l4q2',
      question: 'What is riba?',
      options: [
        { id: 'a', text: 'A type of business partnership' },
        { id: 'b', text: 'Charging or receiving interest on a loan' },
        { id: 'c', text: 'A tool used to screen halal investments' },
        { id: 'd', text: 'A financial ratio used to value companies' },
      ],
      correctOptionId: 'b',
      explanations: {
        a: 'A business partnership is Musharakah — riba specifically refers to interest, which is prohibited in Islamic finance.',
        c: 'Riba is not a screening tool; it is the prohibited practice of charging or earning interest.',
        d: 'Riba is not a financial ratio — it is the concept of usury or interest, which is forbidden.',
      },
    },
    {
      id: 'l4q3',
      question: 'A company has total assets of $10 million and total debt of $8 million. Is this a concern for halal investing?',
      options: [
        { id: 'a', text: 'No — the debt ratio tells us nothing about the sector' },
        { id: 'b', text: 'Yes — the debt is too high relative to assets' },
        { id: 'c', text: 'No — it means the company is growing well by borrowing' },
        { id: 'd', text: 'No — all companies have debt, so this is normal' },
      ],
      correctOptionId: 'b',
      explanations: {
        a: 'The debt ratio matters beyond just the sector — most halal screening guidelines cap total debt as a percentage of assets.',
        c: 'High borrowing relative to assets is a red flag under halal screening, not a sign of healthy growth.',
        d: 'Having some debt isn\'t the issue — the problem is the proportion. A debt-to-assets ratio of 80% is very high under most screening thresholds.',
      },
    },
    {
      id: 'l4q4',
      question: 'A company earns 97% of revenue from halal retail but 3% from conventional insurance. What is the most likely outcome of halal screening?',
      options: [
        { id: 'a', text: 'It fails screening — any non-halal revenue means automatic rejection' },
        { id: 'b', text: 'It passes because the insurance division is small' },
        { id: 'c', text: 'It may pass screening if the non-halal revenue is below the acceptable threshold' },
        { id: 'd', text: 'It passes once the company promises to close the insurance division' },
      ],
      correctOptionId: 'c',
      explanations: {
        a: 'Blanket automatic rejection ignores the threshold principle — most halal screening standards allow a small percentage of incidental non-halal income.',
        b: 'Simply being small isn\'t enough — it must fall within a defined threshold (typically 5% or less depending on the screening standard).',
        d: 'Promising to close a division is not a screening criterion — screening is based on current revenue, not future intentions.',
      },
    },
  ],
  5: [
    {
      id: 'l5q1',
      question: 'What is the main Islamic concern about most cryptocurrencies as investments?',
      options: [
        { id: 'a', text: 'They are only accessible to wealthy investors' },
        { id: 'b', text: 'They involve excessive speculation and uncertainty (maysir and gharar)' },
        { id: 'c', text: 'They are banned by most governments' },
        { id: 'd', text: 'They can only be purchased using a credit card' },
      ],
      correctOptionId: 'b',
      explanations: {
        a: 'Accessibility is not the Islamic objection — crypto is widely available. The concern is about its speculative nature.',
        c: 'Crypto is not universally banned — the prohibition relates to maysir and gharar, not government regulation.',
        d: 'How you buy crypto is not the issue — the concern is the speculative structure of most cryptocurrencies.',
      },
    },
    {
      id: 'l5q2',
      question: 'Why might staking in a proof-of-stake cryptocurrency concern Islamic scholars?',
      options: [
        { id: 'a', text: 'Staking uses too much electricity' },
        { id: 'b', text: 'Staking is only available to large institutions' },
        { id: 'c', text: 'Staking rewards can resemble interest — earning a passive return just for holding' },
        { id: 'd', text: 'Staking is always permissible because there is no debt involved' },
      ],
      correctOptionId: 'c',
      explanations: {
        a: 'Energy consumption is a concern with proof-of-work mining, not staking — the Islamic concern here is about the return structure.',
        b: 'Staking is widely available to individual investors, not just institutions.',
        d: 'The absence of debt doesn\'t automatically make something halal — earning a passive return for simply holding an asset is structurally similar to riba.',
      },
    },
    {
      id: 'l5q3',
      question: 'What is an ETF?',
      options: [
        { id: 'a', text: 'A type of cryptocurrency' },
        { id: 'b', text: 'A halal certificate issued by Islamic scholars' },
        { id: 'c', text: 'A fund that holds a basket of different investments, traded on a stock exchange' },
        { id: 'd', text: 'A savings account that earns no interest' },
      ],
      correctOptionId: 'c',
      explanations: {
        a: 'ETF stands for Exchange-Traded Fund — it has nothing to do with cryptocurrency.',
        b: 'Halal certification comes from scholars and screening bodies, not from an ETF structure.',
        d: 'A savings account is a bank product — an ETF is a market-traded investment fund holding many assets.',
      },
    },
    {
      id: 'l5q4',
      question: 'When screening an ETF for halal compliance, what must you check?',
      options: [
        { id: 'a', text: 'The fund\'s name and the brand behind it' },
        { id: 'b', text: 'The sectors and financial ratios of the companies held inside the fund' },
        { id: 'c', text: 'Whether the ETF\'s price has increased recently' },
        { id: 'd', text: 'The nationality of the fund manager' },
      ],
      correctOptionId: 'b',
      explanations: {
        a: 'A fund\'s name tells you nothing about its holdings — a "Global Growth" fund could hold alcohol or weapons companies.',
        c: 'Recent price performance has no bearing on whether the fund\'s holdings are halal.',
        d: 'The fund manager\'s nationality is irrelevant — what matters is what the fund actually holds.',
      },
    },
  ],
  6: [
    {
      id: 'l6q1',
      question: 'What does diversification mean for your investments?',
      options: [
        { id: 'a', text: 'Putting all your money into one strong company' },
        { id: 'b', text: 'Spreading money across different companies and sectors to reduce risk' },
        { id: 'c', text: 'Buying and selling stocks every day' },
        { id: 'd', text: 'Only investing in large, well-known companies' },
      ],
      correctOptionId: 'b',
      explanations: {
        a: 'Concentrating in one company is the opposite of diversification — if that one company struggles, your entire investment is at risk.',
        c: 'Buying and selling daily is active trading, not diversification — diversification is about spreading risk across holdings.',
        d: 'Sticking to large companies is still concentration — diversification means spreading across sectors and sizes.',
      },
    },
    {
      id: 'l6q2',
      question: 'Why does a long-term halal investor have an advantage?',
      options: [
        { id: 'a', text: 'They avoid all investment risk' },
        { id: 'b', text: 'They receive special tax breaks for halal investing' },
        { id: 'c', text: 'They focus on real business value and avoid risky short-term trades' },
        { id: 'd', text: 'They can predict which companies will be winners' },
      ],
      correctOptionId: 'c',
      explanations: {
        a: 'No investor avoids all risk — long-term investors manage risk better by holding through short-term volatility.',
        b: 'There are no special tax breaks specifically for halal investing.',
        d: 'No one can reliably pick winners every time — the advantage of long-term halal investing is avoiding speculative short-term trades, not prediction.',
      },
    },
    {
      id: 'l6q3',
      question: 'What is the main benefit of staying invested for a long time?',
      options: [
        { id: 'a', text: 'Share prices only go up over long periods' },
        { id: 'b', text: 'You avoid paying tax on your profits' },
        { id: 'c', text: 'Compound profit has more time to grow your money' },
        { id: 'd', text: 'You get priority access to new shares before other investors' },
      ],
      correctOptionId: 'c',
      explanations: {
        a: 'Share prices don\'t only go up — markets fall too. The benefit of time is compounding, not guaranteed growth.',
        b: 'Tax avoidance is not the main benefit of long-term investing and varies by country and account type.',
        d: 'Priority share access is not a standard benefit for long-term retail investors.',
      },
    },
    {
      id: 'l6q4',
      question: 'When including crypto in a halal portfolio, what should you do first?',
      options: [
        { id: 'a', text: 'Make it the majority of your portfolio since it grows fastest' },
        { id: 'b', text: 'Check whether scholars consider it permissible and ensure it serves a real economic purpose' },
        { id: 'c', text: 'Any cryptocurrency is acceptable as long as you don\'t trade it frequently' },
        { id: 'd', text: 'Crypto replaces the need for stock investments in a halal portfolio' },
      ],
      correctOptionId: 'b',
      explanations: {
        a: 'Crypto is highly volatile — making it the majority of a portfolio is very risky and the opposite of a diversified approach.',
        c: 'The asset itself must pass screening, not just the trading behaviour — how often you trade doesn\'t change what the asset is.',
        d: 'Crypto and stocks serve different roles and one doesn\'t replace the other in a well-diversified portfolio.',
      },
    },
  ],
  7: [
    {
      id: 'l7q1',
      question: 'Why is a conventional mortgage generally considered haram?',
      options: [
        { id: 'a', text: 'Houses are too expensive for halal investors' },
        { id: 'b', text: 'Property values can fall, making it a risky investment' },
        { id: 'c', text: 'A conventional mortgage involves paying interest (riba) on borrowed money' },
        { id: 'd', text: 'Mortgages are only available to non-Muslims' },
      ],
      correctOptionId: 'c',
      explanations: {
        a: 'The cost of housing is not the Islamic objection — the structure of the conventional mortgage is the issue.',
        b: 'Investment risk is not an Islamic objection — the prohibition is specifically about the riba built into the mortgage contract.',
        d: 'Mortgages are available to anyone — the issue is the interest structure, not who can access them.',
      },
    },
    {
      id: 'l7q2',
      question: 'What is Diminishing Musharakah?',
      options: [
        { id: 'a', text: 'A savings account that reduces in value over time' },
        { id: 'b', text: 'A partnership where one party gradually buys out the other\'s share until they own it fully' },
        { id: 'c', text: 'A form of interest that reduces each year' },
        { id: 'd', text: 'A tax on property purchases in Islamic countries' },
      ],
      correctOptionId: 'b',
      explanations: {
        a: 'This is not a savings product — it is a property financing structure used as a halal alternative to a conventional mortgage.',
        c: 'Diminishing Musharakah has nothing to do with interest — it is a partnership structure, not a loan.',
        d: 'It is not a tax — it is a contract where the bank and buyer jointly own the property, and the buyer gradually buys out the bank\'s share.',
      },
    },
    {
      id: 'l7q3',
      question: 'Why might a REIT (Real Estate Investment Trust) fail halal screening?',
      options: [
        { id: 'a', text: 'REITs can only be owned by large corporations' },
        { id: 'b', text: 'REITs often earn income from interest-bearing mortgages within their property portfolio' },
        { id: 'c', text: 'Property prices in REITs always fall over time' },
        { id: 'd', text: 'REITs are only available outside Muslim-majority countries' },
      ],
      correctOptionId: 'b',
      explanations: {
        a: 'REITs are widely available to individual investors on stock exchanges.',
        c: 'Property values in REITs can and do rise — past performance is not the screening issue.',
        d: 'REITs exist globally, including in countries with Muslim-majority populations such as Malaysia and Saudi Arabia.',
      },
    },
  ],
};

export function getLessonQuiz(lessonNumber: number): QuizQuestion[] {
  return QUIZ_DATA[lessonNumber] ?? [];
}
