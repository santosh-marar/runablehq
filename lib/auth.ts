import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { admin as adminPlugin } from 'better-auth/plugins';
import { MongoClient } from 'mongodb';


// const client = new MongoClient("mongodb://localhost:27017/database");
const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db();

export const auth = betterAuth({
  database: mongodbAdapter(db,{
    client,
  }),
  plugins: [
    adminPlugin({
      defaultRole: 'user',
      adminRole: ['admin', 'super_admin'],
      defaultBanReason: 'Spamming',
      impersonationSessionDuration: 60 * 60 * 24 * 7,
    }),
  ],
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false, // Set to true in production
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    },
  },
  secret: process.env.BETTER_AUTH_SECRET!,
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3000',
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 30 * 24 * 60 * 60,
    },
  },
});
