/**
 * JSON Schema for guide.yaml validation
 */
export const guideSchema = {
  type: 'object',
  required: ['id', 'version', 'title', 'languages', 'default_language'],
  properties: {
    schema_version: {
      type: 'string',
      description: 'Schema version for guide.yaml format'
    },
    id: {
      type: 'string',
      pattern: '^[a-z0-9-]+$',
      description: 'Unique guide identifier (lowercase, hyphens allowed)'
    },
    version: {
      type: 'string',
      pattern: '^\\d+\\.\\d+\\.\\d+$',
      description: 'Semantic version (e.g., 1.0.0)'
    },
    title: {
      type: 'object',
      description: 'Guide title in multiple languages',
      properties: {
        de: { type: 'string' },
        en: { type: 'string' }
      }
    },
    description: {
      type: 'object',
      description: 'Guide description in multiple languages',
      properties: {
        de: { type: 'string' },
        en: { type: 'string' }
      }
    },
    author: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        email: { type: 'string', format: 'email' }
      }
    },
    category: {
      type: 'string',
      enum: ['core', 'toolbox', 'community', 'skills'],
      description: 'Guide category'
    },
    tags: {
      type: 'array',
      items: { type: 'string' },
      description: 'Tags for categorization'
    },
    languages: {
      type: 'array',
      items: { type: 'string', pattern: '^[a-z]{2}$' },
      minItems: 1,
      description: 'Supported languages (ISO 639-1 codes)'
    },
    default_language: {
      type: 'string',
      pattern: '^[a-z]{2}$',
      description: 'Default language (ISO 639-1 code)'
    },
    license: {
      type: 'string',
      description: 'Content license (e.g., CC BY 4.0)'
    },
    repository: {
      type: 'string',
      format: 'uri',
      description: 'Source code repository URL'
    },
    published: {
      type: 'boolean',
      description: 'Whether guide is published'
    },
    featured: {
      type: 'boolean',
      description: 'Whether guide is featured'
    },
    sprint: {
      type: 'object',
      properties: {
        weeks: { type: 'number', minimum: 1 },
        recommended_group_size: { type: 'string' },
        can_be_solo: { type: 'boolean' }
      }
    }
  },
  additionalProperties: true // Allow custom fields
};

/**
 * Fields that should trigger warnings if missing
 */
export const recommendedFields = [
  'description',
  'author.name',
  'category',
  'license'
];
