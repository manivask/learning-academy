import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: 'STUDENT' | 'ADMIN';
      emailVerified: boolean;
    };
  }

  interface User {
    id: string;
    role: 'STUDENT' | 'ADMIN';
    emailVerified: boolean;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    role?: 'STUDENT' | 'ADMIN';
    emailVerified?: boolean;
  }
}
