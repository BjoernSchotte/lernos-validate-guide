# Guide Authors Documentation

This guide explains how to use `@lernos/validate-guide` to validate your lernOS guide content.

## Installation

Add the validator to your guide as a dev dependency:

```bash
npm install --save-dev @lernos/validate-guide
```

## Basic Usage

### Validate Current Directory

```bash
npx @lernos/validate-guide
```

### Validate Specific Guide

```bash
npx @lernos/validate-guide /path/to/my-guide
```

## CLI Flags

| Flag | Description |
|------|-------------|
| `--check-external` | Check external HTTP/HTTPS links (slower, recommended for CI) |
| `--default-lang-only` | Only validate files in the default language |
| `--continue-on-error` | Show all issues even if structure validation fails |
| `--json` | Output results as JSON instead of human-readable format |
| `--strict` | Treat warnings as errors (fails with exit code 2) |

## Understanding Validation Output

### Exit Codes

- **0**: All validation passed
- **1**: Warnings only (guide can be published but improvements recommended)
- **2**: Errors found (must be fixed before publishing)

### Severity Levels

**❌ Errors** - Must be fixed before publishing:
- Missing guide.yaml
- Missing required fields (id, version, title, languages)
- Missing kata files for required weeks
- Broken internal links
- Invalid frontmatter

**⚠️ Warnings** - Should be fixed but won't block publishing:
- Missing recommended fields (description, author, license)
- Missing translations
- Broken external links (when --check-external is used)

**ℹ️ Info** - Informational messages:
- Unknown fields in guide.yaml (might be custom metadata)

## Common Validation Errors

### Missing guide.yaml

```
❌ guide/guide.yaml not found
```

**Fix:** Create a `guide/guide.yaml` file with required fields:

```yaml
id: my-guide
version: 1.0.0
title:
  en: My Guide Title
languages:
  - en
default_language: en
```

### Missing Required Week

```
❌ Missing kata files for weeks: 0, 5, 12
```

**Fix:** Create kata files for the missing weeks in `src/content/{guide-id}-katas-{lang}/`

### Broken Internal Link

```
❌ katas/week-5-en.md:23 → /theory/missing-chapter
```

**Fix:** Check that the linked file exists or update the link path

## GitHub Workflow Integration

Add validation to your CI pipeline by creating `.github/workflows/validate.yml`:

```yaml
name: Validate Guide

on:
  pull_request:
    branches: [ main ]
  workflow_dispatch:

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm install -g @lernos/validate-guide
      - run: npx @lernos/validate-guide --check-external
```

## Troubleshooting

### "No such file or directory: guide.yaml"

Make sure you're running the command from your guide's root directory, or provide the path:

```bash
npx @lernos/validate-guide /path/to/guide
```

### External Link Checks Timing Out

Some external sites block automated requests. Use `--continue-on-error` to see all issues:

```bash
npx @lernos/validate-guide --check-external --continue-on-error
```

### Validation Passes Locally But Fails in CI

Check that all files are committed to git. The CI runs against committed code only.

## FAQ

**Q: How do I validate only my default language while translating?**

A: Use `--default-lang-only`:

```bash
npx @lernos/validate-guide --default-lang-only
```

**Q: Can I ignore certain warnings?**

A: Not currently. Warnings indicate best practices. Consider fixing them for guide quality.

**Q: How do I get JSON output for my own tooling?**

A: Use the `--json` flag:

```bash
npx @lernos/validate-guide --json > validation-report.json
```

**Q: Does validation check my markdown formatting?**

A: Currently no. It checks structure, frontmatter, and links. Markdown linting may be added in v2.
