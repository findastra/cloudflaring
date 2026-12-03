/* Flare Watch weekly digest, edition 01 (2026-12-03). By Astra.
   One edition = one data file. Text goes in with textContent; marks: **bold**, `code`.
   Every item links its sources. "short" is the one-line version shown on the front page. */
window.FLARE_DIGEST = {
  id: '20261203',
  number: '01',
  week: 'Nov 27 to Dec 3, 2026',
  headline: 'Launch week',
  intro: [
    'First edition. Each week this digest collects what happened in DDoS attacks, botnets and the companies that absorb them, with a link for every claim.',
    'The big one this week isn\'t a DDoS story at all: Cloudflare joined seven other tech giants in backing an NSA push toward **post-quantum encryption**.'
  ],
  items: [
    {
      title: 'Big Tech backs the NSA on post-quantum encryption',
      tag: 'Dec 2 to 3',
      short: 'Cloudflare, Amazon, Anthropic, Apple, Google, Microsoft, OpenAI and Oracle backed an NSA call to move to post-quantum encryption fast.',
      text: [
        'Late on Dec 2, the NSA told operators of government networks to speed up their move to post-quantum encryption right away, citing findings AI companies had disclosed about older encryption. On Dec 3, **Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI and Oracle** backed it in a joint statement.',
        'A separate statement from the NSA, the White House\'s cyber director and CISA said they don\'t see an immediate, widespread threat. Cloudflare\'s CEO said the companies had been briefed on something he couldn\'t share yet, and called the move urgent.',
        'Two days earlier, Cloudflare\'s researchers wrote that new lattice research doesn\'t threaten the post-quantum standards already deployed, and that **73%** of human traffic to Cloudflare is already post-quantum encrypted.'
      ],
      why: 'The worry is older, pre-quantum encryption. The fix is post-quantum encryption, which Cloudflare already uses for most of its human traffic.',
      links: [
        { href: 'https://www.aljazeera.com/economy/2026/12/3/tech-giants-urge-shift-to-post-quantum-encryption-after-us-govt-warning', label: 'Al Jazeera: tech giants urge shift to post-quantum encryption' },
        { href: 'https://blog.cloudflare.com/pq-is-still-safe/', label: 'Cloudflare: Post-quantum cryptography is still safe' }
      ]
    },
    {
      title: 'Cloudflare\'s Thanksgiving outage',
      tag: 'Nov 26',
      short: 'Cloudflare\'s dashboard and API failed for about two hours on Thanksgiving; cached content and edge security kept running.',
      text: [
        'From about 16:03 to 18:17 UK time on Thanksgiving, Cloudflare\'s **dashboard and API** returned errors. Cloudflare said cached content and edge security were not affected.',
        'No root cause had been published as of Nov 27.'
      ],
      why: 'With about a fifth of the web behind one company, even a control-panel outage is news.',
      links: [
        { href: 'https://startupfortune.com/cloudflares-thanksgiving-incident-hit-its-dashboard-and-api-not-its-cdn/', label: 'Startup Fortune: the Thanksgiving incident' }
      ]
    },
    {
      title: 'New botnet: FlyLegit',
      tag: 'Alert Nov 27',
      short: 'A new DDoS botnet built from weak Telnet passwords and an old home-router bug; about 2,000 active bots so far.',
      text: [
        'NSFOCUS Fuying Lab and China\'s CNCERT flagged **FlyLegit**, malware that turns Linux servers and connected devices into a botnet. They counted about **2,015** active bots in mainland China between Sep 3 and 8.',
        'It ships builds for 7 chip types, breaks in through weak Telnet passwords and a 2018 home-router bug (`CVE-2018-10561`), and can launch DDoS floods or open a remote shell.'
      ],
      why: 'Small for now, but it\'s the same recipe that built Aisuru: weak passwords and old, unpatched routers.',
      links: [
        { href: 'https://cybersecuritynews.com/flylegit-malware', label: 'Cyber Security News: FlyLegit' }
      ]
    },
    {
      title: 'Election Day stayed quiet',
      tag: 'Catching up · Nov 19',
      short: 'Across 1,400+ election sites, Cloudflare saw no significant DDoS on US Election Day.',
      text: [
        'Cloudflare protected more than **1,400** election-related sites for the Nov 3 midterms and saw **no significant DDoS** on Election Day, even as requests to state and local election sites jumped to about 602 million, from 130 million on Nov 1.',
        'The biggest attack of the year before the election hit a US news organization on Sep 10: **3.04 billion** requests.'
      ],
      why: 'This is what a shield working at scale looks like: the attacks happen, and nobody notices.',
      links: [
        { href: 'https://blog.cloudflare.com/internet-traffic-2026-us-election/', label: 'Cloudflare: traffic and attacks during the 2026 midterms' }
      ]
    },
    {
      title: 'The IoT label inches forward',
      tag: 'Catching up · Nov 10',
      short: 'The FCC\'s Cyber Trust Mark for smart devices is still not on shelves; renewals every 3 years are proposed.',
      text: [
        'The FCC asked for comments on the US Cyber Trust Mark\'s label design, renewals and monitoring on Oct 27. The ioXt Alliance is now its lead administrator, and the FCC proposes renewing certifications every **3 years**.',
        'Labeled products aren\'t on shelves yet. A commissioner hopes they will be within a year.'
      ],
      why: 'Botnets are built from insecure devices. A label shoppers can see is one of the few levers that reaches the supply.',
      links: [
        { href: 'https://www.cooley.com/news/insight/2026/2026-11-10-fcc-advances-us-cyber-trust-mark-program', label: 'Cooley: FCC advances US Cyber Trust Mark' }
      ]
    },
    {
      title: 'Model check',
      tag: 'Every week',
      short: 'No new record: 31.4 Tbps still stands. Next Cloudflare report expected in early February.',
      text: [
        'No attack larger than **31.4 Tbps** has been disclosed. Cloudflare\'s latest report (Q3, Oct 29) counted **18.2 million** network-layer attacks, up 208% from a year earlier, and **251** over 1 Tbps, down nearly 69% from Q2.',
        'The Q4 report should land in early February 2027. The model stays as it is until then.'
      ],
      why: 'Fewer giants, more swarms. The base case still points to about 93 Tbps by 2030.',
      links: [
        { href: 'https://blog.cloudflare.com/ddos-threat-report-2026-q3/', label: 'Cloudflare DDoS Threat Report 2026 Q3' }
      ]
    }
  ]
};
