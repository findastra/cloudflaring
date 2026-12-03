# Flare Watch report: where DDoS attacks are heading

*By Astra, with analysis by Claude. December 3, 2026. Independent; not affiliated with Cloudflare.*
*Numbers in brackets point to the sources at the end. Projections are extrapolations of Cloudflare's published
rates, not a forecast by Cloudflare or anyone else.*

## The short version
- The record DDoS attack is **31.4 Tbps**, set in November 2025 by the Aisuru-Kimwolf botnet. It lasted 35 seconds
  and Cloudflare stopped it automatically. [3] No bigger attack had been disclosed through Cloudflare's Q3 2026 report. [1]
- Cloudflare's network has **500 Tbps** of capacity across 330+ cities, so the record used about **6%** of it. [4]
- In 2026 the giants fell and the swarms rose: attacks over 1 Tbps dropped from 805 in Q2 to 251 in Q3 after police
  took down four big IoT botnets, while small attacks rose 208% year over year. [1][12]
- Long run, attacks and defense are neck and neck: records grow about 40% a year, Cloudflare's capacity about 41%.

## 1. The records
| When | Peak | Note | Source |
|---|---|---|---|
| Sep 2024 | 3.8 Tbps | 2.14 billion packets/s, month-long campaign | [33] |
| Oct 2024 | 5.6 Tbps | second record that month, after 4.2 Tbps | [5] |
| Q1 2025 | 6.5 Tbps | hosting provider, 35 to 45 second surges | [34] |
| May 2025 | 7.3 Tbps | 37.4 TB in 45 seconds | [35] |
| Sep 2025 | 11.5 Tbps | UDP flood from IoT devices and cloud servers | [36] |
| Sep 2025 | 22.2 Tbps | 10.6 billion packets/s, 40 seconds | [37] |
| Q3 2025 | 29.7 Tbps | Aisuru, 14.1 billion packets/s | [38] |
| Nov 2025 | 31.4 Tbps | Aisuru-Kimwolf, 35 seconds | [3] |

Cloudflare's capacity over the same years: 42 Tbps (Oct 2020) [7], 296 Tbps (Oct 2024) [8], 321 Tbps (Jan 2025) [8],
388 Tbps (Jul 2025) [9], 477 Tbps (Feb 2026) [10], 500 Tbps (Apr 2026) [4].

## 2. The model
Cloudflare does not publish a forecast. It has published the model's shape: a decade of data shows attack growth is
exponential, not linear, with a different slope per metric (bits, packets, requests). [5] We run its own rates forward.

| Line | Rate (Cloudflare's numbers) | Result |
|---|---|---|
| Base case | bandwidth records up 20x from 2013 to 2024, about 31% a year [5] | about 93 Tbps by the end of 2030 |
| Boom case | attack sizes up more than 700% in 2025, about 8x a year [3] | one attack equals Cloudflare's whole projected network around August 2028, at about 1.1 Pbps |
| Capacity | 296 Tbps (Oct 2024) to 500 Tbps (Apr 2026), about 41% a year [8][4] | about 2.5 Pbps by the end of 2030 |

**Key finding.** From a 309 Gbps attack in 2013 [5] to 31.4 Tbps today [3], records have grown about 40% a year,
almost exactly Cloudflare's current capacity growth (about 41%). Capacity growth was faster before: about 63% a year
from 2020 to 2024 (42 to 296 Tbps). [7][8] If both trends hold, the biggest attack stays near 6% of the network. The
risk is a slowing build rate meeting another boom year like 2025.

**Cloudflare's own call.** Its March 2026 threat report listed hyper-volumetric attacks breaking records regularly as
one of eight trends that would define 2026. [6] Through the Q3 report, that has not happened. [1]

## 3. Giants vs swarms
- Attacks over 1 Tbps: 130 in Q1 2026, 805 in Q2, 251 in Q3. [39][1]
- Network-layer attacks: 11.4 million in 2024, 34.4 million in 2025 [3], and 41.4 million in January to September 2026
  (23.2 million in H1 [2] plus 18.2 million in Q3 [1]), already more than all of 2025.
- In Q3, 96% of attacks ended in under 10 minutes and 98% stayed under 1 Gbps, the pattern of DDoS-for-hire services. [1]
- Cloudflare says the Q3 drop in giants was possibly a reflection of the March takedowns. The Q2 spike came after the
  takedown, so the timing is loose. [1]

## 4. The botnets
- **Aisuru** (aka AIRASHI): first disclosed by XLab in August 2024; about 300,000 bots, mostly TOTOLINK routers, after
  its operator hijacked a TOTOLINK firmware update server in April 2025. [11] Behind the 29.7 and 31.4 Tbps records [38][3]
  and a 15.72 Tbps attack on Microsoft Azure. [18] More than 200,000 attack commands. [12]
- **Kimwolf**: found October 24, 2025; named by XLab from its runtime output and the wolfSSL library; 1.8 million+
  infected devices, mostly Android TV boxes, in 222 countries; 96.5% of its commands were proxy jobs; the same group as
  Aisuru. [13] More than 25,000 attack commands; could reach devices behind home firewalls. [12]
- **JackSkid**: more than 90,000 attack commands [12]; grew through residential proxy networks, per AWS [14]; 150,000+
  victims a day in early March 2026. [15]
- **Mossad**: about 1,000 attack commands [12]; 100,000+ victims a day in early March 2026; used the same open-ADB
  proxy hole. [15]
- All four were disrupted on March 19, 2026, by the US, Canada and Germany: more than 3 million infected devices. [12]
- **Dysphoria** (active): spotted March 25, 2026; about 200,000 devices; control servers behind Ethereum and Solana
  names; sold as a 4 Tbps "stress test" service; evolved from jackskid and fbot code. [16]
- **Evooo1Bot** (active): found by Fortinet; routers via known bugs and SSH guessing; Mirai's DDoS engine with 16 flood
  methods; turns routers into SOCKS5 proxies and sniffs logins. [17]
- **FlyLegit** (new): NSFOCUS and CNCERT alert of November 27, 2026; about 2,015 active bots; weak Telnet and an old
  GPON router bug; DDoS plus remote shell. [19]

## 5. The shields
Cloudflare (500 Tbps, autonomous mitigation on every server) [4]; Akamai (1,000+ Tbps edge, Prolexic 20+ Tbps dedicated
in 32+ scrubbing centers) [20]; Microsoft Azure (absorbed 15.72 Tbps) [18]; AWS (part of the March takedown) [14];
Lumen Black Lotus Labs (null-routed about 1,000 control servers) [15]; police (Operation PowerOFF in 21 countries: 75,000+
DDoS-for-hire users, 53 domains, 4 arrests) [2]. Also: Google Cloud Armor, Imperva, Radware, NETSCOUT, Fastly, Gcore.

Is it fair to call Cloudflare the best white hats? White hats are hackers who break things to expose flaws. Cloudflare
is the shield. On the evidence, it is very good at taking a punch: every record above was stopped automatically.

## 6. Where attacks come from
Top sources in H1 2026: Brazil 14.9%, United States 13.4%, Indonesia #3. [2] Kimwolf's infections: Brazil 14.63%,
India 12.71%, US 9.58%, Argentina 7.19%, South Africa 3.85%. [13] Source rankings show where hijacked devices and
proxies sit, not where attackers live. [32]

## 7. Can we stop them?
Not from being launched; mostly from working, for anyone behind a big shield. On US Election Day 2026, Cloudflare saw
no significant DDoS across 1,400+ election sites. [28] Takedowns cut the giants but variants return. [1] Device rules are
arriving: EU Cyber Resilience Act reporting since September 11, 2026, full rules December 11, 2027 [26]; the US Cyber
Trust Mark is not on shelves yet. [27] Unprotected servers stay easy targets: 100 Mbps can take one down. [2]

## 8. The read
1. The long-run race is a dead heat (about 40% vs 41% a year).
2. The danger is a slowing build rate meeting a boom year.
3. Giants follow a botnet boom-and-bust cycle; the next record comes with the next Aisuru-class botnet. Watch
   Dysphoria and Evooo1Bot.
4. Swarms keep compounding regardless of takedowns.
5. Cloudflare's 2026 call for regular new records hasn't landed yet.
6. Real headroom is thinner than 6%: 500 Tbps is a global total, and anycast spreads attacks [5], but the practical
   limit is capacity near wherever the bots cluster.

## Model check
- **2026-12-03:** record 31.4 Tbps stands; latest report Q3 2026 (October 29); next expected early February 2027.

## Sources
See `SOURCES` in `data/monitor.js`, or the Sources section of the site; numbering matches.
