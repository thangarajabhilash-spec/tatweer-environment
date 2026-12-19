# Official templates and real projects behind the generated documents

Compiled 19 Dec 2026 from the official Verra and Gold Standard templates (downloaded and read, not summarised from memory) and real project documents. `app/documents.py` builds its drafts on these structures.

## Which version to use

Verra's v5.0 templates must be used for all project requests submitted after **1 Jan 2027** ([v5 training deck](https://verra.org/documents/vcs-version-5-template-training-deck/)).
- **PD v5.0A** is for projects starting before 1 Jul 2027. It applies VCS Standard v4.7 §§3.7, 3.18 and 3.19.
- **PD v5.0B** is for projects starting on or after 1 Jul 2027.
- v4.4 is valid until the end of December 2026.

**Tidewise drafts on v5.0A.**

## Verra VCS Project Description v5.0A ([download](https://verra.org/documents/vcs-project-description-template-v5-0a/))

1. **Project Details**
   - 1.1 Summary Description of the Project
   - 1.2 Audit History
   - 1.3 Sectoral Scope and Project Classification
   - 1.4 Project Eligibility
   - 1.5 Project Proponent
   - 1.6 Other Entities Involved in the Project
   - 1.7 Ownership
   - 1.8 Project Start Date and Initial Crediting Period Start Date
   - 1.9 Project Crediting Period
   - 1.10 Project Scale
   - 1.11 Project Design
   - 1.12 Conditions Prior to Project Initiation
   - 1.13 Description of the Project Activity
   - 1.14 Project Location
   - 1.15 Compliance with Laws and Other Regulatory Frameworks
   - 1.16 Double Counting and Participation with Other GHG Programs
   - 1.17 Double Claiming, Other Forms of Credit, and Scope 3 Emissions
   - 1.18 Sustainable Development Contributions
   - 1.19 Additional Information
2. **Safeguards and Stakeholder Engagement**
   - 2.1 Stakeholder Engagement and Consultation
   - 2.2 Risks to Stakeholders and the Environment
   - 2.3 Respect for Human Rights and Equity
   - 2.4 Ecosystem Health
3. **Application of Methodology**
   - 3.1 Methodology Details
   - 3.2 Applicability and Eligibility of Methodology
   - 3.3 Project Boundary
   - 3.4 Baseline Scenario
   - 3.5 Additionality
   - 3.6 Methodology Deviations
4. **Quantification of Estimated Reductions and Removals**
   - 4.1 Baseline Emissions
   - 4.2 Project Emissions
   - 4.3 Leakage Emissions
   - 4.4 Other Relevant Quantification (buffer, Long-Term Average)
   - 4.5 Estimated GHG Emission Reductions and Carbon Dioxide Removals
5. **Monitoring**
   - 5.1 Data and Parameters
   - 5.2 Monitoring Plan

Appendices: 1 Sensitive Information; 2 Data and Parameters (A2.1 available at validation, A2.2 monitored).

**Required tables:**
- Audit history: type, period, program, VVB, years.
- Proponent and other entities: organisation, role, contact, title, address, phone, email.
- Methodology: type, ID, title, version.
- Applicability: condition and justification.
- Boundary: source and gas, included or not, justification, for the baseline and the project.
- Vintage table: baseline, project, leakage, buffer, reduction and removal credits, total.
- Data/parameter tables: unit, description, source, value, purpose.

**File naming:** `VCS_PD_DRAFT_[ID]_[DDMMMYYYY]_vX.Y` (under development) or `VCS_PD_PCP_…` (under validation).

## Verra VCS Monitoring Report v4.4 ([download](https://verra.org/documents/vcs-monitoring-report-template-v4-4/))

1. Project Details (1.1 implementation status … 1.13 commercially sensitive information)
2. Safeguards and Stakeholder Engagement (2.1–2.4)
3. Implementation Status (3.1 project activity, 3.2 deviations, 3.3 grouped projects, 3.4 baseline reassessment)
4. Data and Parameters (4.1 at validation, 4.2 monitored, 4.3 monitoring plan)
5. Quantification (5.1 baseline, 5.2 project, 5.3 leakage, 5.4 net reductions and removals)

## Verra VCS Validation Report v4.4: what the auditor checks ([download](https://verra.org/documents/vcs-validation-report-template-v4-4))

1. Introduction
2. Validation process: document review, interviews, site visits, resolution of findings (CARs, CLs, FARs)
3. Findings: project details, safeguards, application of the methodology (applicability, boundary, baseline, additionality including "credibility of each barrier", quantification, monitoring plan), and the non-permanence risk analysis
4. Validation opinion

## AFOLU Non-Permanence Risk Tool v4.2 ([download](https://verra.org/documents/afolu-non-permanence-risk-tool-v4-2))

- **Internal risk** = project management + financial viability + opportunity cost + project longevity.
- **External risk** = land tenure + stakeholder engagement + political risk. Political risk is scored from the World Bank governance score: 0.82 or above scores 0, and there is a −2 mitigation for a Paris NDC with AFOLU commitments.
- **Natural risk** = historic natural risk (likelihood and significance × mitigation, for fire, pests, extreme weather and geological events; tidal wetlands also assess wrack deposition from storm surge), projected climate change, and **sea-level rise**.
- **Sea-level-rise score:** significance against impact (Table 13), multiplied by the adaptation score (Table 14):
  - ecosystem-based adaptation such as room for inland mangrove migration: 0.5
  - land-use planning: 0.5
  - protection barriers: 0.6
  - two or more of these: 0.25
  - none: 1
- **Overall rating** is the sum, rounded up; the **minimum buffer is 12%**.
- **Fail** if the total is over 60, internal over 35, external over 20, or natural over 35. Risk is assessed over 100 years.

## Gold Standard for the Global Goals

- **PDD v2.0** (15 May 2026) ([template](https://globalgoals.goldstandard.org/standards/T-PAA_PreReview_V2.0_Project-Design-Document.docx)): Key Project Information; A Project description; B Application of methodology (additionality including prior consideration, regulatory surplus and ongoing financial need; non-permanence; calculations; monitoring); C Safeguarding principles; D Gender equality; E Sustainable development contribution; F Stakeholder consultation; G Contacts; H Appendices.
- **Stakeholder Consultation Report v3.0** ([guide](https://globalgoals.goldstandard.org/standards/TGuide_PAA_PreReview_V3.0_Stakeholder-Consultation-Report.docx)): A Information made available; B Invitations (tracking table, gender sensitivity, evidence); C Report of the consultation (participants, minutes, assessment of comments, design revisions); D Grievance mechanism; E Stakeholder Feedback Round; F Expert recommendation.

## VM0033 v2.1 content used in the PD draft ([methodology](https://verra.org/documents/vm0033-methodology-for-tidal-wetland-and-seagrass-restoration-v2-1))

- **Tools:** AR-Tool02 (baseline and additionality), AR-Tool03 (sample plots), AR-Tool04 (significance, de minimis <5%), AR-Tool05 (fossil fuel), AR-Tool14 (tree and shrub carbon). VMD0016 (stratification), VMD0019 (future projection, sea-level rise), VMD0052 (additionality, activity method).
- **Applicability:**
  - no displaceable land use before the start date, e.g. abandoned for 2 years or more
  - native-ecosystem clearing within 10 years before the start date must be excluded
  - no lowering of water tables, burning of organic soil or nitrogen fertiliser
- **Stratification:**
  - by soil, water table, vegetation, salinity and land type, ground-truthed against land-cover maps under 10 years old
  - salinity strata for methane
  - sea-level rise from regional or local data, including landward migration barriers, out to t = 100
- **Pools:** above- and below-ground tree biomass (required in the baseline), non-tree biomass, soil and wood products; litter and dead wood are optional.
- **Gases:**
  - Project methane default at salinity ≥20 ppt: 0.0056 t CH4/ha/yr. The Gulf is typically above 40 ppt; that this default applies is our inference.
  - N2O default above 18 ppt: 0.000487 t/ha/yr.
  - Fossil fuel CO2 is not counted for planting without soil movement.
- **Soil default:** 1.46 t C/ha/yr × 44/12 at 50% crown cover or more, interpolated from 15% to 50%, zero below 15%, with a deduction for carbon brought in by the tide (allochthonous).
- **Leakage:** none where the applicability conditions are met.
- **Monitored:** biomass, stratum area, soil %C and bulk density, crown cover, sediment, salinity, uncertainty.
- **Version status:** v3.0 (also called v2.2) went to consultation Sep–Oct 2026 and is not final.

## Real projects used as worked examples

| Project | ID | Method | Facts we draw on |
|---|---|---|---|
| Delta Blue Carbon 1, Sindh, Pakistan | VCS 2250 | VM0033 | 226,000 ha of degraded tidal wetland, 60-year crediting period (2015–2075), 60 villages, revenue shared with the Sindh Government and communities, CCB Triple Gold ([Verra](https://verra.org/case-studies/delta-blue-carbon/)) |
| Worldview International mangroves, Myanmar | VCS 1764 | CDM AR-AM0014 v3.0 | 2,146 ha, 184,006 tCO2e/yr, 20-year crediting period, validated by RINA. About 10% replanting for crab damage. Former charcoal burners hired, so no leakage claimed ([PD](https://www.cooleffect.org/lib/content/wp-content/uploads/2021/01/Myanmar_PROJ_DESC_1764_19FEB2018.pdf)) |
| Vanga Blue Forest, Kenya | Plan Vivo | Follows VM0033 | 460 ha, 5,019 tCO2/yr, **20% risk buffer plus 5% leakage buffer**, community forest management agreement; species include *Avicennia marina* ([PDD](https://sustainabletravel.org/wp-content/uploads/Vanga-Blue-Forest-PDD_27dec19_PlanVivo.pdf)) |
| Bboxx LPG stoves, Rwanda | GS11893 | GS Metered & Measured Energy Cooking Devices | 25,055 tCO2e/yr; fNRB 0.8973; 0.95 leakage factor ([VPA-DD](https://www.bboxx.com/wp-content/uploads/20220817_Bboxx_VPA-DD_Stoves_Rwanda_V1.pdf)) |
| InPlanet Serra da Mantiqueira, Brazil (rock weathering) | Isometric | Enhanced Weathering in Agriculture | Basalt at 10 t/ha; 2% buffer; credits issued after measurement ([registry](https://registry.isometric.com/project/prj_1J7NQMR9V1S04P0D)) |
| Tabreed district cooling, Abu Dhabi | Verra (ID not found) | Not stated | 28,000 RT plant, about 19,320 tCO2e/yr ([Tabreed](https://feeds.dfm.ae/documents/2024/Aug/29/37441ab6-5bdb-4a40-a44a-b6b00e66c9d7/TABREED%20CARBON%20CREDI.pdf)) |

Not confirmed: the buffer %, VVB and VM0033 version for Delta Blue Carbon (the registry PD could not be retrieved). Vida Manglar, Colombia (VCS 2290) uses VM0007, not VM0033.
