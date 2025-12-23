import * as dotenv from 'dotenv';
dotenv.config();
import { db } from '../db';
import { users } from '../db/schema';

async function dump() {
    console.log("--- DUMPING ACCOUNTS ---");
    const allUsers = await db.select().from(users);
    allUsers.forEach(u => {
        console.log(`Role: ${u.role} | Name: ${u.name} | Phone: ${u.phone} | Wallet: ${u.walletBalance}`);
    });
    console.log("--- END DUMP ---");
}

dump().catch(console.error);
