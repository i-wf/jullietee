
import * as dotenv from 'dotenv';
dotenv.config();
import { db } from './src/db';
import { users } from './src/db/schema';

async function listUsers() {
    try {
        const allUsers = await db.select().from(users);
        console.log('Total users:', allUsers.length);
        console.log(JSON.stringify(allUsers, null, 2));
    } catch (error) {
        console.error('Error fetching users:', error);
    }
}

listUsers();
