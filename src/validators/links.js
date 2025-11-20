import fs from 'fs';
import path from 'path';
import https from 'https';
import http from 'http';

/**
 * Validate links in markdown files
 * @param {string} guidePath - Path to guide directory
 * @param {Object} guideData - Parsed guide.yaml data
 * @param {Object} options - Validation options
 * @returns {Object} Validation result with errors, warnings
 */
export async function validateLinks(guidePath, guideData, options = {}) {
  const errors = [];
  const warnings = [];

  const srcContentPath = path.join(guidePath, 'src/content');
  if (!fs.existsSync(srcContentPath)) {
    return { errors, warnings };
  }

  // Find all markdown files
  const mdFiles = findMarkdownFiles(srcContentPath);

  for (const file of mdFiles) {
    const content = fs.readFileSync(file, 'utf8');
    const relativePath = path.relative(guidePath, file);

    // Extract links from markdown
    const links = extractLinks(content);

    for (const link of links) {
      if (link.url.startsWith('http://') || link.url.startsWith('https://')) {
        // External link
        if (options.checkExternal) {
          const result = await checkExternalLink(link.url);
          if (!result.ok) {
            warnings.push({
              file: relativePath,
              line: link.line,
              message: `Broken external link: ${link.url} (${result.error})`,
              code: 'BROKEN_EXTERNAL_LINK'
            });
          }
        }
      } else if (link.url.startsWith('/') || link.url.startsWith('./') || link.url.startsWith('../')) {
        // Internal link
        const isValid = checkInternalLink(guidePath, file, link.url);
        if (!isValid) {
          errors.push({
            file: relativePath,
            line: link.line,
            message: `Broken internal link: ${link.url}`,
            code: 'BROKEN_INTERNAL_LINK'
          });
        }
      }
    }
  }

  return { errors, warnings };
}

/**
 * Find all markdown files in directory recursively
 */
function findMarkdownFiles(dir) {
  const files = [];

  function traverse(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);

      if (entry.isDirectory()) {
        traverse(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.md')) {
        files.push(fullPath);
      }
    }
  }

  traverse(dir);
  return files;
}

/**
 * Extract links from markdown content
 * @param {string} content - Markdown content
 * @returns {Array} Array of {url, line} objects
 */
function extractLinks(content) {
  const links = [];
  const lines = content.split('\n');

  // Match markdown links: [text](url)
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;

  lines.forEach((line, index) => {
    let match;
    while ((match = linkRegex.exec(line)) !== null) {
      links.push({
        url: match[2],
        line: index + 1
      });
    }
  });

  return links;
}

/**
 * Check if internal link target exists
 * @param {string} guidePath - Base guide path
 * @param {string} sourceFile - File containing the link
 * @param {string} linkUrl - Link URL (relative or absolute)
 * @returns {boolean} True if link target exists
 */
function checkInternalLink(guidePath, sourceFile, linkUrl) {
  // Remove anchor fragments
  const urlWithoutAnchor = linkUrl.split('#')[0];
  if (!urlWithoutAnchor) return true; // Pure anchor links are OK

  let targetPath;

  if (urlWithoutAnchor.startsWith('/')) {
    // Absolute path from guide root
    targetPath = path.join(guidePath, 'src', urlWithoutAnchor);
  } else {
    // Relative path from source file
    const sourceDir = path.dirname(sourceFile);
    targetPath = path.resolve(sourceDir, urlWithoutAnchor);
  }

  // Check if file or directory exists
  if (fs.existsSync(targetPath)) {
    return true;
  }

  // Try with .md extension if not present
  if (!targetPath.endsWith('.md') && fs.existsSync(targetPath + '.md')) {
    return true;
  }

  return false;
}

/**
 * Check if external link is accessible
 * @param {string} url - External URL
 * @returns {Promise<Object>} {ok: boolean, error: string}
 */
async function checkExternalLink(url) {
  return new Promise((resolve) => {
    const client = url.startsWith('https:') ? https : http;
    const timeout = 10000; // 10 second timeout

    const request = client.get(url, { timeout }, (res) => {
      if (res.statusCode >= 200 && res.statusCode < 400) {
        resolve({ ok: true });
      } else {
        resolve({ ok: false, error: `HTTP ${res.statusCode}` });
      }
      res.resume(); // Consume response data
    });

    request.on('error', (err) => {
      resolve({ ok: false, error: err.message });
    });

    request.on('timeout', () => {
      request.destroy();
      resolve({ ok: false, error: 'Timeout' });
    });
  });
}
