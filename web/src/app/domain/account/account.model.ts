export interface Account {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

export interface Credentials {
  email: string;
  password: string;
}
