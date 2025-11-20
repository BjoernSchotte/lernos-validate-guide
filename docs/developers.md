# Developers Documentation

This guide explains the architecture and how to contribute to `@lernos/validate-guide`.

## Architecture Overview

The validator follows a modular architecture with separated concerns:

```
src/
├── validators/          # Individual validation modules
│   ├── structure.js     # guide.yaml + directory structure
│   ├── frontmatter.js   # Kata/theory frontmatter
│   ├── links.js         # Internal/external link checking
│   └── completeness.js  # Language translation completeness
├── schemas/             # JSON schemas for validation
│   └── guide-schema.js  # guide.yaml schema
├── templates/           # Reusable templates
│   └── github-workflow.yml
├── utils/               # Utilities
│   └── reporter.js      # Output formatting
└── index.js             # Main orchestrator
```

## Validation Flow

```
1. Structure Validation (CRITICAL)
   ├── guide.yaml exists and parses
   ├── Required fields present
   ├── JSON schema validation
   └── Directory structure exists

2. Content Validation (if structure passes OR --continue-on-error)
   ├── Frontmatter validation
   ├── Week numbering
   ├── Language completeness
   └── Link checking

3. Report Generation
   └── Format as human-readable or JSON
```

## Adding New Validation Rules

### Step 1: Create Validator Function

Create a new file in `src/validators/` or add to existing validator:

```javascript
// src/validators/my-validator.js
export async function validateMyRule(guidePath, guideData, options = {}) {
  const errors = [];
  const warnings = [];

  // Your validation logic here

  return { errors, warnings };
}
```

### Step 2: Integrate into Main Flow

Add to `src/index.js`:

```javascript
import { validateMyRule } from './validators/my-validator.js';

// In validateGuide function:
const myRuleResult = await validateMyRule(guidePath, guideData, options);
result.errors.push(...myRuleResult.errors);
result.warnings.push(...myRuleResult.warnings);
```

### Step 3: Add Tests

Create test fixtures and unit tests:

```javascript
// tests/my-validator.test.js
import { describe, it, expect } from 'vitest';
import { validateMyRule } from '../src/validators/my-validator.js';

describe('validateMyRule', () => {
  it('should detect invalid cases', async () => {
    const result = await validateMyRule('./tests/fixtures/invalid-guide');
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('should pass valid cases', async () => {
    const result = await validateMyRule('./tests/fixtures/valid-guide');
    expect(result.errors.length).toBe(0);
  });
});
```

## Test Fixtures

Create example guides in `tests/fixtures/`:

```
tests/fixtures/
├── valid-guide/                 # Passes all validation
├── missing-frontmatter/         # Missing required frontmatter
├── broken-links/                # Contains broken links
└── incomplete-translation/      # Missing language files
```

Each fixture should have:
- `guide/guide.yaml`
- `src/content/{guide-id}-katas-{lang}/`
- `src/content/{guide-id}-theory-{lang}/`

## Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm test:coverage

# Watch mode
npm test -- --watch
```

## Code Style

This project uses:
- **ESLint** for code linting
- **Prettier** for code formatting

```bash
# Lint code
npm run lint

# Format code
npm run format
```

## Error Code Conventions

Error codes should be:
- ALL_CAPS_WITH_UNDERSCORES
- Descriptive of the issue
- Unique within the codebase

Examples:
- `MISSING_GUIDE_YAML`
- `BROKEN_INTERNAL_LINK`
- `MISSING_REQUIRED_FIELD`

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes
4. Add tests
5. Run tests and linting
6. Commit: `git commit -m "feat: add my feature"`
7. Push: `git push origin feature/my-feature`
8. Create a Pull Request

## Release Process

1. Update version in `package.json` (semantic versioning)
2. Update CHANGELOG.md
3. Commit: `git commit -m "chore: release v1.1.0"`
4. Tag: `git tag v1.1.0`
5. Push: `git push && git push --tags`
6. Publish: `npm publish --access public`

## Dependencies

### Production Dependencies

- **yaml** - Parse guide.yaml files
- **ajv** - JSON schema validation
- **chalk** - Colored terminal output
- **commander** - CLI argument parsing
- **gray-matter** - Frontmatter parsing

### Development Dependencies

- **vitest** - Testing framework
- **eslint** - Code linting
- **prettier** - Code formatting

## Performance Considerations

- **Link checking** can be slow (network requests). It's optional via `--check-external`
- **File system operations** are cached where possible
- **Parallel validation** could be added for large guides (future enhancement)

## Future Enhancements

See design document for planned v2 features:
- Config file support
- Markdown structure validation
- Language-aware content quality checks
- Custom validation rules
- Incremental validation (only changed files)
