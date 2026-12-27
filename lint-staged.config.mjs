const config = {
  "*.{js,ts,jsx,tsx,css,json}": [
    "prettier --write",
    "biome check --write --no-errors-on-unmatched",
  ],
  "*.{ts,tsx}": () => ["tsc --noEmit"],
};

export default config;
