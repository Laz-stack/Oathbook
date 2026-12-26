# Oathbook

A D&D 5E (SRD 5.1) character creator and AI Dungeon Master, built as one web page.

- **Play:** https://claude.ai/artifact/8KPHxCLs72SVxHLCNR9G7V (private)
- **How the project works, and the rules for changing it:** [CLAUDE.md](CLAUDE.md)
- **What is missing and what comes next:** [TODO.md](TODO.md)

## Quick start

```
npm install
npx playwright install chromium   # only if the tests say the browser is missing
bash build.sh                     # makes oathbook.html
bash tests/run-all.sh quick       # short check
bash tests/run-all.sh             # every test
bash tests/fightcmp.sh            # the fight comparison
```

The AI Dungeon Master and cloud saves only work in the published app. Opening `oathbook.html` from a folder is fine for looking at screens.
