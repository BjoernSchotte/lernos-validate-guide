import { validateStructure } from './validators/structure.js';
import { validateFrontmatter } from './validators/frontmatter.js';
import { validateLinks } from './validators/links.js';
import { validateCompleteness } from './validators/completeness.js';
import { guideSchema } from './schemas/guide-schema.js';
import fs from 'fs';

/**
 * Main validation function
 * @param {string} guidePath - Path to guide directory
 * @param {Object} options - Validation options
 * @param {boolean} options.checkExternal - Check external links (slow)
 * @param {boolean} options.defaultLangOnly - Only validate default language
 * @param {boolean} options.continueOnError - Continue after structure validation fails
 * @param {boolean} options.strict - Treat warnings as errors
 * @returns {Promise<Object>} Validation result
 */
export async function validateGuide(guidePath = '.', options = {}) {
  const result = {
    success: true,
    errors: [],
    warnings: [],
    info: [],
    exitCode: 0
  };

  // Phase 1: Structure Validation
  const structureResult = await validateStructure(guidePath);
  result.errors.push(...structureResult.errors);
  result.warnings.push(...structureResult.warnings);
  result.info.push(...structureResult.info);

  // Stop if structure validation failed (unless continueOnError)
  if (structureResult.errors.length > 0 && !options.continueOnError) {
    result.success = false;
    result.exitCode = 2;
    return result;
  }

  // Phase 2: Content Validation (only if we have valid guide data)
  if (structureResult.guideData) {
    const guideData = structureResult.guideData;

    // Frontmatter validation
    const frontmatterResult = await validateFrontmatter(guidePath, guideData, options);
    result.errors.push(...frontmatterResult.errors);
    result.warnings.push(...frontmatterResult.warnings);

    // Language completeness
    const completenessResult = await validateCompleteness(guidePath, guideData, options);
    result.warnings.push(...completenessResult.warnings);

    // Link validation
    const linksResult = await validateLinks(guidePath, guideData, options);
    result.errors.push(...linksResult.errors);
    result.warnings.push(...linksResult.warnings);
  }

  // Determine exit code and success
  if (result.errors.length > 0) {
    result.success = false;
    result.exitCode = 2;
  } else if (result.warnings.length > 0) {
    if (options.strict) {
      result.success = false;
      result.exitCode = 2;
    } else {
      result.exitCode = 1;
    }
  } else {
    result.exitCode = 0;
  }

  return result;
}

/**
 * Get GitHub workflow template content
 * @returns {string} Workflow YAML content
 */
export function getWorkflowTemplate() {
  const templatePath = new URL('../templates/github-workflow.yml', import.meta.url);
  return fs.readFileSync(templatePath, 'utf8');
}

// Re-export schema for external use
export { guideSchema };
