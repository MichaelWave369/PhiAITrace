# ΦAITrace — Operation Glass Infrastructure
**R0.1 · See the intelligence. Understand the infrastructure. Know the impact.**

A dependency-free, local-first browser extension for AI literacy. It recognizes a short list of AI service domains, optionally observes specific browser network request patterns, explains the typical infrastructure, and lets people explore environmental scenarios.

## Install from source
Requires Node.js 22+ only for building/testing.
1. Download or clone this repository.
2. Run `npm test` and `npm run build`.
3. Chrome/Edge: open the Extensions management page, enable developer mode, choose Load unpacked and select `dist/chromium`.
4. Firefox: open `about:debugging#/runtime/this-firefox`, choose Load Temporary Add-on and select `dist/firefox/manifest.json`. Temporary installations are removed on restart. A signed release is not yet provided.
5. Pin PhiAITrace, open its popup, and optionally grant the six specific monitoring host permissions. Revoke access whenever desired.

## Nine modules
| Module | R0.1 behavior |
| --- | --- |
| ΦDetect | Exact HTTPS domains; opt-in non-blocking matching POST requests; per-tab AI? badge. |
| ΦExplain | Plain-language distinction between service visit, observed attempt and inferred purpose. |
| ΦCompute | Infrastructure walkthrough; unknown actual accelerator/model, scenario IT electricity. |
| ΦEnergy | User-input IT electricity bounds and facility overhead. |
| ΦCarbon | User-input grid intensity; no invented regional assignment. |
| ΦWater | User-input direct consumptive cooling water intensity. |
| ΦLocate | Known service host; physical facility explicitly unknown. |
| ΦPrivacy | No prompt/body/header access, external calls, analytics, all-sites permissions or private browsing. |
| ΦLedger | Optional local, bounded, clearable, exportable event history (off by default). |

## Evidence and limitations
A supported domain does NOT mean an AI task took place. A matching network request does NOT prove execution, success, a unique task or specific model. Retries may produce multiple records. Experimental web UI route patterns change; tests are synthetic, not live provider certification. Browser access restrictions, service workers, server-side AI, unrecognized domains, local apps, and requests in private browsing may be invisible. Cross-origin monitoring requires browser permission for destination and initiator. No DNS/IP geolocation, physical facility attribution, provider-specific estimates, or claim of universal detection.

Scenario defaults are invented teaching inputs. Actual model energy, workload, cooling method, grid, PUE and water sourcing need reliable measurement or disclosure. See [methodology](docs/methodology.md) and [privacy policy](docs/privacy.md).

## Verification
`npm test` runs deterministic unit and packaging checks. `npm run build` produces separate Manifest V3 Chromium and Firefox folders. CI publishes unpacked builds as workflow artifacts. Browser acceptance checks are documented in [manual verification](docs/manual-verification.md); live integration is not claimed until independently tested.

## Roadmap
Provider-disclosed evidence with citations/expiry; opt-in per-provider permissions; validated route catalog; local device telemetry adapter; provider-signed region/energy receipts; accessible multilingual explanations and signed distribution. No fabricated data center maps.
