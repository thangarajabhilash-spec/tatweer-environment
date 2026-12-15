# Why mangrove plantings fail, and what satellites can measure about it

A literature synthesis for the Al Dhafra mangrove site-assessment tool. Compiled 14 Dec 2026.

## How sources were selected

- **Search.** Google Scholar, mostly limited to 2019 or later, with older foundational papers added. The queries covered restoration failure and hydroperiod, Gulf *Avicennia marina* restoration, satellite-derived intertidal elevation, suitability mapping, restoration meta-analyses, tidal bias in sun-synchronous satellites, and UAE mangrove remote sensing.
- **Indexing check.** Every journal was checked by ISSN against the Clarivate Web of Science Master Journal List (mjl.clarivate.com) on 14 Dec 2026. Only sources in the Web of Science Core Collection (SCIE/SSCI/ESCI) support the claims below.
- **Scopus was not checked independently.** SCImago, which is built on Scopus data, blocked automated access. Every journal used here is in Web of Science; Scopus coverage of these titles is likely but unconfirmed.
- **Excluded sources** are listed at the end. They are noted for context only and support no claim in this review.

## 1. Planting often fails, and the failures follow a pattern

- **Low survival is common.** In a global meta-analysis of planted-mangrove survival from 1979 to 2021, survival was often low. For pencil-rooted species such as *Avicennia*, survival rose with tidal range in a nonlinear way and varied with coastal setting (Gorman et al., 2022).
- **Sri Lanka as a national example.** Of 1,000–1,200 ha planted, only 200–220 ha succeeded, and 9 of 23 project sites had no surviving plants. The authors link failure to planting at the wrong topography and the poor soil conditions that come with it (Kodikara et al., 2017).
- **Large-scale schemes in particular** have often failed. Lovelock et al. (2022) call for global reporting standards so projects can be managed adaptively.
- **When it works, it pays.** Restored mangroves outperform bare tidal flats on ecosystem function, though they fall short of natural stands, with benefit–cost ratios of 6.8–10.5 (Su et al., 2021). Across 764 marine restoration interventions of all habitat types, average success was about 64% (Danovaro et al., 2025).

## 2. In Abu Dhabi, tidal exposure is the controllable variable

- **Mubarraz Island** (near Abu Dhabi), about 30 years of planting with more than 500,000 *A. marina* seedlings: average survival to healthy sapling or tree was about 26%. The best results came from sites in excavated tidal channels "ensuring appropriate tidal hydrological conditions" (Erftemeijer et al., 2020).
- **Mubarraz transplant trial:** 300 relocated trees reached 31% survival after 12.5 months. Longer tidal flooding significantly reduced survival, while tree height and freshwater treatment had no significant effect (Erftemeijer et al., 2021).
- **Abu Dhabi blue carbon survey** of 58 UAE sites: carbon stocks in planted mangroves rose with age, but sites of similar age differed widely (Schile et al., 2017). Site conditions, not just time, decide outcomes.
- **Experimental mechanism:** across five species including *A. marina*, seedlings respond to flooding in a "promotion–inhibition" pattern. Moderate inundation helps; excessive inundation cuts leaf number and chlorophyll and raises oxidative stress (Huang et al., 2026).
- **Establishment is the bottleneck:** a lifecycle model of *A. marina* validated at 37 Australian sites found that stresses at the establishment stage mainly determine where mangroves end up (Henderson & Glamore, 2024; see the indexing note at the end).

## 3. Diagnosis before planting is the recommended practice

- **Diagnosis first.** Zhang et al. (2026) propose a "diagnosis-first" framework: link field cues to confirming measurements and competing explanations, then choose the restoration action, assessing limiting site processes before committing to planting. They stress that similar mortality can have different causes. This is the intellectual basis for a tool that assesses a site and suggests fixes.
- **Reference sites.** A Ramsar wetland restoration in Australia set water-level and hydroperiod targets from vegetation in the adjacent natural estuary, then designed the site to meet them (Glamore et al., 2021). That "copy the hydroperiod of healthy reference vegetation" logic is the method we propose.

## 4. Satellites can measure inundation frequency

- **Inundation frequency tracks elevation.** How often a pixel is underwater across a dense Sentinel-2 time series is a reliable topographic indicator. Tide2Topo calibrates it against a few field transects instead of tide heights, avoiding errors from inaccurate tidal data (Chen et al., 2023).
- **Proven at national scale.** Sentinel-2 water-occurrence frequency, tidally calibrated and processed in Google Earth Engine, mapped the UK and Irish intertidal zone and compared well with high-resolution elevation models (Fitton et al., 2021).
- **Continental scale, and its known bias.** Landsat plus a global tide model produced a 25 m intertidal elevation model for all of Australia, validated against LiDAR and GPS. The authors flag bias from sun-synchronous satellites, which see only part of the tidal range (Bishop-Taylor et al., 2019).
- **Global mangrove maps are too coarse for plot decisions.** Global Mangrove Watch v3 reaches 87.4% overall accuracy, but only about 58% and 61% for its gain and loss classes (Bunting et al., 2022). It can serve as the "where mangroves already thrive" reference, not as a measure of new plantings.

## 5. Gulf-specific constraints

- **One naturally surviving species.** *A. marina* is the only mangrove to have survived naturally in the Arabian Gulf (*Rhizophora mucronata* has been reintroduced in UAE trials; Yousif & Sen, 2020, zenodo.org/record/4317203, indexing not checked), at the northern limit of mangroves in the Indo-Pacific. It grows on sandy, low-organic substrate and is threatened by coastal development and sea-level rise (Haseeba et al., 2025).
- **Main controls in Middle Eastern mangroves:** freshwater inputs, hypersalinity, heat and sheltering geomorphology. Stands are dwarf (about 2–4 m) and accrete sediment at roughly 1–3 mm a year, while sea level is rising at 2.92 mm a year (Meraj et al., 2025).
  - *Our inference:* if accretion lags sea-level rise, the suitable elevation band moves inland over time. A site assessment should account for this.
- **Satellite studies in the Gulf mostly map extent.** A review of 58 Gulf studies (2010–2022) found most used NDVI from Landsat. LiDAR (5%) and drones (3.3%) were rarely used (Rondon et al., 2023).
- **Restoration in Abu Dhabi has been tracked by satellite before.** Sentinel-2 and U-Net classification recorded a 5,857 ha increase in mangrove area over five years at the Abu Dhabi Blue Carbon Demonstration Project (Farzanmanesh et al., 2024).

## 6. Standard restoration data is a recognised gap

- The Mangrove Restoration Tracker Tool exists because progress toward restoration targets "is limited by the lack of consistent and standardized data on objectives, interventions, and outcomes" (Gatt et al., 2024). It records site baseline, interventions, costs and monitoring.
- Producing assessments in a format compatible with that tool is how this project connects to the data-sharing problem.

## The gap this project fills

1. **The literature agrees on the cause.** Placement relative to tidal inundation is the most consistently cited controllable cause of planting failure, including in Abu Dhabi (sections 1–3).
2. **The measurement method exists elsewhere.** Satellite inundation-frequency mapping is mature in the UK, China and Australia (section 4).
3. **No indexed study we found applies it to Gulf restoration.** We found no Web of Science-indexed study applying inundation-frequency mapping to *A. marina* restoration siting in the Gulf. Gulf remote sensing remains extent and NDVI-focused (section 5).
4. **No practitioner tool turns it into actions.** We found no open tool that turns such a map into a diagnosis-first site assessment with fixes (sections 3 and 6).

This is a statement about what our search found, not a claim that no such work exists anywhere.

## Sources excluded from the evidence base

| Source | Why excluded | Relevance |
|---|---|---|
| Vieira, Johnson, Payne, Burt & Cavalcante (2026). Tidal inundation regimes in Abu Dhabi (UAE) mangroves. *Coasts* 6(3):33. doi:10.3390/coasts6030033 | *Coasts* is not in the Web of Science Master Journal List | **Highest.** Field measurements at an Abu Dhabi *A. marina* site show inundation 33–56% of the time and a target elevation of +0.12 to +0.14 m above local mean sea level. It concludes that "improper tidal exposure remains a key factor limiting restoration success". Use it as the starting reference band, and cite it with the indexing caveat. |
| Henderson & Glamore (2024). *Sci. Total Environ.* doi:10.1016/j.scitotenv.2024.175962 | Science of the Total Environment did not appear in the Master Journal List search on 14 Dec 2026 | Lifecycle thresholds for *A. marina*. Cited above with this caveat. |
| Ben Salem, Karthi & Nazzal (2026). *ISPRS Archives* XLVIII-4/W18. doi:10.5194/isprs-archives-xlviii-4-w18-2025-387-2026 | Conference proceedings, not in the Master Journal List | Closest prior UAE work: suggests planting regions from Landsat vegetation indices, **not** hydroperiod. That makes it a useful contrast for novelty. |
| Bishop-Taylor et al. (2025). eo-tides. *JOSS*. doi:10.21105/joss.07786 | Not in Web of Science | Software for tide-attributing satellite images. A possible implementation dependency. |

## References (Web of Science Core Collection, verified 14 Dec 2026)

- Bishop-Taylor, R., Sagar, S., Lymburner, L., & Beaman, R. J. (2019). Between the tides: Modelling the elevation of Australia's exposed intertidal zone at continental scale. *Estuarine, Coastal and Shelf Science*, 223, 115–128. doi:10.1016/j.ecss.2019.03.006
- Bunting, P., et al. (2022). Global mangrove extent change 1996–2020: Global Mangrove Watch version 3.0. *Remote Sensing*, 14(15), 3657. doi:10.3390/rs14153657
- Chen, C., Zhang, C., Tian, B., Wu, W., & Zhou, Y. (2023). Tide2Topo: A new method for mapping intertidal topography accurately in complex estuaries and bays with time-series Sentinel-2 images. *ISPRS Journal of Photogrammetry and Remote Sensing*. doi:10.1016/j.isprsjprs.2023.05.004
- Danovaro, R., et al. (2025). Assessing the success of marine ecosystem restoration using meta-analysis. *Nature Communications*. doi:10.1038/s41467-025-57254-2
- Erftemeijer, P. L. A., et al. (2020). Mangrove planting on dredged material: three decades of nature-based coastal defence along a causeway in the Arabian Gulf. *Marine and Freshwater Research*. doi:10.1071/MF19289
- Erftemeijer, P. L. A., Price, B. A., Ito, S., et al. (2021). Salvaging and replanting 300 mangrove trees and saplings in the arid Arabian Gulf. *Marine and Freshwater Research*, 72(11), 1577–1587. doi:10.1071/MF20381
- Farzanmanesh, R., Khoshelham, K., Volkova, L., et al. (2024). Temporal analysis of mangrove forest extent in restoration initiatives: a remote sensing approach using Sentinel-2 imagery. *Forests*, 15(3), 399. doi:10.3390/f15030399
- Fitton, J. M., Rennie, A. F., Hansom, J. D., & Muir, F. M. E. (2021). Remotely sensed mapping of the intertidal zone: A Sentinel-2 and Google Earth Engine methodology. *Remote Sensing Applications: Society and Environment*. doi:10.1016/j.rsase.2021.100499
- Gatt, Y. M., Walton, R. W., Andradi-Brown, D. A., Spalding, M. D., et al. (2024). The Mangrove Restoration Tracker Tool: Meeting local practitioner needs and tracking progress toward global targets. *One Earth*. doi:10.1016/j.oneear.2024.09.004
- Glamore, W., Rayner, D., Ruprecht, J., Sadat-Noori, M., et al. (2021). Eco-hydrology as a driver for tidal restoration: Observations from a Ramsar wetland in eastern Australia. *PLOS ONE*, 16(8), e0254701. doi:10.1371/journal.pone.0254701
- Gorman, D., Vanderklift, M. A., & Lafratta, A. (2022). Quantitative analysis of methodological and environmental influences on survival of planted mangroves in restoration and afforestation. *Forests*, 13(3), 404. doi:10.3390/f13030404
- Haseeba, K. P., Aboobacker, V. M., Vethamony, P., et al. (2025). Significance of *Avicennia marina* in the Arabian Gulf environment: A review. *Wetlands*. doi:10.1007/s13157-025-01899-8
- Huang, J., Yang, B., Zhou, X., Chen, J., Liu, S., Deng, K., et al. (2026). Defining optimal elevation thresholds for mangrove restoration through dynamic tidal simulation. *Ecological Engineering*, 108111. doi:10.1016/j.ecoleng.2026.108111
- Kodikara, K. A. S., Mukherjee, N., Jayatissa, L. P., Dahdouh-Guebas, F., & Koedam, N. (2017). Have mangrove restoration projects worked? An in-depth study in Sri Lanka. *Restoration Ecology*, 25(5), 705–716. doi:10.1111/rec.12492
- Lovelock, C. E., Barbier, E., & Duarte, C. M. (2022). Tackling the mangrove restoration challenge. *PLOS Biology*, 20(10), e3001836. doi:10.1371/journal.pbio.3001836
- Meraj, G., Abouleish, M. Y., Ali, T., Hashimoto, S., et al. (2025). Middle Eastern mangroves at the arid limit (Red Sea and Arabian/Persian Gulf). *Frontiers in Marine Science*. doi:10.3389/fmars.2025.1695426
- Rondon, M., Ewane, E. B., Abdullah, M. M., et al. (2023). Remote sensing-based assessment of mangrove ecosystems in the Gulf Cooperation Council countries: a systematic review. *Frontiers in Marine Science*. doi:10.3389/fmars.2023.1241928
- Schile, L. M., Kauffman, J. B., Crooks, S., Fourqurean, J. W., Glavan, J., & Megonigal, J. P. (2017). Limits on carbon sequestration in arid blue carbon ecosystems. *Ecological Applications*, 27(3), 859–874. doi:10.1002/eap.1489
- Su, J., Friess, D. A., & Gasparatos, A. (2021). A meta-analysis of the ecological and economic outcomes of mangrove restoration. *Nature Communications*, 12, 5050. doi:10.1038/s41467-021-25349-1
- Zhang, M., Zhang, H., Khalique, A., Hussain, Z., et al. (2026). Environmental controls of mangrove propagule and seedling establishment: salinity, hypoxia, sulfide, sediment instability, and early root function. *Frontiers in Plant Science*. doi:10.3389/fpls.2026.1986366

Also verified in Web of Science but not cited above, because their abstracts were not available to check claims against: Lewis (2005) *Ecological Engineering* doi:10.1016/j.ecoleng.2004.10.003; Lee et al. (2019) *Nature Ecology & Evolution* doi:10.1038/s41559-019-0861-y; Murray et al. (2019) *Nature* doi:10.1038/s41586-018-0805-8; Friess et al. (2022) *One Earth* doi:10.1016/j.oneear.2022.04.013. Read the full texts before citing any of them.

Metadata for all 28 screened papers, including abstracts, is in `research/lit/papers.json`.
