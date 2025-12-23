// Script to create a CENTER/OWNER account directly in the database
// This bypasses the registration API to avoid the id insertion error

import { createClient } from '@libsql/client';
import bcrypt from 'bcryptjs';

async function createCenterAccount() {
    const client = createClient({
        url: 'file:./local.db'
    });

    try {
        console.log('Creating center/owner account...');

        // Account details
        const phone = '01222222222';
        const password = 'center123';
        const name = 'مركز تعليمي';
        const centerName = 'مركز التفوق التعليمي';
        const role = 'owner';

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log('Password hashed successfully');

        // Insert user WITHOUT specifying id (let SQLite auto-increment)
        const result = await client.execute({
            sql: `INSERT INTO users (
        phone, password, role, name, center_name,
        storage_used, wallet_balance, is_banned, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            args: [
                phone,
                hashedPassword,
                role,
                name,
                centerName,
                0,              // storage_used
                0,              // wallet_balance
                0,              // is_banned (false)
                new Date().toISOString()
            ]
        });

        console.log('✅ Center account created successfully!');
        console.log('');
        console.log('=== CENTER/OWNER ACCOUNT DETAILS ===');
        console.log('Phone:', phone);
        console.log('Password:', password);
        console.log('Role:', role);
        console.log('Name:', name);
        console.log('Center Name:', centerName);
        console.log('');
        console.log('Login at: http://localhost:3000/login');
        console.log('====================================');

    } catch (error) {
        console.error('Error creating center account:', error);
        throw error;
    } finally {
        client.close();
    }
}

createCenterAccount();
