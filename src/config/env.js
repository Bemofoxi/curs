import 'dotenv/config';

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL отсутствует. Выполните npm run setup.');
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.startsWith('REPLACE')) {
  throw new Error('JWT_SECRET должен содержать не менее 32 случайных символов.');
}
export const config = {
  port: Number(process.env.PORT || 3000),
  host: process.env.HOST || '127.0.0.1',
  secret: process.env.JWT_SECRET,
  production: process.env.NODE_ENV === 'production',
};
