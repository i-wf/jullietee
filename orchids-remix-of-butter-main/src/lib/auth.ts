import { NextRequest } from 'next/server';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';

export interface AuthUser {
    userId: number;
    phone: string;
    role: 'student' | 'teacher' | 'owner' | 'secretary';
    name: string;
}

export async function verifyAuth(request: NextRequest): Promise<AuthUser | null> {
    try {
        // 1. Try to get userId from headers (used by some client-side calls)
        const headerUserId = request.headers.get('x-user-id');

        // 2. Try to get token from cookies
        const cookieStore = await cookies();
        const token = cookieStore.get('auth_token')?.value;

        let userIdStr = headerUserId;

        // If no header, try to use token as userId for now (simple auth fallback)
        if (!userIdStr && token) {
            userIdStr = token;
        }

        if (!userIdStr) return null;

        const userId = parseInt(userIdStr);
        if (isNaN(userId)) return null;

        // Fetch user from database to verify and get role
        const [user] = await db.select()
            .from(users)
            .where(eq(users.id, userId))
            .limit(1);

        if (!user) return null;
        if (user.isBanned) return null;

        return {
            userId: user.id,
            phone: user.phone,
            role: user.role as any,
            name: user.name
        };
    } catch (error) {
        console.error('Auth verification error:', error);
        return null;
    }
}
