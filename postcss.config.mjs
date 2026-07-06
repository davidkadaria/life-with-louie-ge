/**
 * PostCSS pipeline (autoprefixing + modern CSS).
 * Targets come from .browserslistrc.
 */
const config = {
  plugins: {
    "postcss-flexbugs-fixes": {},
    "postcss-preset-env": {
      autoprefixer: { flexbox: "no-2009" },
      stage: 3,
      features: {
        "custom-properties": false, // keep native CSS custom properties (theming)
        "nesting-rules": true,
      },
    },
  },
};

export default config;
