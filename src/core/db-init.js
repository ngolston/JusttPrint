'use strict';

const database = require('./database');
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const { deriveBundleFromFilePath } = require('./bundle-keys');
const printEvents = require('./print-events');
const printerManager = require('./printer-manager');
const { repairModelTagsTable } = require('./models');
const { ensureSlicersTableExists } = require('../server/ipc/slicers');
const { getDatabasePath } = require('./db-path');
const { version } = require('../../package.json');
const { ensureFilamentSchema } = require('./filament-schema');
const { needsUpgradeBackup, writeUpgradeBackup } = require('./upgrade-backup');
const { app } = require('../server/runtime');

// Add this function to initialize the database
function initializeDatabase() {
  try {
    const dbPath = getDatabasePath();
    console.log(`Initializing database at ${dbPath}`);

    // Create database directory if it doesn't exist
    const dbDir = path.dirname(dbPath);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    // Initialize database
    database.db = new Database(dbPath);

    // Enable foreign keys
    database.db.pragma('foreign_keys = ON');

    // Before JusttPrint 10 adds its tables to a 9.x library, keep a copy of it.
    backupBeforeVersion10();

    // Create tables in sequence
    database.db.transaction(() => {
      // Create models table
      database.db
        .prepare(
          `CREATE TABLE IF NOT EXISTS models (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          filePath TEXT UNIQUE,
          fileName TEXT,
          designer TEXT,
          source TEXT,
          notes TEXT,
          description TEXT,
          printed INTEGER,
          print_status TEXT DEFAULT 'unprinted',
          print_count INTEGER DEFAULT 0,
          last_printed_at DATETIME,
          thumbnail TEXT,
          parentModel TEXT,
          title TEXT,
          hash TEXT,
          size INTEGER,
          license TEXT,
          modifiedDate DATETIME,
          dateAdded DATETIME,
          isNew INTEGER DEFAULT 1,
          rating INTEGER DEFAULT 0,
          favorite INTEGER DEFAULT 0,
          bundleKey TEXT,
          bundleLabel TEXT,
          bundleKind TEXT
      )`
        )
        .run();

      // Create tags table
      database.db
        .prepare(
          `CREATE TABLE IF NOT EXISTS tags (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT UNIQUE
      )`
        )
        .run();

      // Create model_tags table
      database.db
        .prepare(
          `CREATE TABLE IF NOT EXISTS model_tags (
          model_id INTEGER,
          tag_id INTEGER,
          FOREIGN KEY(model_id) REFERENCES models(id),
          FOREIGN KEY(tag_id) REFERENCES tags(id),
          PRIMARY KEY(model_id, tag_id)
      )`
        )
        .run();

      // Create settings table
      database.db
        .prepare(
          `CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY,
          value TEXT
      )`
        )
        .run();

      // Create slicers table
      database.db
        .prepare(
          `CREATE TABLE IF NOT EXISTS slicers (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          path TEXT NOT NULL
      )`
        )
        .run();

      // Create indexes for better performance
      database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_filepath ON models(filePath)').run();
      database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_filename ON models(fileName)').run();
      database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_designer ON models(designer)').run();
      database.db.prepare('CREATE INDEX IF NOT EXISTS idx_tags_name ON tags(name)').run();
      database.db.prepare('CREATE INDEX IF NOT EXISTS idx_model_tags_tag_id ON model_tags(tag_id)').run();
      database.db.prepare('CREATE INDEX IF NOT EXISTS idx_model_tags_model_id ON model_tags(model_id)').run();

      // Single-column indexes for sorting and filtering
      database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_size ON models(size)').run();
      database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_modifieddate ON models(modifiedDate)').run();
      database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_license ON models(license)').run();
      database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_parentmodel ON models(parentModel)').run();
      database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_printed ON models(printed)').run();
      database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_hash ON models(hash)').run();

      // Composite indexes for common query patterns
      database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_designer_filename ON models(designer, fileName)').run();
      database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_license_modifieddate ON models(license, modifiedDate)').run();
      database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_printed_modifieddate ON models(printed, modifiedDate)').run();
      database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_parentmodel_modifieddate ON models(parentModel, modifiedDate)').run();
    })();

    // Migrate existing database: add dateAdded column if it doesn't exist
    // This must run before creating indexes on dateAdded
    migrateDateAddedColumn();
    migrateIsNewColumn();
    migrateRatingFavoriteColumns();
    migrateBundleColumns();
    migratePartOfColumn();
    migratePrintLifecycleColumns();
    migrateDescriptionColumn();
    migrateTitleColumn();
    groupsToMerges();
    clearFailurePlaceholderThumbnails();

    // Create index for dateAdded after migration (in case it was just added)
    database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_dateadded ON models(dateAdded)').run();
    database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_isnew ON models(isNew)').run();
    database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_rating ON models(rating)').run();
    database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_favorite ON models(favorite)').run();

    // Clean up any database objects that reference models_old (from old migrations)
    cleanupModelsOldReferences();

    // Repair model_tags table to fix any foreign key issues
    repairModelTagsTable();

    // Check and create slicers table if it doesn't exist
    ensureSlicersTableExists();
    removeFilamentData();
    ensurePartsTablesExist();
    ensureFilamentSchema(database.db);

    // Initialize default settings
    initializeDefaultSettings();

    // Pictures last in the models table, with their flags (thumbnail-column.js): fast lists on a large library.
    try {
      require('./thumbnail-column').ensureThumbnailLast(database.db, { dbPath });
    } catch (error) {
      console.error('[Database] Could not reorganize the models table (lists stay slower):', error.message);
    }

    // Integrity / orphan cleanup: deferred in app.whenReady so startup is not blocked (see setTimeout there)

    return true;
  } catch (err) {
    console.error('Error initializing database:', err);
    console.error(
      `Database Error: failed to initialize the database at ${getDatabasePath()}: ${err.message}. Check that the data folder is writable (PUID/PGID).`
    );
    return false;
  }
}

// Add migration function for dateAdded column
function migrateDateAddedColumn() {
  try {
    console.debug('Checking for dateAdded column migration...');

    // Check if dateAdded column exists
    const tableInfo = database.db.prepare('PRAGMA table_info(models)').all();
    const hasDateAdded = tableInfo.some((col) => col.name === 'dateAdded');

    if (!hasDateAdded) {
      console.log('dateAdded column not found. Adding it...');

      // Add the column
      database.db.prepare('ALTER TABLE models ADD COLUMN dateAdded DATETIME').run();

      // For existing records, set dateAdded = modifiedDate as fallback, or current timestamp if modifiedDate is null
      database.db
        .prepare(
          `
        UPDATE models 
        SET dateAdded = COALESCE(modifiedDate, datetime('now'))
        WHERE dateAdded IS NULL
      `
        )
        .run();

      console.log('dateAdded column added and existing records updated');
    } else {
      console.debug('dateAdded column already exists');
    }

    return true;
  } catch (error) {
    console.error('Error migrating dateAdded column:', error);
    return false;
  }
}

/** Add isNew column for "new until edited" badge; existing rows are not new. */
function migrateIsNewColumn() {
  try {
    console.debug('Checking for isNew column migration...');
    const tableInfo = database.db.prepare('PRAGMA table_info(models)').all();
    const hasIsNew = tableInfo.some((col) => col.name === 'isNew');
    if (!hasIsNew) {
      console.log('isNew column not found. Adding it...');
      database.db.prepare('ALTER TABLE models ADD COLUMN isNew INTEGER DEFAULT 1').run();
      database.db.prepare('UPDATE models SET isNew = 0').run();
      console.log('isNew column added; existing models marked as not new');
    } else {
      console.debug('isNew column already exists');
    }
    return true;
  } catch (error) {
    console.error('Error migrating isNew column:', error);
    return false;
  }
}

/** Add rating (0-5) and favorite (0/1) columns for model engagement. */
function migrateRatingFavoriteColumns() {
  try {
    console.debug('Checking for rating/favorite column migration...');
    const tableInfo = database.db.prepare('PRAGMA table_info(models)').all();
    const hasRating = tableInfo.some((col) => col.name === 'rating');
    const hasFavorite = tableInfo.some((col) => col.name === 'favorite');
    if (!hasRating) {
      console.log('rating column not found. Adding it...');
      database.db.prepare('ALTER TABLE models ADD COLUMN rating INTEGER DEFAULT 0').run();
      database.db.prepare('UPDATE models SET rating = 0 WHERE rating IS NULL').run();
    }
    if (!hasFavorite) {
      console.log('favorite column not found. Adding it...');
      database.db.prepare('ALTER TABLE models ADD COLUMN favorite INTEGER DEFAULT 0').run();
      database.db.prepare('UPDATE models SET favorite = 0 WHERE favorite IS NULL').run();
    }
    return true;
  } catch (error) {
    console.error('Error migrating rating/favorite columns:', error);
    return false;
  }
}

function migratePrintLifecycleColumns() {
  try {
    printEvents.migratePrintLifecycle(database.db);
    printerManager.ensurePrinterSchema(database.db);
    return true;
  } catch (error) {
    console.error('Error migrating print lifecycle columns:', error);
    return false;
  }
}

/** Zip bundle columns for grouped browsing (folder siblings are not bundled). */
/**
 * A model's Description (what the model is: the site's or the 3MF's description), apart from its
 * Notes (what you write about it). Once, every model's notes so far become its description (they
 * were mostly descriptions), and the notes start empty.
 */
/**
 * 8.0: a model's Title (from a 3MF's Title, or typed in Edit) replaces Parent Model. The
 * parentModel column stays (empty since groups went in 8.11, groups-to-merges.js), so 7.x can still
 * open the database. Once: every Parent Model is
 * copied to the Title, and settings that named Parent Model name Title.
 */
function migrateTitleColumn() {
  try {
    const names = new Set(
      database.db
        .prepare('PRAGMA table_info(models)')
        .all()
        .map((col) => col.name)
    );
    if (!names.has('title')) {
      database.db.prepare('ALTER TABLE models ADD COLUMN title TEXT').run();
      console.log('Added models.title');
    }
    database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_title ON models(title)').run();
    const done = database.db.prepare("SELECT value FROM settings WHERE key = 'titleFromParentModel'").get();
    if (!done || done.value !== '1') copyParentModelToTitle();
    // 8.1: a Title is a name, not a file: "Dragon.3mf" → "Dragon" (once).
    const cleaned = database.db.prepare("SELECT value FROM settings WHERE key = 'titleWithoutExtension'").get();
    if (!cleaned) {
      const strip = database.db.prepare('UPDATE models SET title = ? WHERE id = ?');
      let count = 0;
      for (const row of database.db.prepare("SELECT id, title FROM models WHERE title IS NOT NULL AND title != ''").all()) {
        const next = String(row.title)
          .replace(/\.(3mf|stl|obj|step|stp)$/i, '')
          .trim();
        if (next && next !== row.title) {
          strip.run(next, row.id);
          count++;
        }
      }
      database.db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('titleWithoutExtension', '1')").run();
      if (count) console.log(`Took the file extension off ${count} Title(s)`);
    }
  } catch (error) {
    console.error('Title column migration failed:', error);
  }
}

/** 8.0, once: every Parent Model becomes the Title; settings and history that named Parent Model name Title. */
function copyParentModelToTitle() {
  try {
    database.db.transaction(() => {
      const copied = database.db
        .prepare(
          "UPDATE models SET title = TRIM(parentModel) WHERE (title IS NULL OR TRIM(title) = '') AND parentModel IS NOT NULL AND TRIM(parentModel) != ''"
        )
        .run().changes;
      const setting = database.db.prepare('SELECT value FROM settings WHERE key = ?');
      const save = database.db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
      // Settings → Scanning → File Types → 3MF Metadata: the Title checkbox takes the Parent Model one's choice.
      const fill = setting.get('enable3MFParentModel');
      if (fill && !setting.get('enable3MFTitle')) save.run('enable3MFTitle', fill.value);
      // Organize Library's folder layers.
      const layers = setting.get('organizeLibraryLayers');
      if (layers && layers.value && layers.value.includes('parentModel')) save.run('organizeLibraryLayers', layers.value.replace(/parentModel/g, 'title'));
      // History: Parent Model changes are Title changes.
      try {
        database.db.prepare("UPDATE model_changes SET field = 'title' WHERE field = 'parentModel'").run();
      } catch (_) {
        /* no history table yet */
      }
      save.run('titleFromParentModel', '1');
      if (copied) console.log(`Copied the Parent Model of ${copied} model(s) to their Title`);
    })();
  } catch (error) {
    console.error('Title column migration failed:', error);
  }
}

function migrateDescriptionColumn() {
  try {
    const names = new Set(
      database.db
        .prepare('PRAGMA table_info(models)')
        .all()
        .map((col) => col.name)
    );
    if (!names.has('description')) {
      database.db.prepare('ALTER TABLE models ADD COLUMN description TEXT').run();
      console.log('Added models.description');
    }
    const done = database.db.prepare("SELECT value FROM settings WHERE key = 'notesMovedToDescription'").get();
    if (done && done.value === '1') return;
    database.db.transaction(() => {
      const moved = database.db
        .prepare(
          "UPDATE models SET description = CASE WHEN description IS NULL OR description = '' THEN notes ELSE description END, notes = NULL WHERE notes IS NOT NULL AND TRIM(notes) != ''"
        )
        .run().changes;
      database.db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('notesMovedToDescription', '1')").run();
      if (moved) console.log(`Moved the notes of ${moved} model(s) to their description`);
    })();
  } catch (error) {
    console.error('Description column migration failed:', error);
  }
}

/**
 * models.partOf: the id of the model a file belongs to (a model file uploaded on that model's
 * page). Parts are listed on their model's page, not in the library.
 */
function migratePartOfColumn() {
  try {
    const names = new Set(
      database.db
        .prepare('PRAGMA table_info(models)')
        .all()
        .map((col) => col.name)
    );
    if (!names.has('partOf')) {
      database.db.prepare('ALTER TABLE models ADD COLUMN partOf INTEGER').run();
      console.log('Added models.partOf');
    }
    database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_partof ON models(partOf)').run();
  } catch (error) {
    console.error('partOf column migration failed:', error);
  }
}

/** Groups are gone since 8.11: each one becomes a merged model, once (groups-to-merges.js). */
function groupsToMerges() {
  try {
    const result = require('./groups-to-merges').groupsToMerges(database.db);
    if (result.groups) console.log(`Groups are now merged models: ${result.groups} group(s), ${result.merged} model(s) merged`);
  } catch (error) {
    console.error('Turning groups into merged models failed:', error);
  }
}

function migrateBundleColumns() {
  try {
    console.debug('Checking for bundle column migration...');
    const tableInfo = database.db.prepare('PRAGMA table_info(models)').all();
    const names = new Set(tableInfo.map((col) => col.name));
    const additions = [
      ['bundleKey', 'TEXT'],
      ['bundleLabel', 'TEXT'],
      ['bundleKind', 'TEXT']
    ];
    for (const [col, ddl] of additions) {
      if (!names.has(col)) {
        database.db.prepare(`ALTER TABLE models ADD COLUMN ${col} ${ddl}`).run();
        console.log(`Added models.${col}`);
      }
    }
    database.db.prepare('CREATE INDEX IF NOT EXISTS idx_models_bundlekey ON models(bundleKey)').run();

    // After the one-shot zip-only migration, skip the heavy folder-clear + backfill work.
    // New scans/saves already persist bundle fields; remaining NULL keys are intentional for non-zips.
    const migrationDone = database.db.prepare('SELECT value FROM settings WHERE key = ?').get('bundleMigrationZipOnlyComplete')?.value;
    if (migrationDone === '1') {
      return true;
    }

    // Clear legacy folder bundles — only ZIP archives should group via bundle fields.
    const cleared = database.db
      .prepare(
        `
      UPDATE models
      SET bundleKey = NULL, bundleLabel = NULL, bundleKind = NULL
      WHERE bundleKind = 'folder'
         OR (bundleKey IS NOT NULL AND lower(bundleKey) LIKE 'folder:%')
    `
      )
      .run();
    if (cleared.changes > 0) {
      console.log(`Cleared folder bundle fields for ${cleared.changes} model(s)`);
    }

    // Only backfill zip entries still missing keys. Non-zip models correctly stay NULL;
    // selecting all NULL rows re-wrote the whole library on every cold start.
    const rows = database.db
      .prepare(
        `
      SELECT id, filePath FROM models
      WHERE (bundleKey IS NULL OR bundleKey = '')
        AND instr(filePath, '::') > 0
        AND filePath NOT LIKE 'url::%'
    `
      )
      .all();
    if (rows.length > 0) {
      const update = database.db.prepare('UPDATE models SET bundleKey = ?, bundleLabel = ?, bundleKind = ? WHERE id = ?');
      const backfill = database.db.transaction(() => {
        for (const row of rows) {
          const bundle = deriveBundleFromFilePath(row.filePath);
          if (!bundle.bundleKey) continue;
          update.run(bundle.bundleKey, bundle.bundleLabel || null, bundle.bundleKind || null, row.id);
        }
      });
      backfill();
      console.log(`Backfilled bundle fields for ${rows.length} zip model(s)`);
    }

    database.db
      .prepare(
        `INSERT INTO settings (key, value) VALUES ('bundleMigrationZipOnlyComplete', '1')
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`
      )
      .run();
    return true;
  } catch (error) {
    console.error('Error migrating bundle columns:', error);
    return false;
  }
}

/**
 * One-shot: clear tiny data-URL thumbs left by Docker/server load failures.
 * Failure placeholders (typed "STL" / "Model may be corrupted") are ~2–8KB data URLs;
 * real WebGL renders are almost always larger. Resetting to 3d.png clears hasThumbnail
 * so the grid can regenerate.
 */
function clearFailurePlaceholderThumbnails() {
  try {
    const done = database.db.prepare('SELECT value FROM settings WHERE key = ?').get('failurePlaceholderThumbCleanupComplete')?.value;
    if (done === '1') return true;

    console.debug('Clearing likely failure-placeholder thumbnails (one-shot)...');
    const cleared = database.db
      .prepare(
        `
      UPDATE models
      SET thumbnail = '3d.png'
      WHERE thumbnail IS NOT NULL
        AND thumbnail LIKE 'data:image%'
        AND length(thumbnail) < 12000
    `
      )
      .run();
    if (cleared.changes > 0) {
      console.log(`Reset ${cleared.changes} small data-URL thumbnail(s) to 3d.png for regeneration`);
    }

    database.db
      .prepare(
        `INSERT INTO settings (key, value) VALUES ('failurePlaceholderThumbCleanupComplete', '1')
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`
      )
      .run();
    return true;
  } catch (error) {
    console.error('Error clearing failure-placeholder thumbnails:', error);
    return false;
  }
}

// Add this function to clean up any database objects referencing models_old
function cleanupModelsOldReferences() {
  try {
    console.debug('Checking for database objects referencing models_old...');

    // Check for triggers that reference models_old
    const triggers = database.db
      .prepare(
        `
      SELECT name, sql 
      FROM sqlite_master 
      WHERE type='trigger' 
      AND (sql LIKE '%models_old%' OR sql LIKE '%modelsOld%')
    `
      )
      .all();

    if (triggers.length > 0) {
      console.log(`Found ${triggers.length} trigger(s) referencing models_old. Removing them...`);
      for (const trigger of triggers) {
        try {
          database.db.prepare(`DROP TRIGGER IF EXISTS ${trigger.name}`).run();
          console.log(`Removed trigger: ${trigger.name}`);
        } catch (error) {
          console.error(`Error removing trigger ${trigger.name}:`, error);
        }
      }
    }

    // Check for views that reference models_old
    const views = database.db
      .prepare(
        `
      SELECT name, sql 
      FROM sqlite_master 
      WHERE type='view' 
      AND (sql LIKE '%models_old%' OR sql LIKE '%modelsOld%')
    `
      )
      .all();

    if (views.length > 0) {
      console.log(`Found ${views.length} view(s) referencing models_old. Removing them...`);
      for (const view of views) {
        try {
          database.db.prepare(`DROP VIEW IF EXISTS ${view.name}`).run();
          console.log(`Removed view: ${view.name}`);
        } catch (error) {
          console.error(`Error removing view ${view.name}:`, error);
        }
      }
    }

    // Check for indexes that reference models_old (unlikely but possible)
    const indexes = database.db
      .prepare(
        `
      SELECT name 
      FROM sqlite_master 
      WHERE type='index' 
      AND name LIKE '%models_old%'
    `
      )
      .all();

    if (indexes.length > 0) {
      console.log(`Found ${indexes.length} index(es) referencing models_old. Removing them...`);
      for (const index of indexes) {
        try {
          database.db.prepare(`DROP INDEX IF EXISTS ${index.name}`).run();
          console.log(`Removed index: ${index.name}`);
        } catch (error) {
          console.error(`Error removing index ${index.name}:`, error);
        }
      }
    }

    console.debug('Finished cleaning up models_old references');
    return true;
  } catch (error) {
    console.error('Error cleaning up models_old references:', error);
    return false;
  }
}

// Add this function after repairModelTagsTable
function initializeDefaultSettings() {
  try {
    console.debug('Initializing default settings...');

    // Check if settings table exists
    const tableExists = database.db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='settings'").get();
    if (!tableExists) {
      database.db.prepare('CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT)').run();
    }

    // Define default settings
    const defaultSettings = [
      { key: 'theme', value: 'light' },
      { key: 'apiKey', value: null },
      { key: 'aiModel', value: 'gpt-5-nano' },
      { key: 'maxThumbnailSize', value: '300' },
      { key: 'maxConcurrentRenders', value: '3' },
      { key: 'lastVersionCheck', value: new Date().toISOString() },
      { key: 'currentVersion', value: version }, // Use imported version from package.json
      { key: 'versionCheckPerformedOnStartup', value: 'false' }, // New setting for version check tracking
      { key: 'autoUpdateCheck', value: '1' }, // '0' turns off the automatic version check
      { key: 'scanAdditionalFileTypes', value: '[]' }, // JSON array of catalog ids for additional scan types (e.g. ["obj","step"])
      { key: 'scanExcludeFolders', value: '' }, // Extra folder names to skip while scanning, one per line
      { key: 'stlHomeDirectories', value: '[]' }, // JSON array of directories scanned as STL Home
      { key: 'stlHomeExcludeDirectories', value: '[]' }, // JSON array of directories skipped by STL Home scans
      { key: 'aiTagFolderLevels', value: '2' }, // Parent folders sent to AI tagging and used by Tag from Folder
      { key: 'autoTagFromFolderOnScan', value: '0' }, // Add folder-name tags to files a scan newly inserts. No AI.
      { key: 'aiTagMaxTags', value: '10' }, // Maximum number of AI-generated tags
      { key: 'aiTagUseCategories', value: '0' }, // Use category-based tagging
      { key: 'aiTagMergeStrategy', value: 'merge' }, // How to merge AI tags: 'replace', 'merge', 'append'
      { key: 'aiTagAllowRetagging', value: '0' }, // Allow re-tagging even if "AI Tagged" exists
      { key: 'aiTagConcurrency', value: '3' }, // Number of concurrent tag generation requests
      { key: 'browserExtensionPort', value: '5000' }, // HTTP port setting (old name, kept so saved ports still apply)
      { key: 'enableMcpServer', value: '0' }, // MCP listener disabled by default in desktop mode
      { key: 'tlsMode', value: 'off' },
      { key: 'tlsCertPath', value: '' },
      { key: 'tlsKeyPath', value: '' },
      { key: 'tlsCaPath', value: '' },
      { key: 'tlsDomain', value: '' },
      { key: 'tlsEmail', value: '' },
      { key: 'tlsAgreeTos', value: '0' },
      { key: 'tlsUseStaging', value: '0' },
      { key: 'tlsRedirectHttp', value: '0' }
    ];

    // Insert default settings if they don't exist
    const insertStmt = database.db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');

    for (const setting of defaultSettings) {
      insertStmt.run(setting.key, setting.value);
    }

    // Usage tracking was removed; drop its settings from older databases.
    database.db.prepare("DELETE FROM settings WHERE key IN ('CollectUsage', 'ClientId')").run();

    console.debug('Default settings initialized');
    return true;
  } catch (error) {
    console.error('Error initializing default settings:', error);
    return false;
  }
}

function ensurePartsTablesExist() {
  try {
    printEvents.ensurePartsSchema(database.db);
    return true;
  } catch (error) {
    console.error('Error ensuring parts tables exist:', error);
    return false;
  }
}

/**
 * Filament was removed in 7.0 (and Spoolman, which synced it, in 6.0): drop the catalog, the
 * filaments on models and in the print history, and their settings. Print events themselves stay.
 * Does nothing once done.
 */
function removeFilamentData() {
  try {
    const db = database.db;
    const tables = ['print_event_filaments', 'model_filaments', 'filaments'].filter((name) =>
      db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(name)
    );
    const settings = db.prepare("DELETE FROM settings WHERE key IN ('spoolmanUrl', 'spoolmanApiToken', 'filamentFilters', 'selectedFilaments')").run().changes;
    if (!tables.length && !settings) return;
    const filaments = tables.includes('filaments') ? db.prepare('SELECT COUNT(*) AS n FROM filaments').get().n : 0;
    db.transaction(() => {
      for (const name of tables) db.prepare(`DROP TABLE ${name}`).run();
    })();
    console.log(`Removed filament data: ${filaments} filament(s) and ${tables.length} table(s)${settings ? `, ${settings} setting(s)` : ''}`);
  } catch (error) {
    console.error('Error removing filament data:', error);
  }
}

/**
 * The first 10.0 start on a 9.x library copies the database into the backups folder (the
 * automatic backups' folder, Settings → Backup) before anything changes. The 10.0 changes only
 * add tables and columns, which 9.x ignores, so a failed copy is logged and startup goes on.
 */
function backupBeforeVersion10() {
  const db = database.db;
  if (!needsUpgradeBackup(db, 'spools')) return;
  let directory = path.join(app.getPath('userData'), 'backups');
  try {
    const saved = db.prepare("SELECT value FROM settings WHERE key = 'autoBackupDirectory'").get();
    if (saved && path.isAbsolute(String(saved.value || '').trim())) directory = String(saved.value).trim();
  } catch (_) {
    /* no settings table yet */
  }
  try {
    const file = writeUpgradeBackup(db, directory, '10.0');
    console.log(`[Database] Backed up the library before upgrading to 10.0: ${file}`);
  } catch (error) {
    console.error(`[Database] Could not back up the library before upgrading to 10.0 (going on; 9.x can still open it): ${error.message}`);
  }
}

/**
 * A full integrity check reads the whole database file on the server's own thread, and the server
 * answers nothing while it runs: 13 minutes on a 20 GB library on a Raspberry Pi (quick_check takes
 * as long, it reads every page too). So it is not run at every start, only on the start after the server stopped on a "database
 * is damaged" error, marked by this file next to the database.
 */
const integrityMarkPath = () => `${getDatabasePath()}.check`;

/** Marks the database for a full check on the next start when the error says it is damaged. */
function markForIntegrityCheck(error) {
  if (!/^SQLITE_(CORRUPT|NOTADB)/.test(String(error?.code))) return;
  try {
    fs.writeFileSync(integrityMarkPath(), `${new Date().toISOString()} ${error.code}: ${error.message}\n`);
  } catch (writeError) {
    console.error('[Database] Could not mark the database for a check on the next start:', writeError.message);
  }
}

function verifyDatabaseIntegrity() {
  try {
    console.debug('Verifying database integrity...');

    // Check if foreign keys are enabled
    const foreignKeysEnabled = database.db.pragma('foreign_keys');
    console.debug(`Foreign keys enabled: ${foreignKeysEnabled}`);

    const mark = integrityMarkPath();
    if (fs.existsSync(mark)) {
      console.warn(`[Database] Checking the whole database after this error (the server answers nothing meanwhile): ${fs.readFileSync(mark, 'utf8').trim()}`);
      let problems;
      try {
        problems = database.db.pragma('integrity_check', { simple: false }).map((row) => row.integrity_check);
      } catch (error) {
        problems = [error.message]; // too damaged for the check to finish
      }
      if (problems.length === 1 && problems[0] === 'ok') {
        console.log('[Database] Integrity check: ok');
        fs.rmSync(mark, { force: true });
      } else {
        // The mark stays: the database is checked again on every start until a backup is restored.
        console.error(`[Database] Integrity check found damage, restore a backup: ${problems.slice(0, 20).join('; ')}`);
      }
    }

    repairModelTagsTable();

    return true;
  } catch (error) {
    console.error('Database integrity check failed:', error);
    return false;
  }
}

module.exports = { initializeDatabase, verifyDatabaseIntegrity, markForIntegrityCheck, removeFilamentData };
