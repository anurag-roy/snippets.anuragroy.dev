PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS "user" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL UNIQUE,
  "emailVerified" INTEGER NOT NULL DEFAULT 0,
  "image" TEXT,
  "createdAt" INTEGER NOT NULL,
  "updatedAt" INTEGER NOT NULL,
  "username" TEXT UNIQUE,
  "displayUsername" TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS "user_username_uidx" ON "user" ("username");

CREATE TABLE IF NOT EXISTS "session" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "expiresAt" INTEGER NOT NULL,
  "token" TEXT NOT NULL UNIQUE,
  "createdAt" INTEGER NOT NULL,
  "updatedAt" INTEGER NOT NULL,
  "ipAddress" TEXT,
  "userAgent" TEXT,
  "userId" TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "session_token_uidx" ON "session" ("token");
CREATE INDEX IF NOT EXISTS "session_userId_idx" ON "session" ("userId");

CREATE TABLE IF NOT EXISTS "account" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "accountId" TEXT NOT NULL,
  "providerId" TEXT NOT NULL,
  "userId" TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  "accessToken" TEXT,
  "refreshToken" TEXT,
  "idToken" TEXT,
  "accessTokenExpiresAt" INTEGER,
  "refreshTokenExpiresAt" INTEGER,
  "scope" TEXT,
  "password" TEXT,
  "createdAt" INTEGER NOT NULL,
  "updatedAt" INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS "account_userId_idx" ON "account" ("userId");
CREATE INDEX IF NOT EXISTS "account_provider_account_idx" ON "account" ("providerId", "accountId");

CREATE TABLE IF NOT EXISTS "verification" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "identifier" TEXT NOT NULL,
  "value" TEXT NOT NULL,
  "expiresAt" INTEGER NOT NULL,
  "createdAt" INTEGER NOT NULL,
  "updatedAt" INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS "verification_identifier_idx" ON "verification" ("identifier");

CREATE TABLE IF NOT EXISTS "snippet" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "title" TEXT NOT NULL,
  "slug" TEXT NOT NULL UNIQUE,
  "body" TEXT NOT NULL,
  "createdAt" INTEGER NOT NULL,
  "updatedAt" INTEGER NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "snippet_slug_uidx" ON "snippet" ("slug");
CREATE INDEX IF NOT EXISTS "snippet_createdAt_idx" ON "snippet" ("createdAt");

CREATE TABLE IF NOT EXISTS "tag" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL UNIQUE,
  "createdAt" INTEGER NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "tag_slug_uidx" ON "tag" ("slug");

CREATE TABLE IF NOT EXISTS "snippet_tag" (
  "snippetId" TEXT NOT NULL REFERENCES "snippet" ("id") ON DELETE CASCADE,
  "tagId" TEXT NOT NULL REFERENCES "tag" ("id") ON DELETE CASCADE,
  PRIMARY KEY ("snippetId", "tagId")
);

CREATE INDEX IF NOT EXISTS "snippet_tag_tagId_idx" ON "snippet_tag" ("tagId");

CREATE VIRTUAL TABLE IF NOT EXISTS "snippet_fts" USING fts5(
  "title",
  "tags",
  "body",
  tokenize = "porter unicode61"
);

CREATE TRIGGER IF NOT EXISTS "snippet_ai" AFTER INSERT ON "snippet" BEGIN
  INSERT INTO "snippet_fts" ("rowid", "title", "tags", "body")
  VALUES (new.rowid, new.title, '', new.body);
END;

CREATE TRIGGER IF NOT EXISTS "snippet_au" AFTER UPDATE OF "title", "body" ON "snippet" BEGIN
  DELETE FROM "snippet_fts" WHERE "rowid" = old.rowid;
  INSERT INTO "snippet_fts" ("rowid", "title", "tags", "body")
  VALUES (
    new.rowid,
    new.title,
    COALESCE((
      SELECT group_concat("tag"."name", ' ')
      FROM "snippet_tag"
      INNER JOIN "tag" ON "tag"."id" = "snippet_tag"."tagId"
      WHERE "snippet_tag"."snippetId" = new.id
    ), ''),
    new.body
  );
END;

CREATE TRIGGER IF NOT EXISTS "snippet_ad" AFTER DELETE ON "snippet" BEGIN
  DELETE FROM "snippet_fts" WHERE "rowid" = old.rowid;
END;

CREATE TRIGGER IF NOT EXISTS "snippet_tag_ai" AFTER INSERT ON "snippet_tag" BEGIN
  DELETE FROM "snippet_fts"
  WHERE "rowid" = (SELECT "rowid" FROM "snippet" WHERE "id" = new."snippetId");

  INSERT INTO "snippet_fts" ("rowid", "title", "tags", "body")
  SELECT
    "snippet"."rowid",
    "snippet"."title",
    COALESCE(group_concat("tag"."name", ' '), ''),
    "snippet"."body"
  FROM "snippet"
  LEFT JOIN "snippet_tag" ON "snippet_tag"."snippetId" = "snippet"."id"
  LEFT JOIN "tag" ON "tag"."id" = "snippet_tag"."tagId"
  WHERE "snippet"."id" = new."snippetId"
  GROUP BY "snippet"."rowid";
END;

CREATE TRIGGER IF NOT EXISTS "snippet_tag_ad" AFTER DELETE ON "snippet_tag" BEGIN
  DELETE FROM "snippet_fts"
  WHERE "rowid" = (SELECT "rowid" FROM "snippet" WHERE "id" = old."snippetId");

  INSERT INTO "snippet_fts" ("rowid", "title", "tags", "body")
  SELECT
    "snippet"."rowid",
    "snippet"."title",
    COALESCE(group_concat("tag"."name", ' '), ''),
    "snippet"."body"
  FROM "snippet"
  LEFT JOIN "snippet_tag" ON "snippet_tag"."snippetId" = "snippet"."id"
  LEFT JOIN "tag" ON "tag"."id" = "snippet_tag"."tagId"
  WHERE "snippet"."id" = old."snippetId"
  GROUP BY "snippet"."rowid";
END;
