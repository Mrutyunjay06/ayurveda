# Pages deploy retrigger — 2026-12-29

Deploy run 52351522566 (PR #109 merge, v3.50.9) uploaded the
`github-pages` artifact successfully, but `actions/deploy-pages@v4`
failed fetching artifact metadata (transient Pages/Actions API error:
"No artifacts named github-pages were found for this workflow run").
Live site therefore stayed on v3.50.8.

This note exists only to retrigger the Pages deploy of v3.50.9.
No corpus, qbank, or app code changes.
