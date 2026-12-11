

export enum UserRole {
  RENTER = 'RENTER',
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
}

export class User {
  id!: number;
  name!: string;  //post man 1
  email!: string; // postman 2
  password!: string; //postman 3
  role!: UserRole; // post man4
  refreshToken?: string

}