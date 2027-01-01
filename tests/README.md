# Checks

These open the real `index.html` in Chrome, with the network blocked, and check ammo search, ammo tiers, game log reading, built hideout upgrades and seasons. The app itself needs none of this: it is still one file with no build step.

```
cd tests
npm ci
npm test
```

They use your installed Chrome. To use another Chromium browser, set `CHROME_PATH` to its program file.
