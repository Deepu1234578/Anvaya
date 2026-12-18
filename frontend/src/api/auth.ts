
import axios from "axios";

const API_URL = "https://anvaya-9dac.onrender.com";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export interface RegisterRequest {
  full_name: string;
  email: string;
  password: string;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
}

const authApi = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 30000,
});

export async function registerUser(
  data: RegisterRequest
): Promise<unknown> {
  const response = await authApi.post(
    "/api/auth/register",
    data
  );
  return response.data;
}

export async function loginUser(
  data: LoginRequest
): Promise<LoginResponse> {
  const response = await authApi.post<LoginResponse>(
    "/api/auth/login",
    data
  );
  return response.data;
}

export async function getCurrentUser(
  token: string
): Promise<User> {
  const response = await authApi.get<User>(
    "/api/auth/me",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return response.data;
}
