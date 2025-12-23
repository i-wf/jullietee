# 🔐 Test Accounts for Moalimeek Platform

## All Available Test Accounts

### 1. Owner Account #1
- **Phone:** `01111111111`
- **Password:** `owner123`
- **Role:** Owner (Admin)
- **Created:** Via `create_accounts.js` script
- **Status:** ✅ Active

### 2. Owner/Center Account #2
- **Phone:** `01222222222`
- **Password:** `center123`
- **Role:** Owner (Center)
- **Name:** مركز تعليمي
- **Center Name:** مركز التفوق التعليمي
- **Created:** Via `create_center_account.js` script
- **Status:** ✅ Active

### 3. Teacher Account
- **Phone:** `01000000001`
- **Password:** `teacher123`
- **Role:** Teacher
- **Premium Status:** Infinite (unlimited access)
- **Created:** Via `create_accounts.js` script
- **Status:** ✅ Active

---

## Login Instructions

1. Navigate to: **http://localhost:3000/login**
2. Enter the phone number (without country code, e.g., `01222222222`)
3. Enter the password (e.g., `center123`)
4. Click "تسجيل الدخول" (Login)

---

## Registration Error Fix

### Problem
When trying to register a new owner/center account through the UI, you encounter:
```
Internal server error: Failed query: insert into "users" ("id", ... 
values (null, ?, ?, ...)
```

###Root Cause
Drizzle ORM's `.returning()` clause in SQLite attempts to include the `id` field in the INSERT statement with a `null` value, which conflicts with SQLite's `AUTOINCREMENT` behavior.

### Workaround Solutions

#### Solution 1: Use Direct Database Script (Recommended for Testing)
Use the provided scripts to create accounts:
- `create_center_account.js` - Creates owner/center accounts
- `create_accounts.js` - Creates owner + teacher accounts

These scripts bypass the registration API and work correctly.

#### Solution 2: Register as Student or Teacher (Temporary)
The registration may work for student and teacher roles. The error seems specific to owner role registration.

#### Solution 3: Fix the Registration API (For Production)
The issue is in `src/app/api/auth/register/route.ts` at line 129-131:

**Current Code:**
```typescript
const newUser = await db.insert(users)
  .values(userData)
  .returning();
```

**Potential Fix:**
Remove `.returning()` and use a separate SELECT query to get the created user:
```typescript
await db.insert(users).values(userData);

const newUser = await db.select()
  .from(users)
  .where(eq(users.phone, trimmedPhone))
  .limit(1);
```

**Note:** This fix needs testing to ensure referral code generation still works correctly.

---

## Testing the Center UI

Now that you have a center account (`01222222222` / `center123`), you can:

1. Login at: http://localhost:3000/login
2. Access the owner dashboard
3. View center management features
4. Test all owner-specific UI components

---

## Quick Reference Card

| Account Type | Phone | Password | Status |
|--------------|-------|----------|--------|
| Owner #1 | 01111111111 | owner123 | ✅ |
| Center (Owner #2) | 01222222222 | center123 | ✅ |
| Teacher | 01000000001 | teacher123 | ✅ |

---

## Need More Accounts?

### Create Student Account
Run the registration UI and select "student" role - should work fine.

### Create Another Teacher
Modify `create_center_account.js` and change:
- `role` to `'teacher'`
- `phone` to a new number
- Remove `centerName` field

### Create Secretary
Use the secretary access code system (if implemented) or modify the script.

---

**Last Updated:** 2025-12-21  
**Scripts Location:** Project root directory  
**Database:** `local.db` (SQLite)
