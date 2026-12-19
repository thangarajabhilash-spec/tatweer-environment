# Carbon project types in the UAE and Abu Dhabi

Compiled 19 Dec 2026 from registry pages, standard bodies, UAE government sources and the press. It drives the project types and intake questions in `app/project_types.py`. The Verra registry and the CDM database could not be queried automatically, so the counts are lower bounds.

## What is actually registered

| Registry | UAE projects found | Sources |
|---|---|---|
| UNFCCC CDM | The UAE says it took part in 14 CDM projects. Found: #2534 Abu Dhabi solar thermal (Masdar, ACM0002 v7, about 168 ktCO2/yr); #6964 10 MW PV Dubai; #10105 DEWA 200 MW PV; #8269 landfill gas flaring Dubai (about 269 ktCO2/yr, CERs issued 2013–2020); #2496 Ras Al Khaimah landfill gas to energy; Masdar–GASCO energy efficiency at Asab/Bab; Emirates CMS waste-heat steam | [u.ae](https://u.ae/en/information-and-services/environment-and-energy/climate-change/theuaesresponsetoclimatechange/controlling-emissions), [CDM 2534](https://cdm.unfccc.int/Projects/DB/SGS-UKL1240326340.92/view), [CDM 6964](https://cdm.unfccc.int/Projects/DB/AENOR1344580628.37), [CDM 8269](https://cdm.unfccc.int/Projects/Validation/DB/4JSAX4HVAFEZ8YE2FYHQYI24LDWCOQ/view.html), [WAM](https://www.wam.ae/en/article/hsyjalgb-masdar-carbon-gasco-cdm-project-abu-dhabi) |
| Global Carbon Council | 7 UAE projects of 189 registered (Dec 2025). Named: S00638 GES 21.9 MW rooftop solar, Jebel Ali and Mina Rashid (moved from CDM, about 16.7 ktCO2/yr); S00519 UAE Wind Program Phase 1, Masdar | [GCC newsletter 2](https://globalcarboncouncil.com/wp-content/uploads/2025/11/gcc-newsletter-issue-2.pdf), [S00638](https://projects.globalcarboncouncil.com/project/1340) |
| Verra VCS | Tabreed district cooling plant, Abu Dhabi (28,000 RT, about 19,320 t/yr, Aug 2024); Emirates CMS waste heat recovery. **No UAE VM0033 mangrove project found** | [Zawya](https://www.zawya.com/en/press-release/companies-news/tabreed-completes-verified-carbon-standard-programme-uarta0i6), [Gulf News](https://gulfnews.com/business/emirates-cms-first-uae-firm-to-meet-vcs-criteria-1.1061110) |
| I-REC | Abu Dhabi: the Department of Energy is the sole issuer and EWEC the single registrant; about 85% of certificates come from Barakah nuclear. Dubai: DEWA, with certificates issued by WGEO. The UAE is reported 4th globally for I-REC redemptions | [DoE](https://www.doe.gov.ae/en/Media-Centre/News/Department-of-Energy-Now-Exclusive-I-REC-Standard-Accredited-Issuer-in-Abu-Dhabi), [S&P](https://www.spglobal.com/energy/en/news-research/blog/energy-transition/080224-nuclear-drives-uae-i-rec-market), [Xpansiv](https://www.xpansiv.com/wp-content/uploads/2026/08/UAE_I-REC_Market_Report.pdf) |
| Gold Standard, Puro, Isometric | No UAE-hosted projects found | |

## Policy context

- **Cabinet Resolution No. 67 of 2024** set up the National Register for Carbon Credits, in force 28 Dec 2024. It covers emitters of 0.5 MtCO2e a year or more, and verifiers must be approved by MOCCAE ([text](https://uaelegislation.gov.ae/en/legislations/2521/download), [Reed Smith](https://www.reedsmith.com/en/perspectives/2024/12/new-carbon-credit-law-register-reporting-verification-trading-regime)).
- **Article 6.4:** the UAE has filed its host-party form, with MOCCAE as contact ([UNFCCC](https://unfccc.int/sites/default/files/resource/A6.4-FORM-GOV-001-United_Arab_Emirates.pdf)).
- **ADGM** regulates carbon credits as financial instruments. **AirCarbon Exchange (ACX)** has been a regulated exchange since Oct 2023 ([Gulf News](https://gulfnews.com/business/energy/acx-abu-dhabi-launches-as-worlds-first-regulated-carbon-exchange-in-adgm-1.98969348)).
- **Blue carbon:** EAD runs the Abu Dhabi Mangrove Initiative, and national mangrove restoration guidelines come from EAD, MOCCAE and Emirates Nature-WWF ([Media Office](https://www.mediaoffice.abudhabi/en/environment/environment-agency-abu-dhabi-in-partnership-with-ministry-of-climate-change-and-environment-and-emirates-nature-wwf-launch-guidelines-for-mangrove-restoration-in-the-uae-publication/)). Emirates Nature-WWF names the barriers: "limited large-scale opportunities, high project costs and lengthy verification" ([EN-WWF](https://emiratesnaturewwf.ae/en/blogs/39-blue-carbon-financing-the-uaes-next-frontier-in-climate-action)).
- **Projects abroad:** UAE developers work overseas. Blue Carbon LLC signed forest deals in Africa, now reported stalled ([Yale e360](https://e360.yale.edu/features/al-maktoum-uae-dubai-africa-carbon-credits)), and a Dubai-based developer is behind 1.2 M monitored cookstoves in Africa ([Carbon Pulse](https://carbon-pulse.com/401667/)).

## Ranked types, as built into the tool

| # | Type | In the tool | Main methodologies | Key deal-breakers |
|---|---|---|---|---|
| 1 | Mangrove and seagrass restoration | **Ready** | Verra VM0033 v2.1 (v3.0 in revision); Isometric Mangrove Restoration v1.1 (ICVCM-approved v1) | Planting required by law or EIA; no tidal connection; no carbon rights; already claimed as CSR |
| 2 | Grid and rooftop solar or wind | In development | GCC GCCM001 v4; Verra VMR0017 v1.0 (replaces ACM0002 and AMS-I.D in VCS from 1 Jan 2027) | Verra and Gold Standard limit grid renewables to poorer countries, so the UAE is likely ineligible: GCC is the realistic route. Never claim the same MWh as an I-REC and an offset |
| 3 | Renewable energy certificates (I-REC) | In development | I-REC Standard (Evident); Abu Dhabi DoE Clean Energy Certificates | In Abu Dhabi EWEC is the single registrant; no double claiming |
| 4 | Energy efficiency, district cooling, waste heat | In development | CDM AM0117, ACM0012, AMS-II.D (check versions) | Legally mandated measure; no metered baseline |
| 5 | Landfill gas and waste | In development | CDM ACM0001, ACM0022, AMS-III.G (check versions) | Legal requirement to flare; no gas metering |
| 6 | Clean cooking (abroad) | In development | GS Metered & Measured Energy Cooking Devices v2.0; GS TPDDTEC v4.0; Verra VM0050 v1.0 (ICVCM-approved with conditions: fNRB from MoFuSS or 0.3 default) | No usage monitoring; no host-country authorisation where required |
| 7 | CCS and CO2 mineralisation | In development | Verra VM0049 (CCP-approved Sept 2026); Isometric or Puro mineralisation protocols | CO2 used for enhanced oil recovery; no storage permit |
| 8 | Enhanced rock weathering | In development | Puro.earth ERW Edition 2025; Isometric Enhanced Weathering in Agriculture v1.2 | No baseline soil data; heavy metals over limits |
| 9 | Biochar and biomass | In development | Verra VM0044 v1.2 (CCP-approved Aug 2025); Puro Biochar Edition 2025; Isometric Biochar v1.3 | Dedicated energy crops as feedstock; no lab analysis |
| 10 | Sustainable aviation fuel | In development | ICAO CORSIA Eligible Fuels (Doc 06, Doc 07, LCA Methodology v7), certified under ISCC CORSIA or RSB CORSIA | Not certified under an approved scheme; land-use-change feedstock |

UAE examples per type, with sources, are in `app/project_types.py`.

## Not yet verified

- Verra IDs for Tabreed and Emirates CMS.
- The other five UAE GCC projects.
- Versions of AM0117, ACM0012, ACM0001 and ACM0022.
- Whether the UAE is in the VMR0017 country table (likely not).
- Whether VM0033 has ICVCM approval (none found).
