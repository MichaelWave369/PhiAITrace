# Browser acceptance checklist (not yet executed)
- Load each build in a clean Chrome/Edge and Firefox profile. Verify popup keyboard controls, text readability, and no startup console exceptions.
- Open a supported AI domain without granting monitoring: domain recognized, no inference claim or activity history.
- Grant access in popup. Make an ordinary request to a supported service; inspect the badge and timestamp if its route matches. Confirm ordinary GET navigation and account activity do not generate a receipt. If no signal appears, inspect route coverage using browser dev tools without capturing contents in artifacts.
- Open a non-AI website: no claim of absence of AI. Verify no wildcard site grants. Check that revocation clears recent state and badge; new requests should no longer be observable.
- Enable history, make matching requests, close/reopen popup, verify records. Export JSON and inspect minimized keys. Clear history, then disable; verify local storage contains no history. Confirm no prompts/URL strings/headers in extension storage.
- Enter invalid, reversed, zero and valid impact inputs; verify scenario label, formulas, units and errors.
- Inspect extension network requests: no outbound connections initiated by PhiAITrace.
- Verify restart clears session activity but preserves opted-in ledger until cleared. Private windows must not be monitored.
