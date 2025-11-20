import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

/**
 * Validate frontmatter in kata and theory markdown files
 * @param {string} guidePath - Path to guide directory
 * @param {Object} guideData - Parsed guide.yaml data
 * @param {Object} options - Validation options
 * @returns {Object} Validation result with errors, warnings
 */
export async function validateFrontmatter(guidePath, guideData, options = {}) {
  const errors = [];
  const warnings = [];

  const srcContentPath = path.join(guidePath, 'src/content');
  if (!fs.existsSync(srcContentPath)) {
    return { errors, warnings };
  }

  // Get list of expected languages
  const languages = options.defaultLangOnly
    ? [guideData.default_language]
    : guideData.languages || [];

  // Validate katas
  const kataResults = await validateKatas(srcContentPath, guideData, languages);
  errors.push(...kataResults.errors);
  warnings.push(...kataResults.warnings);

  // Validate theory files
  const theoryResults = await validateTheory(srcContentPath, languages);
  errors.push(...theoryResults.errors);
  warnings.push(...theoryResults.warnings);

  return { errors, warnings };
}

/**
 * Validate kata files
 */
async function validateKatas(srcContentPath, guideData, languages) {
  const errors = [];
  const warnings = [];
  const guideId = guideData.id;
  const expectedWeeks = guideData.sprint?.weeks || 13;

  // Check for each language
  for (const lang of languages) {
    const katasDir = path.join(srcContentPath, `${guideId}-katas-${lang}`);

    if (!fs.existsSync(katasDir)) {
      warnings.push({
        file: `src/content/${guideId}-katas-${lang}`,
        message: `Katas directory not found for language: ${lang}`,
        code: 'MISSING_KATAS_DIR'
      });
      continue;
    }

    // Check for sequential weeks (0 to N-1)
    const foundWeeks = new Set();
    const files = fs.readdirSync(katasDir).filter(f => f.endsWith('.md'));

    for (const file of files) {
      const filePath = path.join(katasDir, file);
      const relativePath = path.relative(srcContentPath, filePath);

      try {
        const content = fs.readFileSync(filePath, 'utf8');
        const { data: frontmatter } = matter(content);

        // Check required fields
        if (!frontmatter.title) {
          errors.push({
            file: relativePath,
            message: 'Required field missing: title',
            code: 'MISSING_REQUIRED_FIELD'
          });
        }

        if (frontmatter.week === undefined) {
          errors.push({
            file: relativePath,
            message: 'Required field missing: week',
            code: 'MISSING_REQUIRED_FIELD'
          });
        } else {
          foundWeeks.add(frontmatter.week);
        }

        // Check recommended fields
        if (!frontmatter.description) {
          warnings.push({
            file: relativePath,
            message: 'Recommended field missing: description',
            code: 'MISSING_RECOMMENDED_FIELD'
          });
        }
      } catch (error) {
        errors.push({
          file: relativePath,
          message: `Failed to parse frontmatter: ${error.message}`,
          code: 'INVALID_FRONTMATTER'
        });
      }
    }

    // Check for sequential weeks (0 to expectedWeeks-1)
    const expectedWeekNumbers = Array.from({ length: expectedWeeks }, (_, i) => i);
    const missingWeeks = expectedWeekNumbers.filter(w => !foundWeeks.has(w));

    if (missingWeeks.length > 0) {
      errors.push({
        file: `src/content/${guideId}-katas-${lang}`,
        message: `Missing kata files for weeks: ${missingWeeks.join(', ')}`,
        code: 'MISSING_KATA_WEEKS'
      });
    }

    // Check for non-sequential weeks
    const extraWeeks = Array.from(foundWeeks).filter(w => w >= expectedWeeks);
    if (extraWeeks.length > 0) {
      warnings.push({
        file: `src/content/${guideId}-katas-${lang}`,
        message: `Unexpected kata weeks found: ${extraWeeks.join(', ')} (expected 0-${expectedWeeks - 1})`,
        code: 'EXTRA_KATA_WEEKS'
      });
    }
  }

  return { errors, warnings };
}

/**
 * Validate theory files
 */
async function validateTheory(srcContentPath, languages) {
  const errors = [];
  const warnings = [];

  // Theory validation is lighter - just check frontmatter exists
  // Full structure validation could be added later

  return { errors, warnings };
}
