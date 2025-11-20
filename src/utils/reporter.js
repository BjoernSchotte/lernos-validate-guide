import chalk from 'chalk';

/**
 * Format validation results for human-readable console output
 * @param {Object} result - Validation result
 * @returns {string} Formatted output
 */
export function formatHumanReadable(result) {
  const lines = [];

  // Structure Validation Header
  if (result.errors.length === 0 && result.warnings.length === 0) {
    lines.push(chalk.green('✅ Structure Validation'));
    lines.push(chalk.green('  ✓ guide.yaml exists and is valid'));
    lines.push(chalk.green('  ✓ All required fields present'));
  } else {
    lines.push(chalk.yellow('⚠️  Structure Validation'));
  }

  // Errors
  if (result.errors.length > 0) {
    lines.push('');
    lines.push(chalk.red.bold('❌ Errors:'));
    for (const error of result.errors) {
      const location = error.line
        ? `${error.file}:${error.line}`
        : error.file;
      lines.push(chalk.red(`  ${location}`));
      lines.push(chalk.red(`    ${error.message}`));
    }
  }

  // Warnings
  if (result.warnings.length > 0) {
    lines.push('');
    lines.push(chalk.yellow.bold('⚠️  Warnings:'));
    for (const warning of result.warnings) {
      const location = warning.line
        ? `${warning.file}:${warning.line}`
        : warning.file;
      lines.push(chalk.yellow(`  ${location}`));
      lines.push(chalk.yellow(`    ${warning.message}`));
    }
  }

  // Info
  if (result.info.length > 0) {
    lines.push('');
    lines.push(chalk.blue.bold('ℹ️  Info:'));
    for (const info of result.info) {
      lines.push(chalk.blue(`  ${info.file}`));
      lines.push(chalk.blue(`    ${info.message}`));
    }
  }

  // Summary
  lines.push('');
  lines.push(chalk.bold('Summary:'));
  lines.push(`  ${result.errors.length} error(s), ${result.warnings.length} warning(s), ${result.info.length} info`);
  lines.push(`  Exit code: ${result.exitCode}`);

  // Final status
  lines.push('');
  if (result.exitCode === 0) {
    lines.push(chalk.green.bold('✅ Validation passed'));
  } else if (result.exitCode === 1) {
    lines.push(chalk.yellow.bold('⚠️  Validation passed with warnings'));
  } else {
    lines.push(chalk.red.bold('❌ Validation failed'));
  }

  return lines.join('\n');
}

/**
 * Format validation results as JSON
 * @param {Object} result - Validation result
 * @returns {string} JSON output
 */
export function formatJSON(result) {
  return JSON.stringify(result, null, 2);
}
