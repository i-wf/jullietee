import * as dotenv from 'dotenv';
dotenv.config();
import { db } from './src/db';
import { users } from './src/db/schema';
import bcrypt from 'bcryptjs';

async function createTeacherAccount() {
    try {
        const phone = '01000000001';
        const password = 'teacher123';
        const name = 'معلم تجريبي';

        const hashedPassword = await bcrypt.hash(password, 10);

        const newTeacher = await db.insert(users).values({
            phone: phone,
            password: hashedPassword,
            name: name,
            role: 'teacher',
            grade: null,
            subjects: 'جميع المواد',
            teacherSubscriptionType: 'premium',
            teacherSubscriptionExpiresAt: '2099-12-31T23:59:59.999Z', // Infinite subscription
            storageUsed: 0,
            walletBalance: 0,
            isBanned: false,
            createdAt: new Date().toISOString(),
        }).returning();

        console.log('✅ Teacher account created successfully!');
        console.log('📱 Phone:', phone);
        console.log('🔑 Password:', password);
        console.log('👤 Name:', name);
        console.log('💎 Subscription: Premium (Infinite)');
        console.log('📅 Expires:', '2099-12-31');
        console.log('\nAccount Details:', JSON.stringify(newTeacher[0], null, 2));
    } catch (error) {
        console.error('❌ Error creating teacher account:', error);
    }
}

createTeacherAccount();
