import fs from 'fs';
import path from 'path';

/**
 * Validate language completeness (matching files for all declared languages)
 * @param {string} guidePath - Path to guide directory
 * @param {Object} guideData - Parsed guide.yaml data
 * @param {Object} options - Validation options
 * @returns {Object} Validation result with warnings
 */
export async function validateCompleteness(guidePath, guideData, options = {}) {
  const warnings = [];

  if (options.defaultLangOnly) {
    return { warnings };
  }

  const srcContentPath = path.join(guidePath, 'src/content');
  if (!fs.existsSync(srcContentPath)) {
    return { warnings };
  }

  const languages = guideData.languages || [];
  const guideId = guideData.id;

  // Check katas completeness
  const katasFiles = collectLanguageFiles(srcContentPath, guideId, 'katas', languages);
  const katasWarnings = checkFileCompleteness(katasFiles, languages, 'katas');
  warnings.push(...katasWarnings);

  // Check theory completeness
  const theoryFiles = collectLanguageFiles(srcContentPath, guideId, 'theory', languages);
  const theoryWarnings = checkFileCompleteness(theoryFiles, languages, 'theory');
  warnings.push(...theoryWarnings);

  return { warnings };
}

/**
 * Collect files for each language
 * @returns {Object} Map of language -> files
 */
function collectLanguageFiles(srcContentPath, guideId, type, languages) {
  const filesByLang = {};

  for (const lang of languages) {
    const dir = path.join(srcContentPath, `${guideId}-${type}-${lang}`);
    if (fs.existsSync(dir)) {
      const files = fs.readdirSync(dir)
        .filter(f => f.endsWith('.md'))
        .map(f => f.replace(/-[a-z]{2}\.md$/, '.md')); // Normalize filenames
      filesByLang[lang] = new Set(files);
    } else {
      filesByLang[lang] = new Set();
    }
  }

  return filesByLang;
}

/**
 * Check if all languages have matching files
 * @returns {Array} Warnings for missing translations
 */
function checkFileCompleteness(filesByLang, languages, type) {
  const warnings = [];

  if (languages.length < 2) {
    return warnings; // Nothing to check for single language
  }

  // Get all unique filenames across all languages
  const allFiles = new Set();
  for (const files of Object.values(filesByLang)) {
    for (const file of files) {
      allFiles.add(file);
    }
  }

  // Check each file exists in all languages
  for (const file of allFiles) {
    for (const lang of languages) {
      const files = filesByLang[lang];
      if (!files.has(file)) {
        warnings.push({
          file: `src/content/*-${type}-${lang}/${file}`,
          message: `Missing ${lang} translation for ${file}`,
          code: 'MISSING_TRANSLATION'
        });
      }
    }
  }

  return warnings;
}
