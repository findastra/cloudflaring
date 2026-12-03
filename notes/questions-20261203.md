# Questions that started Flare Watch (2026-12-03)

Answers in short, with the site section that covers each. Numbers point to `SOURCES` in `data/monitor.js`.

**How do you become a cybersecurity engineer at Cloudflare?**
Its DDoS team posts roles like Software Engineer, DDoS: 3 to 5 years of experience, mostly Rust plus Lua, C and eBPF,
analytics in Go, Kafka and ClickHouse, core protocols (IP, TCP, UDP, DNS, TLS, HTTP, QUIC), the Linux network stack,
and SQL on time series. No degree required. [23] See "Get into it".

**What about cooling servers, from a chemical engineering background?**
Cloudflare's hardware engineers design server thermals: Gen 12 servers are fully air-cooled, tested from 5 to 40°C and
run at 28 to 35°C; bigger, slower fans cut cooling power by up to 50%. Cloudflare deploys in colocation facilities,
so building-scale cooling belongs to the data center operators. [22] Heat transfer, fluid flow and thermodynamics are
the core of that work.

**How many other people are asking about Cloudflare?**
Claude can't see other people's conversations, so there is no way to count them from a chat.

**Are people getting better at security because of geopolitical tension?**
Organizations are adapting; skills aren't keeping up. 91% of the largest organizations changed strategy because of
geopolitical volatility, and 64% plan for politically motivated attacks; low confidence in national readiness rose from
26% to 31%. [25] 59% of security professionals report critical or significant skills shortages, up from 44%. [24]

**Who are the giant shields?** Cloudflare, Akamai, Microsoft Azure, AWS, Lumen Black Lotus Labs, and police
operations; also Google Cloud Armor, Imperva, Radware, NETSCOUT, Fastly, Gcore. See "The shields".

**Are DDoS attacks getting worse? Can we stop them?** Bigger and more frequent overall, but the giants dropped after
the March 2026 takedowns. They can't be stopped from launching; big shields stop most from working. See "The model",
"Fewer giants, more swarms" and "Can we stop them?".

**Where do botnets come from? Which countries?** Hijacked routers, cameras and TV boxes. Top sources in H1 2026: Brazil,
the US, Indonesia. [2] Source = where the devices sit, not where attackers live. [32]

**What's a network-layer attack? Aren't they all on networks?** Everything rides the network; the layer is what the
attack wears out. Network layer = raw packet floods (bits and packets per second). Application layer = real-looking
web requests (requests per second). See "Learn the basics".

**Aisuru, Kimwolf, JackSkid, Mossad: big famous attacks? Who did them?** They are botnets, not single attacks. Aisuru and
Kimwolf (same group) set the 29.7 and 31.4 Tbps records. All four were disrupted March 19, 2026, by the US, Canada and
Germany. [12] Reporting traced Kimwolf to a botmaster with the handle "Dort"; no charges were announced as of that
reporting. [21]

**What are Dysphoria and Evooo1Bot?** Newer botnets: Dysphoria (about 200,000 devices, blockchain-hidden control
servers) [16]; Evooo1Bot (Mirai's DDoS engine, turns routers into proxies). [17]

**How do we know their names?** Researchers name them, often from strings in the malware: Kimwolf from its runtime
output and the wolfSSL library [13]; Aisuru's code has an `AIRASHI_RC4` function. [11]

**Do they keep coming back? Organized crime?** Yes, through leaked code and new variants. [17][16][1] Mostly
crime-as-a-service businesses renting attacks and proxies [40]; some DDoS is hacktivism. [2]

**Is IoT a hot topic?** Yes: EU Cyber Resilience Act reporting started September 11, 2026 [26]; the US Cyber Trust Mark
is coming. [27]

**Does Cloudflare have a ticker?** Yes: NET on the New York Stock Exchange.
