# Eventify Testing Guide

Run all 15 test suites (40 tests) using Node's built-in test runner:

```bash
npm test
```

Each test suite uses an isolated temporary JSON store via `EVENTIFY_DATA_FILE` so test runs never mutate development data.
