# API Reference

Documentation for programmatic usage of `@lernos/validate-guide`.

## Installation

```bash
npm install @lernos/validate-guide
```

## Main API

### validateGuide(guidePath, options)

Validates a lernOS guide directory.

**Parameters:**

- `guidePath` (string, optional): Path to guide directory. Defaults to `'.'`
- `options` (object, optional): Validation options
  - `checkExternal` (boolean): Check external HTTP/HTTPS links. Default: `false`
  - `defaultLangOnly` (boolean): Only validate default language. Default: `false`
  - `continueOnError` (boolean): Continue after structure validation fails. Default: `false`
  - `strict` (boolean): Treat warnings as errors. Default: `false`

**Returns:** `Promise<ValidationResult>`

**Example:**

```javascript
import { validateGuide } from '@lernos/validate-guide';

const result = await validateGuide('/path/to/guide', {
  checkExternal: true,
  strict: false
});

if (result.success) {
  console.log('Validation passed!');
} else {
  console.error(`Found ${result.errors.length} errors`);
}
```

## Types

### ValidationResult

```typescript
interface ValidationResult {
  success: boolean;           // true if no errors (or only warnings in non-strict mode)
  errors: ValidationError[];  // Critical issues that must be fixed
  warnings: ValidationWarning[]; // Issues that should be fixed
  info: ValidationInfo[];     // Informational messages
  exitCode: 0 | 1 | 2;        // Exit code for CLI usage
}
```

### ValidationError

```typescript
interface ValidationError {
  file: string;       // Relative path to file
  line?: number;      // Line number (if applicable)
  message: string;    // Human-readable error message
  code: string;       // Machine-readable error code
}
```

### ValidationWarning

```typescript
interface ValidationWarning {
  file: string;
  line?: number;
  message: string;
  code: string;
}
```

### ValidationInfo

```typescript
interface ValidationInfo {
  file: string;
  message: string;
  code: string;
}
```

## Error Codes

### Structure Validation

| Code | Severity | Description |
|------|----------|-------------|
| `MISSING_GUIDE_YAML` | Error | guide.yaml file not found |
| `INVALID_YAML` | Error | guide.yaml is not valid YAML |
| `SCHEMA_VALIDATION_ERROR` | Error | guide.yaml doesn't match schema |
| `MISSING_RECOMMENDED_FIELD` | Warning | Recommended field missing |
| `UNKNOWN_FIELD` | Info | Unknown field in guide.yaml |
| `MISSING_CONTENT_DIR` | Warning | src/content directory not found |
| `MISSING_PUBLIC_DIR` | Warning | public/guides directory not found |

### Frontmatter Validation

| Code | Severity | Description |
|------|----------|-------------|
| `MISSING_REQUIRED_FIELD` | Error | Required frontmatter field missing |
| `INVALID_FRONTMATTER` | Error | Frontmatter cannot be parsed |
| `MISSING_KATA_WEEKS` | Error | Required kata weeks missing |
| `EXTRA_KATA_WEEKS` | Warning | Unexpected kata weeks found |
| `MISSING_KATAS_DIR` | Warning | Katas directory for language not found |

### Link Validation

| Code | Severity | Description |
|------|----------|-------------|
| `BROKEN_INTERNAL_LINK` | Error | Internal link target doesn't exist |
| `BROKEN_EXTERNAL_LINK` | Warning | External link is not accessible |

### Language Completeness

| Code | Severity | Description |
|------|----------|-------------|
| `MISSING_TRANSLATION` | Warning | File missing in one or more languages |

## Additional Exports

### guideSchema

JSON schema for guide.yaml validation.

```javascript
import { guideSchema } from '@lernos/validate-guide';

console.log(guideSchema);
// { type: 'object', required: [...], properties: {...} }
```

### getWorkflowTemplate()

Returns the GitHub workflow template as a string.

```javascript
import { getWorkflowTemplate } from '@lernos/validate-guide';

const workflowYaml = getWorkflowTemplate();
// Use in create-lernos-guide to scaffold workflow file
```

## Integration Examples

### In create-lernos-guide

```javascript
import { validateGuide, getWorkflowTemplate } from '@lernos/validate-guide';
import fs from 'fs';

// After scaffolding guide structure
const workflowPath = '.github/workflows/validate.yml';
fs.mkdirSync('.github/workflows', { recursive: true });
fs.writeFileSync(workflowPath, getWorkflowTemplate());

// Validate the scaffolded guide
const result = await validateGuide('.');
if (!result.success) {
  console.warn('Guide template has validation issues:', result.errors);
}
```

### In Platform Build Script

```javascript
import { validateGuide } from '@lernos/validate-guide';

async function buildGuide(guidePath) {
  // Validate before building
  const result = await validateGuide(guidePath, {
    strict: true,
    checkExternal: false
  });

  if (result.exitCode === 2) {
    throw new Error('Guide validation failed, cannot build');
  }

  if (result.exitCode === 1) {
    console.warn('Guide has warnings but proceeding with build');
  }

  // Continue with build process...
}
```

### Custom Reporter

```javascript
import { validateGuide } from '@lernos/validate-guide';

const result = await validateGuide('./my-guide');

// Group errors by file
const errorsByFile = result.errors.reduce((acc, error) => {
  if (!acc[error.file]) acc[error.file] = [];
  acc[error.file].push(error);
  return acc;
}, {});

console.log('Errors by file:', errorsByFile);
```

## TypeScript Support

While this package is written in JavaScript, TypeScript definitions can be added:

```typescript
// types/index.d.ts
declare module '@lernos/validate-guide' {
  export interface ValidationError {
    file: string;
    line?: number;
    message: string;
    code: string;
  }

  export interface ValidationResult {
    success: boolean;
    errors: ValidationError[];
    warnings: ValidationError[];
    info: ValidationError[];
    exitCode: 0 | 1 | 2;
  }

  export interface ValidationOptions {
    checkExternal?: boolean;
    defaultLangOnly?: boolean;
    continueOnError?: boolean;
    strict?: boolean;
  }

  export function validateGuide(
    guidePath?: string,
    options?: ValidationOptions
  ): Promise<ValidationResult>;

  export function getWorkflowTemplate(): string;

  export const guideSchema: object;
}
```
