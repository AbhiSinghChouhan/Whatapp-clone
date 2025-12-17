module.exports = {
  extends: ["@packages/eslint-config/node"],
  parserOptions: {
    project: "./tsconfig.json",
  },
  rules: {
    "no-console": "off", // Allow console.log for logging
  },
};

