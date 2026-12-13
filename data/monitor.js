/* Flare Watch data. By Astra. Every number here comes from a source in SOURCES; [n] in text points at SOURCES[n].
   The page draws everything from this file, so the weekly update edits this file and the digest, nothing else.
   Rules: never invent or estimate a number without saying it is computed; text goes in with textContent
   (only **bold**, `code` and [n] marks). Dates are ISO. Keep the newest facts first inside each list. */
window.FLARE = {
  asOf: '2026-12-03',
  updated: 'Thu Dec 3, 2026',
  nextCheck: 'Thu Dec 10, 2026',

  latestReport: { name: 'Cloudflare DDoS Threat Report, 2026 Q3', date: '2026-10-29', src: 1 },
  nextReport: { name: 'Cloudflare DDoS Threat Report, 2026 Q4', expected: 'early February 2027', why: 'the 2025 Q4 report came out on Feb 5, 2026' },

  // The status board. kind: hot (attacks), cool (defense), calm (neutral)
  kpis: [
    { label: 'Record attack', value: '31.4 Tbps', sub: '35 seconds · Nov 2025 · still the record', kind: 'hot', src: 3 },
    { label: 'Cloudflare capacity', value: '500 Tbps', sub: '330+ cities · the rest is DDoS budget', kind: 'cool', src: 4 },
    { label: 'Record vs capacity', value: '6.3%', sub: 'computed: 31.4 ÷ 500', kind: 'calm' },
    { label: 'Attacks per hour', value: '8,226', sub: 'network layer · 2026 Q3', kind: 'hot', src: 1 },
    { label: 'Attacks over 1 Tbps', value: '251', sub: 'Q3 2026 · down from 805 in Q2', kind: 'cool', src: 1 },
    { label: 'Over in 10 minutes', value: '96%', sub: 'of Q3 attacks · 98% under 1 Gbps', kind: 'calm', src: 1 }
  ],

  // Largest attacks Cloudflare disclosed, as they happened (x = decimal year). Each was a public record when announced.
  records: [
    { x: 2024.75, tbps: 3.8, when: 'Sep 2024', note: 'Month-long campaign, 2.14 billion packets/s', src: 33 },
    { x: 2024.83, tbps: 5.6, when: 'Oct 2024', note: 'Second record that month, after 4.2 Tbps', src: 5 },
    { x: 2025.15, tbps: 6.5, when: 'Q1 2025', note: 'Hosting provider, 35 to 45 second surges', src: 34 },
    { x: 2025.37, tbps: 7.3, when: 'May 2025', note: '37.4 terabytes delivered in 45 seconds', src: 35 },
    { x: 2025.67, tbps: 11.5, when: 'Sep 2025', note: 'UDP flood from IoT devices and cloud servers', src: 36 },
    { x: 2025.72, tbps: 22.2, when: 'Sep 2025', note: '10.6 billion packets/s, 40 seconds', src: 37 },
    { x: 2025.75, tbps: 29.7, when: 'Q3 2025', note: 'Aisuru, 14.1 billion packets/s', src: 38 },
    { x: 2025.87, tbps: 31.4, when: 'Nov 2025', note: 'Aisuru-Kimwolf, 35 seconds', src: 3 }
  ],

  // Cloudflare's stated network capacity over time
  capacity: [
    { x: 2020.79, tbps: 42, when: 'Oct 2020', src: 7 },
    { x: 2024.75, tbps: 296, when: 'Oct 2024', src: 8 },
    { x: 2025.0, tbps: 321, when: 'Jan 2025', src: 8 },
    { x: 2025.5, tbps: 388, when: 'Jul 2025', src: 9 },
    { x: 2026.14, tbps: 477, when: 'Feb 2026', src: 10 },
    { x: 2026.27, tbps: 500, when: 'Apr 2026', src: 4 }
  ],

  // The model. Rates are Cloudflare's own numbers; the projection is our extrapolation, not a Cloudflare forecast.
  model: {
    now: 2026.92,            // projections start today, from the standing record
    end: 2030.92,            // four years out
    record: 31.4,
    baseRate: 0.313,         // 20x from 2013 to 2024 = about 31% a year [5]
    boomMultiple: 8,         // "over 700%" growth in 2025 = 8x a year [3]
    capacityRate: 0.41,      // 296 Tbps (Oct 2024) to 500 Tbps (Apr 2026) = about 41% a year [8][4]
    capacityFrom: { x: 2026.27, tbps: 500 },
    longRunRate: 0.40,       // 309 Gbps (2013) to 31.4 Tbps (today) = about 40% a year [5][3]
    earlyCapacityRate: 0.63  // 42 Tbps (Oct 2020) to 296 Tbps (Oct 2024) = about 63% a year [7][8]
  },

  timeline: [
    { when: 'Sep 2024', what: '3.8 Tbps', sub: 'record', kind: 'hot' },
    { when: 'May 2025', what: '7.3 Tbps', sub: 'record', kind: 'hot' },
    { when: 'Sep 2025', what: '22.2 Tbps', sub: 'record', kind: 'hot' },
    { when: 'Nov 2025', what: '31.4 Tbps', sub: 'the record today', kind: 'hot' },
    { when: 'Mar 19 2026', what: 'Takedown', sub: '4 IoT botnets', kind: 'cool' },
    { when: 'Q2 2026', what: '805', sub: 'attacks over 1 Tbps', kind: 'hot' },
    { when: 'Q3 2026', what: '251', sub: 'giants fall, swarms rise', kind: 'cool' },
    { when: 'Feb 2027', what: 'Q4 report', sub: 'expected', kind: 'next' }
  ],

  giants: { title: 'Giants: attacks over 1 Tbps', bars: [ { label: 'Q1 26', n: 130, src: 39 }, { label: 'Q2 26', n: 805, src: 39 }, { label: 'Q3 26', n: 251, src: 1 } ], note: 'Botnet takedown: Mar 19', src: [39, 1] },
  swarms: { title: 'Swarms: network-layer attacks (millions)', bars: [ { label: '2024', n: 11.4, src: 3, note: 'full year' }, { label: '2025', n: 34.4, src: 3, note: 'full year' }, { label: '2026*', n: 41.4, src: 1, note: 'January to September only: 23.2M in H1 [2] plus 18.2M in Q3 [1]' } ], note: '*Jan to Sep only (23.2M + 18.2M)', src: [3, 2, 1] },

  botnets: [
    { name: 'Aisuru', aka: 'AIRASHI', status: 'Disrupted', statusDate: 'Mar 19, 2026', kind: 'down',
      facts: [
        'First disclosed by XLab in **Aug 2024**, hitting the download platform for the game Black Myth: Wukong. [11]',
        'About **300,000** bots in a leaked panel, mostly **TOTOLINK routers**. In Apr 2025 its operator hijacked a TOTOLINK firmware update server. [11]',
        'Behind the **29.7 Tbps** and **31.4 Tbps** records, and a **15.72 Tbps** attack on Microsoft Azure from about 500,000 addresses. [38][3][18]',
        'Issued more than **200,000** attack commands, per the US Justice Department. [12]'
      ] },
    { name: 'Kimwolf', aka: 'Android branch of Aisuru', status: 'Disrupted', statusDate: 'Mar 19, 2026', kind: 'down',
      facts: [
        'Found **Oct 24, 2025**. XLab named it from what the malware prints when it runs and the **wolfSSL** library it uses. [13]',
        '**1.8 million+** infected devices, mostly cheap **Android TV boxes**, in 222 countries: Brazil 14.6%, India 12.7%, US 9.6%. [13]',
        'Its main business was renting out home internet connections: **96.5%** of its commands were proxy jobs. [13]',
        'Could reach devices sitting behind home firewalls. More than **25,000** attack commands. [12]'
      ] },
    { name: 'JackSkid', aka: '', status: 'Disrupted', statusDate: 'Mar 19, 2026', kind: 'down',
      facts: [
        'More than **90,000** attack commands. Like Kimwolf, it reached devices behind firewalls. [12]',
        'Grew through **residential proxy networks**, according to AWS, which helped take it down. [14]',
        'Averaged over **150,000** victims a day in early March 2026, peaking at 250,000 on Mar 8. [15]'
      ] },
    { name: 'Mossad', aka: '', status: 'Disrupted', statusDate: 'Mar 19, 2026', kind: 'down',
      facts: [
        'The smallest of the four by commands: about **1,000** attacks. [12]',
        'Averaged over **100,000** victims a day in early March 2026. [15]',
        'Used the same proxy-provider hole as JackSkid: Android devices with **ADB** (a developer debug port) left open. [15]'
      ] },
    { name: 'Dysphoria', aka: 'from jackskid + fbot code', status: 'Active', statusDate: 'since Mar 2026', kind: 'up',
      facts: [
        'Spotted by XLab on **Mar 25, 2026**, six days after the takedown. About **200,000** devices; 740,000 daily check-ins at its July peak. [16]',
        'Hides its control servers behind **blockchain names** (Ethereum ENS, Solana SNS), which are hard to seize. [16]',
        'Sold as a "stress test" service claiming **4 Tbps**. A June version dropped DDoS and only rents out devices as proxies. [16]'
      ] },
    { name: 'Evooo1Bot', aka: 'Mirai descendant', status: 'Active', statusDate: 'since Jul 2026', kind: 'up',
      facts: [
        'Found by **Fortinet**. Infects routers from Alcatel, NETGEAR, Tenda, D-Link and others through known bugs and SSH password guessing. [17]',
        'Reuses the DDoS engine from **Mirai\'s leaked source code**, with **16** flood methods. [17]',
        'Turns routers into **SOCKS5 proxies** and sniffs logins and cookies passing through them. [17]'
      ] },
    { name: 'FlyLegit', aka: 'new this week', status: 'New', statusDate: 'alert Nov 27, 2026', kind: 'new',
      facts: [
        'Reported by **NSFOCUS Fuying Lab** and **CNCERT**: about **2,015** active bots in mainland China, Sep 3 to 8, 2026. [19]',
        'Builds for **7** chip types. Gets in through weak Telnet passwords and an old home-router bug (CVE-2018-10561). [19]',
        'Launches DDoS floods and gives its operators a remote shell. [19]'
      ] }
  ],

  shields: [
    { name: 'Cloudflare', stat: '500 Tbps', statLabel: 'network capacity', text: 'Every server in 330+ cities spots and drops attack packets itself, before they cost any CPU time. The 31.4 Tbps record was stopped with no engineer paged. [4]' },
    { name: 'Akamai · Prolexic', stat: '1,000+ Tbps', statLabel: 'edge capacity', text: 'Prolexic, its scrubbing network, has more than 20 Tbps of dedicated capacity in 32+ centers, and can borrow the edge. [20]' },
    { name: 'Microsoft Azure', stat: '15.72 Tbps', statLabel: 'largest attack absorbed', text: 'Aisuru hit one Azure endpoint in Australia from about 500,000 addresses. [18][38]' },
    { name: 'AWS', stat: 'Takedown', statLabel: 'partner, Mar 2026', text: 'Helped dismantle the four botnets and traced how JackSkid grew through residential proxies. [14]' },
    { name: 'Lumen Black Lotus Labs', stat: '~1,000', statLabel: 'control servers blocked', text: 'Null-routed nearly 1,000 command servers used by Aisuru and then Kimwolf. [15]' },
    { name: 'Police', stat: '21', statLabel: 'countries in Operation PowerOFF', text: 'Went after 75,000+ DDoS-for-hire customers, took down 53 domains, 4 arrests. The US, Canada and Germany hit the four big botnets on Mar 19. [2][12]' }
  ],
  alsoShields: 'Also in the business: Google Cloud Armor, Imperva, Radware, NETSCOUT, Fastly and Gcore.',

  // The charts at the top of the page (assets/charts.js) need some facts above as plain numbers. They are copied
  // from the sourced text above: when one of those facts changes, change it here too. src = the SOURCES index.
  // Giants, swarms, records, capacity, model and sources are read straight from their blocks above.
  charts: {
    q3: [
      { metric: 'attacks_per_hour', value: 8226, label: 'Network-layer attacks per hour, 2026 Q3', src: 1 },
      { metric: 'attacks_over_1tbps', value: 251, label: 'Attacks over 1 Tbps, 2026 Q3', src: 1 },
      { metric: 'pct_over_in_10_min', value: 96, label: 'Share of Q3 attacks over in under 10 minutes (%)', src: 1 },
      { metric: 'pct_under_1gbps', value: 98, label: 'Share of Q3 attacks under 1 Gbps (%)', src: 1 }
    ],
    // devices: size of the botnet; commands: attack commands it issued (all from the US Justice Department [12]).
    // Leave a number out when no source gives one.
    botnets: [
      { name: 'Kimwolf', status: 'Disrupted', since: 'Mar 19, 2026', devices: 1800000, devicesText: '1.8 million+', commands: 25000, commandsText: 'more than 25,000', what: 'Android TV boxes, 222 countries', src: 13, commandsSrc: 12 },
      { name: 'Aisuru', status: 'Disrupted', since: 'Mar 19, 2026', devices: 300000, devicesText: 'about 300,000', commands: 200000, commandsText: 'more than 200,000', what: 'TOTOLINK routers; behind the 29.7 and 31.4 Tbps records', src: 11, commandsSrc: 12 },
      { name: 'Dysphoria', status: 'Active', since: 'since Mar 2026', devices: 200000, devicesText: 'about 200,000', what: 'control servers hidden behind blockchain names', src: 16 },
      { name: 'FlyLegit', status: 'New', since: 'alert Nov 27, 2026', devices: 2015, devicesText: 'about 2,015', what: 'weak Telnet passwords, an old home-router bug', src: 19 },
      { name: 'JackSkid', status: 'Disrupted', since: 'Mar 19, 2026', commands: 90000, commandsText: 'more than 90,000', what: 'grew through residential proxy networks', src: 12, commandsSrc: 12 },
      { name: 'Mossad', status: 'Disrupted', since: 'Mar 19, 2026', commands: 1000, commandsText: 'about 1,000', what: 'Android devices with ADB left open', src: 12, commandsSrc: 12 },
      { name: 'Evooo1Bot', status: 'Active', since: 'since Jul 2026', what: 'Mirai descendant, routers turned into proxies', src: 17 }
    ],
    // side: Shield (capacity to absorb attacks) or Attack (one attack's peak). tbps on one scale.
    shields: [
      { name: 'Akamai edge', side: 'Shield', tbps: 1000, text: '1,000+ Tbps edge capacity', src: 20 },
      { name: 'Cloudflare network', side: 'Shield', tbps: 500, text: '500 Tbps network capacity, 330+ cities', src: 4 },
      { name: 'Record attack (Aisuru-Kimwolf)', side: 'Attack', tbps: 31.4, text: '31.4 Tbps for 35 seconds, Nov 2025', src: 3 },
      { name: 'Akamai Prolexic scrubbing', side: 'Shield', tbps: 20, text: '20+ Tbps dedicated, 32+ centers', src: 20 },
      { name: 'Attack on Azure (Aisuru)', side: 'Attack', tbps: 15.72, text: '15.72 Tbps from about 500,000 addresses', src: 18 }
    ]
  },

  // Where attack traffic comes from: where hijacked devices and proxies sit, not where attackers live [32]
  sources: {
    h1: { title: 'Top DDoS sources, first half of 2026', rows: [ { name: 'Brazil', pct: 14.9 }, { name: 'United States', pct: 13.4 } ], third: 'Indonesia is #3, as it has been for several quarters.', src: 2 },
    kimwolf: { title: 'Where Kimwolf\'s infected devices were', rows: [ { name: 'Brazil', pct: 14.63 }, { name: 'India', pct: 12.71 }, { name: 'United States', pct: 9.58 }, { name: 'Argentina', pct: 7.19 }, { name: 'South Africa', pct: 3.85 } ], src: 13 }
  },

  // Full reference list. Index = the [n] used in text.
  SOURCES: [
    null,
    { t: 'Cloudflare DDoS Threat Report 2026 Q3: More swarms, fewer giants', p: 'Cloudflare', d: '2026-10-29', u: 'https://blog.cloudflare.com/ddos-threat-report-2026-q3/' },
    { t: 'Cloudflare DDoS Threat Report H1 2026', p: 'Cloudflare', d: '2026-08-11', u: 'https://blog.cloudflare.com/ddos-threat-report-2026-h1/' },
    { t: '2025 Q4 DDoS threat report: a record-setting 31.4 Tbps attack', p: 'Cloudflare', d: '2026-02-05', u: 'https://blog.cloudflare.com/ddos-threat-report-2025-q4/' },
    { t: '500 Tbps of capacity: 16 years of scaling our global network', p: 'Cloudflare', d: '2026-04-10', u: 'https://blog.cloudflare.com/500-tbps-of-capacity/' },
    { t: 'Bigger and badder: how DDoS attack sizes have evolved over the last decade', p: 'Cloudflare', d: '2024-11-20', u: 'https://blog.cloudflare.com/bigger-and-badder-how-ddos-attack-sizes-have-evolved-over-the-last-decade/' },
    { t: 'Introducing the 2026 Cloudflare Threat Report', p: 'Cloudflare', d: '2026-03-03', u: 'https://blog.cloudflare.com/2026-threat-report/' },
    { t: 'How our network powers Cloudflare One (42 Tbps)', p: 'Cloudflare', d: '2020-10-16', u: 'https://blog.cloudflare.com/our-network-cloudflare-one/' },
    { t: 'Cloudflare capacity 296 to 321 Tbps (page snapshots)', p: 'PricingSaaS', d: '2025-01-01', u: 'https://pricingsaas.com/companies/cloudflare.network.services/diffs/2024Q4' },
    { t: 'Cloudflare capacity 321 to 388 Tbps (page snapshots)', p: 'PricingSaaS', d: '2025-07-06', u: 'https://pricingsaas.com/companies/cloudflare.network.services/diffs/2025Q2' },
    { t: 'Cloudflare capacity 477 Tbps, week 8 of 2026 (page snapshots)', p: 'PricingSaaS', d: '2026-02', u: 'https://pricingsaas.com/companies/cloudflare.network.services/diffs/2025Q1' },
    { t: 'The Most Powerful Ever? Inside the 11.5Tbps-scale mega botnet AISURU', p: 'XLab, QiAnXin', d: '2025-09-15', u: 'https://blog.xlab.qianxin.com/super-large-scale-botnet-aisuru-en/' },
    { t: 'Authorities disrupt world\'s largest IoT DDoS botnets', p: 'US Department of Justice', d: '2026-03-19', u: 'https://www.justice.gov/usao-ak/pr/authorities-disrupt-worlds-largest-iot-ddos-botnets-responsible-record-breaking-attacks' },
    { t: 'Kimwolf exposed: the massive Android botnet with 1.8 million infected devices', p: 'XLab, QiAnXin', d: '2025-12-17', u: 'https://blog.xlab.qianxin.com/kimwolf-botnet-en/' },
    { t: 'Aisuru and Kimwolf DDoS botnets disrupted in international operation', p: 'SecurityWeek', d: '2026-03-20', u: 'https://www.securityweek.com/aisuru-and-kimwolf-ddos-botnets-disrupted-in-international-operation/' },
    { t: 'DOJ disrupts 3 million-device IoT botnets', p: 'The Hacker News', d: '2026-03-20', u: 'https://thehackernews.com/2026/03/doj-disrupts-3-million-device-iot.html' },
    { t: 'New Dysphoria DDoS botnet spreads to 200k devices worldwide', p: 'BleepingComputer', d: '2026-07-27', u: 'https://bleepingcomputer.com/news/security/new-dysphoria-ddos-botnet-spreads-to-200k-devices-worldwide' },
    { t: 'New Evooo1Bot Linux botnet turns routers into traffic relay nodes', p: 'BleepingComputer', d: '2026-08-15', u: 'https://www.bleepingcomputer.com/news/security/new-evooo1bot-linux-botnet-turns-routers-into-traffic-relay-nodes/' },
    { t: 'Aisuru, Kimwolf, JackSkid and Mossad botnets disrupted in joint action', p: 'BleepingComputer', d: '2026-03-20', u: 'https://www.bleepingcomputer.com/news/security/aisuru-kimwolf-jackskid-and-mossad-botnets-disrupted-in-joint-action/amp/' },
    { t: 'FlyLegit malware turns compromised devices into remote-controlled attack machines', p: 'Cyber Security News', d: '2026-12-02', u: 'https://cybersecuritynews.com/flylegit-malware' },
    { t: 'Akamai platform capacity (Japanese)', p: 'Akamai', d: '2026-04-29', u: 'https://www.akamai.com/ja/blog/edge/akamai-platform-capacity' },
    { t: 'Who is the Kimwolf botmaster "Dort"?', p: 'KrebsOnSecurity', d: '2026-02-28', u: 'https://krebsonsecurity.com/2026/02/who-is-the-kimwolf-botmaster-dort/' },
    { t: 'Thermal design supporting Gen 12 hardware: cool, efficient and reliable', p: 'Cloudflare', d: '2024-10-07', u: 'https://blog.cloudflare.com/thermal-design-supporting-gen-12-hardware-cool-efficient-and-reliable' },
    { t: 'Software Engineer, DDoS (job posting)', p: 'Cloudflare via Built In', d: '2026', u: 'https://builtin.com/job/software-engineer-ddos/3394467' },
    { t: 'Skills shortages trump headcount as critical cyber challenge (ISC2 2025 study)', p: 'Infosecurity Magazine', d: '2025-12', u: 'https://www.infosecurity-magazine.com/news/skills-shortages-headcount-2025/' },
    { t: 'Global Cybersecurity Outlook 2026: executive summary', p: 'World Economic Forum', d: '2026-01', u: 'https://www.weforum.org/publications/global-cybersecurity-outlook-2026/in-full/executive-summary-6efae97d74/' },
    { t: 'EU CRA reporting begins September 11, 2026', p: 'Cloud Security Alliance', d: '2026-09-03', u: 'https://labs.cloudsecurityalliance.org/research/csa-research-note-eu-cra-reporting-deadline-20260903-csa-sty/' },
    { t: 'FCC advances US Cyber Trust Mark program', p: 'Cooley', d: '2026-11-10', u: 'https://www.cooley.com/news/insight/2026/2026-11-10-fcc-advances-us-cyber-trust-mark-program' },
    { t: 'Internet traffic and attacks during the 2026 U.S. midterm elections', p: 'Cloudflare', d: '2026-11-19', u: 'https://blog.cloudflare.com/internet-traffic-2026-us-election/' },
    { t: 'Post-quantum cryptography is still safe', p: 'Cloudflare', d: '2026-12-01', u: 'https://blog.cloudflare.com/pq-is-still-safe/' },
    { t: 'Tech giants urge shift to post-quantum encryption after US government warning', p: 'Al Jazeera', d: '2026-12-03', u: 'https://www.aljazeera.com/economy/2026/12/3/tech-giants-urge-shift-to-post-quantum-encryption-after-us-govt-warning' },
    { t: 'Cloudflare\'s Thanksgiving incident hit its dashboard and API, not its CDN', p: 'Startup Fortune', d: '2026-11-27', u: 'https://startupfortune.com/cloudflares-thanksgiving-incident-hit-its-dashboard-and-api-not-its-cdn/' },
    { t: 'DDoS threat report for 2025 Q2 (sources are where bots sit, not attackers)', p: 'Cloudflare Radar', d: '2025-07-15', u: 'https://radar.cloudflare.com/reports/ddos-2025-q2' },
    { t: 'Record-breaking DDoS attack peaked at 3.8 Tbps, 2.14 billion pps', p: 'SecurityWeek', d: '2024-10', u: 'https://www.securityweek.com/record-breaking-ddos-attack-peaked-at-3-8-tbps-2-14-billion-pps/amp/' },
    { t: 'Targeted by 20.5 million DDoS attacks: Cloudflare\'s 2025 Q1 report', p: 'Cloudflare', d: '2025-04', u: 'https://blog.cloudflare.com/ddos-threat-report-for-2025-q1/' },
    { t: 'Cloudflare holds back the tide on 11.5 Tbps DDoS attack (7.3 Tbps record recap)', p: 'Dark Reading', d: '2025-09', u: 'https://darkreading.com/cyberattacks-data-breaches/cloudflare-ddos-attacks-new-heights' },
    { t: 'Cloudflare blocks record-breaking 11.5 Tbps DDoS attack', p: 'SecurityWeek', d: '2025-09', u: 'https://www.securityweek.com/cloudflare-blocks-record-11-5-tbps-ddos-attack/amp/' },
    { t: 'Record-breaking DDoS attack peaks at 22 Tbps and 10 Bpps', p: 'SecurityWeek', d: '2025-09', u: 'https://www.securityweek.com/record-breaking-ddos-attack-peaks-at-22-tbps-and-10-bpps/amp/' },
    { t: 'Aisuru botnet powers record DDoS attack peaking at 29 Tbps', p: 'SecurityWeek', d: '2025-12', u: 'https://www.securityweek.com/aisuru-botnet-powers-record-ddos-attack-peaking-at-29-tbps/amp/' },
    { t: 'Cloudflare says 805 DDoS attacks topped 1 Tbps in Q2 2026, up from 130', p: 'TechRepublic', d: '2026-08-12', u: 'https://www.techrepublic.com/article/news-cloudflare-ddos-attacks-1tbps-q2-2026/' },
    { t: 'Global police strike dismantles Aisuru, KimWolf, JackSkid and Mossad (crime-as-a-service)', p: 'Hackread', d: '2026-03', u: 'https://hackread.com/crackdown-dismantles-4-botnets-ddos-attacks/' }
  ]
};
