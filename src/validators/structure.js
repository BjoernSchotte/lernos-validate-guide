import fs from 'fs';
import path from 'path';
import YAML from 'yaml';
import Ajv from 'ajv';
import { guideSchema, recommendedFields } from '../schemas/guide-schema.js';

/**
 * Validate guide structure (guide.yaml and directory structure)
 * @param {string} guidePath - Path to guide directory
 * @returns {Object} Validation result with errors, warnings, info
 */
export async function validateStructure(guidePath) {
  const errors = [];
  const warnings = [];
  const info = [];

  // Check if guide.yaml exists
  const guideYamlPath = path.join(guidePath, 'guide/guide.yaml');
  if (!fs.existsSync(guideYamlPath)) {
    errors.push({
      file: 'guide/guide.yaml',
      message: 'guide.yaml not found',
      code: 'MISSING_GUIDE_YAML'
    });
    return { errors, warnings, info };
  }

  // Parse guide.yaml
  let guideData;
  try {
    const yamlContent = fs.readFileSync(guideYamlPath, 'utf8');
    guideData = YAML.parse(yamlContent);
  } catch (error) {
    errors.push({
      file: 'guide/guide.yaml',
      message: `Invalid YAML: ${error.message}`,
      code: 'INVALID_YAML'
    });
    return { errors, warnings, info };
  }

  // Validate against JSON schema
  const ajv = new Ajv({ allErrors: true, strict: false });
  const validate = ajv.compile(guideSchema);
  const valid = validate(guideData);

  if (!valid) {
    for (const error of validate.errors) {
      const fieldPath = error.instancePath.replace(/^\//, '').replace(/\//g, '.');
      errors.push({
        file: 'guide/guide.yaml',
        message: `${fieldPath || 'root'}: ${error.message}`,
        code: 'SCHEMA_VALIDATION_ERROR'
      });
    }
  }

  // Check recommended fields
  for (const field of recommendedFields) {
    const value = getNestedValue(guideData, field);
    if (!value) {
      warnings.push({
        file: 'guide/guide.yaml',
        message: `Recommended field missing: ${field}`,
        code: 'MISSING_RECOMMENDED_FIELD'
      });
    }
  }

  // Check for unknown fields (info level)
  const knownFields = Object.keys(guideSchema.properties);
  for (const key of Object.keys(guideData)) {
    if (!knownFields.includes(key)) {
      info.push({
        file: 'guide/guide.yaml',
        message: `Unknown field: ${key}`,
        code: 'UNKNOWN_FIELD'
      });
    }
  }

  // Validate directory structure
  const srcContentPath = path.join(guidePath, 'src/content');
  if (!fs.existsSync(srcContentPath)) {
    warnings.push({
      file: 'src/content',
      message: 'src/content directory not found',
      code: 'MISSING_CONTENT_DIR'
    });
  }

  const publicGuidesPath = path.join(guidePath, 'public/guides');
  if (!fs.existsSync(publicGuidesPath)) {
    warnings.push({
      file: 'public/guides',
      message: 'public/guides directory not found',
      code: 'MISSING_PUBLIC_DIR'
    });
  }

  return { errors, warnings, info, guideData };
}

/**
 * Get nested value from object using dot notation
 * @param {Object} obj - Object to traverse
 * @param {string} path - Dot-separated path (e.g., "author.name")
 * @returns {any} Value or undefined
 */
function getNestedValue(obj, path) {
  return path.split('.').reduce((current, key) => current?.[key], obj);
}
