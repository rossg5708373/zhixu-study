CREATE TABLE students (id TEXT PRIMARY KEY, owner TEXT NOT NULL, username TEXT NOT NULL, salt TEXT NOT NULL, password TEXT NOT NULL, recovery TEXT NOT NULL, hint TEXT NOT NULL, data TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 0, UNIQUE(owner,username));
--> statement-breakpoint
CREATE TABLE sessions (token TEXT PRIMARY KEY, student TEXT NOT NULL, owner TEXT NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE attempts (owner TEXT PRIMARY KEY, count INTEGER NOT NULL DEFAULT 0, reset INTEGER NOT NULL);
