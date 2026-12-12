# Evidence and environmental methodology
## Classification
- Recognized: exact service hostname; not proof of any AI activity.
- Observed: browser reported a matching POST request before completion.
- Inferred: activity type inferred from a fixed route catalog, not request content or a model response.
- Scenario: arithmetic over explicit hypothetical inputs.
- Unknown: absent evidence. Actual model, hardware, data center and environmental effects remain unknown in R0.1.
- Future measured/provider-disclosed/independently verified records must include measurement scope, provenance, timestamp and uncertainty.

## Equations
For N requests and an assumed IT electricity interval [L,H] Wh/request:
- IT kWh = N × [L,H] / 1000.
- Facility kWh = IT kWh × power usage effectiveness (PUE).
- Electricity-related emissions (kg CO₂e) = facility kWh × carbon intensity (g CO₂e/kWh) / 1000.
- Direct consumptive cooling water (L) = IT kWh × assumed direct consumptive water intensity (L/IT-kWh).

These are scenario bounds, not a statistical confidence interval. PUE is the ratio of total facility energy to IT energy; do not multiply twice or use facility-level energy as an IT input. Water intensity here is consumption per IT energy, not withdrawal or electricity-generation water. Location-based grid intensity is a scenario parameter, not an attributed provider result. Excludes training, embodied emissions, network/device energy and indirect water. Do not interpret the ledger count as completed tasks or use it to claim actual emissions.

## Implementation references
- Chrome WebRequest: https://developer.chrome.com/docs/extensions/reference/api/webRequest
- MDN WebRequest: https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/webRequest/onBeforeRequest
- MDN Manifest background: https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/background

Route catalog labels are experimentally curated patterns, not a provider guarantee. All tests are run against fixtures; a route hit indicates a request attempt, not a response.
