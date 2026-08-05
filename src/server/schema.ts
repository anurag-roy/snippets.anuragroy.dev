import { relations } from 'drizzle-orm';
import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const snippet = sqliteTable(
  'snippet',
  {
    id: text('id').primaryKey(),
    title: text('title').notNull(),
    slug: text('slug').notNull().unique(),
    body: text('body').notNull(),
    bodyHtml: text('bodyHtml'),
    createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updatedAt', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [uniqueIndex('snippet_slug_uidx').on(table.slug), index('snippet_createdAt_idx').on(table.createdAt)]
);

export const tag = sqliteTable(
  'tag',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull().unique(),
    createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [uniqueIndex('tag_slug_uidx').on(table.slug)]
);

export const snippetTag = sqliteTable(
  'snippet_tag',
  {
    snippetId: text('snippetId')
      .notNull()
      .references(() => snippet.id, { onDelete: 'cascade' }),
    tagId: text('tagId')
      .notNull()
      .references(() => tag.id, { onDelete: 'cascade' }),
  },
  (table) => [primaryKey({ columns: [table.snippetId, table.tagId] }), index('snippet_tag_tagId_idx').on(table.tagId)]
);

export const snippetRelations = relations(snippet, ({ many }) => ({
  snippetTags: many(snippetTag),
}));

export const tagRelations = relations(tag, ({ many }) => ({
  snippetTags: many(snippetTag),
}));

export const snippetTagRelations = relations(snippetTag, ({ one }) => ({
  snippet: one(snippet, {
    fields: [snippetTag.snippetId],
    references: [snippet.id],
  }),
  tag: one(tag, {
    fields: [snippetTag.tagId],
    references: [tag.id],
  }),
}));

export type Snippet = typeof snippet.$inferSelect;
export type Tag = typeof tag.$inferSelect;
