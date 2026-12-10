

export enum UserRole {
  RENTER = 'RENTER',
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
}

export class User {
  id!: number;
  name!: string;
  email!: string;
  password!: string;
  role!: UserRole;
  refreshToken?: string
}