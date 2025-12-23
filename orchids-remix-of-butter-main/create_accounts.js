const { createClient } = require('@libsql/client');
const bcrypt = require('bcryptjs');

const client = createClient({
    url: 'file:local.db',
});

async function createAccounts() {
    try {
        // Hash passwords
        const ownerPassword = await bcrypt.hash('owner123', 10);
        const teacherPassword = await bcrypt.hash('teacher123', 10);

        // Create Owner Account
        await client.execute({
            sql: `INSERT INTO users (
        phone, password, name, role, grade, subjects,
        teacher_subscription_type, teacher_subscription_expires_at,
        storage_used, wallet_balance, is_banned, created_at, center_name
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            args: [
                '01111111111',
                ownerPassword,
                'مالك النظام',
                'owner',
                null,
                null,
                null,
                null,
                0,
                0,
                false,
                new Date().toISOString(),
                'مركز التعليم'
            ]
        });

        console.log('Owner account created!');
        console.log(' Phone: 01111111111');
        console.log(' Password: owner123');
        console.log(' Name: مالك النظام');
        console.log(' Center: مركز التعليم');
        console.log('');

        // Create Premium Teacher Account
        await client.execute({
            sql: `INSERT INTO users (
        phone, password, name, role, grade, subjects,
        teacher_subscription_type, teacher_subscription_expires_at,
        storage_used, wallet_balance, is_banned, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            args: [
                '01000000001',
                teacherPassword,
                'معلم تجريبي',
                'teacher',
                null,
                'جميع المواد',
                'premium',
                '2099-12-31T23:59:59.999Z',
                0,
                0,
                false,
                new Date().toISOString()
            ]
        });

        console.log('  Teacher account created!');
        console.log(' Phone: 01000000001');
        console.log(' Password: teacher123');
        console.log(' Name: معلم تجريبي');
        console.log(' Subscription: Premium (Infinite)');
        console.log(' Expires: 2099-12-31');

    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

createAccounts();
