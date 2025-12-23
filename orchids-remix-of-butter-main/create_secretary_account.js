// Script to create a secretary account linked to teacher
import { createClient } from '@libsql/client';
import bcrypt from 'bcryptjs';

async function createSecretaryAccount() {
    const client = createClient({
        url: 'file:./local.db'
    });

    try {
        console.log('Creating secretary account...');

        // Account details
        const phone = '01333333333';
        const password = 'secretary123';
        const name = 'سكرتير تجريبي';
        const role = 'secretary';
        const teacherId = 4; // Link to teacher account (ID from teacher account)

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log('Password hashed successfully');

        // Insert secretary
        await client.execute({
            sql: `INSERT INTO users (
        phone, password, role, name, teacher_id,
        storage_used, wallet_balance, is_banned, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            args: [
                phone,
                hashedPassword,
                role,
                name,
                teacherId,
                0,              // storage_used
                0,              // wallet_balance
                0,              // is_banned (false)
                new Date().toISOString()
            ]
        });

        console.log('✅ Secretary account created successfully!');
        console.log('');
        console.log('=== SECRETARY ACCOUNT DETAILS ===');
        console.log('Phone:', phone);
        console.log('Password:', password);
        console.log('Role:', role);
        console.log('Name:', name);
        console.log('Linked to Teacher ID:', teacherId);
        console.log('');
        console.log('Login at: http://localhost:3000/login');
        console.log('====================================');

    } catch (error) {
        console.error('Error creating secretary account:', error);
        throw error;
    } finally {
        client.close();
    }
}

createSecretaryAccount();
