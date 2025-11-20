#!/usr/bin/env node

import { Command } from 'commander';
import { validateGuide } from '../src/index.js';
import { formatHumanReadable, formatJSON } from '../src/utils/reporter.js';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read package.json for version
const packageJsonPath = path.join(__dirname, '../package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

const program = new Command();

program
  .name('validate-guide')
  .description('Validate lernOS guide structure and content')
  .version(packageJson.version)
  .argument('[path]', 'Path to guide directory', '.')
  .option('--check-external', 'Check external HTTP/HTTPS links (slow)')
  .option('--default-lang-only', 'Only validate default language (skip completeness)')
  .option('--continue-on-error', 'Don\'t stop after structure validation fails')
  .option('--json', 'Output JSON instead of human-readable')
  .option('--strict', 'Treat warnings as errors (exit code 2)')
  .action(async (guidePath, options) => {
    try {
      // Resolve path to absolute
      const absolutePath = path.resolve(process.cwd(), guidePath);

      // Validate guide
      const result = await validateGuide(absolutePath, {
        checkExternal: options.checkExternal || false,
        defaultLangOnly: options.defaultLangOnly || false,
        continueOnError: options.continueOnError || false,
        strict: options.strict || false
      });

      // Format output
      const output = options.json
        ? formatJSON(result)
        : formatHumanReadable(result);

      console.log(output);

      // Exit with appropriate code
      process.exit(result.exitCode);
    } catch (error) {
      console.error('Fatal error:', error.message);
      if (process.env.DEBUG) {
        console.error(error.stack);
      }
      process.exit(3);
    }
  });

program.parse();
