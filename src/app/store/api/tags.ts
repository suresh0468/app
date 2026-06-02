/**
 * Centralized tag management for Redux Toolkit Query.
 * Add new tags here as you add new features.
 */
export const Tags = {
  Chapters: 'Chapters',
  Slokas: 'Slokas',
} as const;

// Create a type from the object values
export type TagType = (typeof Tags)[keyof typeof Tags];


