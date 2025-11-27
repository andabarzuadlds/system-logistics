import http from './http';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: number;
    email: string;
    name: string;
  };
}

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await http.post<LoginResponse>('/api/login', credentials);
    return response.data;
  },

  register: async (credentials: RegisterCredentials): Promise<LoginResponse> => {
    const response = await http.post<LoginResponse>('/api/register', credentials);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await http.post('/api/logout');
  },
};
