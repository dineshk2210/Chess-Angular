export interface User {
  id: string;
  username: string;
  email?: string;
  avatar?: string;
  rating?: number;
  isOnline?: boolean;
  createdAt?: string;
  token?: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
}

export interface UsersResponse {
  success: boolean;
  users: User[];
}

export interface UserResponse {
  success: boolean;
  user: User;
}
