const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const db = new sqlite3.Database('./local.db');

async function createTeacher() {
    const phone = '01000000001';
    const password = 'teacher123';
    const name = 'معلم تجريبي';

    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = `INSERT INTO users (
    phone, password, name, role, grade, subjects,
    teacher_subscription_type, teacher_subscription_expires_at,
    storage_used, wallet_balance, is_banned, created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    const values = [
        phone,
        hashedPassword,
        name,
        'teacher',
        null,
        'جميع المواد',
        'premium',
        '2099-12-31T23:59:59.999Z',
        0,
        0,
        0,
        new Date().toISOString()
    ];

    db.run(sql, values, function (err) {
        if (err) {
            console.error('❌ Error:', err.message);
        } else {
            console.log('✅ Teacher account created successfully!');
            console.log('📱 Phone: 01000000001');
            console.log('🔑 Password: teacher123');
            console.log('👤 Name: معلم تجريبي');
            console.log('💎 Subscription: Premium (Infinite)');
            console.log('📅 Expires: 2099-12-31');
            console.log('🆔 ID:', this.lastID);
        }
        db.close();
    });
}

createTeacher();
