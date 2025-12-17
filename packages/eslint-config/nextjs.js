module.exports = {
  extends: [
    "./base.js",
    "next/core-web-vitals",
    "prettier",
  ],
  env: {
    browser: true,
    node: true,
    es2022: true,
  },
  rules: {
    "@next/next/no-html-link-for-pages": "error",
    "@next/next/no-img-element": "warn",
  },
};

