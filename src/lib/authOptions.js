import { dbConnect } from './dbConnect';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import bcrypt from 'bcryptjs';



export const authOptions = {
  // Configure one or more authentication providers
  providers: [
    CredentialsProvider({
      // The name to display on the sign in form (e.g. 'Sign in with...')
      name: 'Email and Password',
      // forms inputs
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'user@gmail.com' },
        password: {
          label: 'Password',
          type: 'password',
          placeholder: '••••••••',
        },
      },
        async authorize(credentials, req) {
          console.log(credentials);
        // my own login logic
        const { email, password } = credentials;
        // const user = userList.find((u) => u.name == username);
        const user = await dbConnect('users').findOne({ email });
        if (!user) {
          return null;
        }
        const isPasswordOk = await bcrypt.compare(password, user.password);
        if (isPasswordOk) {
          return user;
        }
        return null;
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile, email, credentials }) {
      try {
        const payload = {
          ...user,
          provider: account.provider,
          providerId: account.providerAccountId,
          role: 'user',
          createdAt: new Date().toISOString(),
        };
        if (!user?.email) {
          return false;
        }
        const isExist = await dbConnect('users').findOne({ email: user.email,providerId:account.providerAccountId });
        if (!isExist) {
          const result = await dbConnect('users').insertOne(payload);
        }
        return true;
      } catch (error) {
        return false;
      }
    },
    // async redirect({ url, baseUrl }) {
    //   return baseUrl;
    // },

    async session({ session, token, user }) {
      if (token) {
        session.role = token.role;
      }
      return session;
    },
    async jwt({ token, user, account, profile, isNewUser }) {
      if (user) {
        token.email = user.email;
      }
      if (token.email) {
        const dbUser = await dbConnect('users').findOne({
          email: token.email,
        });

        if (dbUser) {
          token.role = dbUser.role;
        }
      }
      return token;
    },
  },
};
