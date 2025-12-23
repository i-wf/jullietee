-- Create Owner Account
INSERT INTO users (
  phone, password, name, role, grade, subjects,
  teacher_subscription_type, teacher_subscription_expires_at,
  storage_used, wallet_balance, is_banned, created_at, center_name
) VALUES (
  '01111111111',
  '$2a$10$YourHashedPasswordHere',
  'مالك النظام',
  'owner',
  NULL,
  NULL,
  NULL,
  NULL,
  0,
  0,
  0,
  datetime('now'),
  'مركز التعليم'
);

-- Create Premium Teacher Account
INSERT INTO users (
  phone, password, name, role, grade, subjects,
  teacher_subscription_type, teacher_subscription_expires_at,
  storage_used, wallet_balance, is_banned, created_at
) VALUES (
  '01000000001',
  '$2a$10$YourHashedPasswordHere',
  'معلم تجريبي',
  'teacher',
  NULL,
  'جميع المواد',
  'premium',
  '2099-12-31T23:59:59.999Z',
  0,
  0,
  0,
  datetime('now')
);
