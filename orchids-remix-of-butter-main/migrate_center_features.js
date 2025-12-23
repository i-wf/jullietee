// Migration script to add new tables for center dashboard features
import { createClient } from '@libsql/client';

async function migrate() {
    const client = createClient({
        url: 'file:./local.db'
    });

    try {
        console.log('Starting migration...');

        // Add profileIsPublic column to users table
        console.log('1. Adding profileIsPublic column to users...');
        await client.execute(`
      ALTER TABLE users ADD COLUMN profile_is_public INTEGER DEFAULT 1 NOT NULL;
    `);

        // Create center_teachers table
        console.log('2. Creating center_teachers table...');
        await client.execute(`
      CREATE TABLE IF NOT EXISTS center_teachers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        center_id INTEGER NOT NULL REFERENCES users(id),
        teacher_id INTEGER NOT NULL REFERENCES users(id),
        status TEXT NOT NULL DEFAULT 'active',
        joined_at TEXT NOT NULL,
        left_at TEXT,
        UNIQUE(center_id, teacher_id)
      );
    `);

        // Create teacher_subscription_codes table
        console.log('3. Creating teacher_subscription_codes table...');
        await client.execute(`
      CREATE TABLE IF NOT EXISTS teacher_subscription_codes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL UNIQUE,
        teacher_phone TEXT,
        subscription_type TEXT NOT NULL,
        duration_months INTEGER NOT NULL,
        is_redeemed INTEGER DEFAULT 0 NOT NULL,
        redeemed_by INTEGER REFERENCES users(id),
        redeemed_at TEXT,
        created_by_owner_id INTEGER NOT NULL REFERENCES users(id),
        expires_at TEXT,
        notes TEXT,
        created_at TEXT NOT NULL
      );
    `);

        // Create subscription_renewals table
        console.log('4. Creating subscription_renewals table...');
        await client.execute(`
      CREATE TABLE IF NOT EXISTS subscription_renewals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        teacher_id INTEGER NOT NULL REFERENCES users(id),
        subscription_type TEXT NOT NULL,
        previous_expires_at TEXT,
        new_expires_at TEXT NOT NULL,
        payment_method TEXT NOT NULL,
        amount_paid INTEGER,
        code_used TEXT,
        transaction_id TEXT,
        created_at TEXT NOT NULL
      );
    `);

        console.log('✅ Migration completed successfully!');
        console.log('');
        console.log('New tables created:');
        console.log('  - center_teachers (center-teacher relationships)');
        console.log('  - teacher_subscription_codes (subscription code system)');
        console.log('  - subscription_renewals (renewal tracking)');
        console.log('');
        console.log('New columns:');
        console.log('  - users.profile_is_public (privacy settings)');

    } catch (error) {
        console.error('Migration error:', error);
        if (error.message && error.message.includes('duplicate column')) {
            console.log('⚠️  Some columns already exist, continuing...');
        } else {
            throw error;
        }
    } finally {
        client.close();
    }
}

migrate();
