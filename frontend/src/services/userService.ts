import { api } from './api';

export interface AppUser {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'trafficOfficer' | 'citizen';
  isActive: boolean;
}

interface UsersResponse {
  success: boolean;
  message: string;
  data: {
    users: AppUser[];
    pagination: {
      totalUsers: number;
      currentPage: number;
      totalPages: number;
      limit: number;
    };
  };
}

export const userService = {
  async getTrafficOfficers(): Promise<AppUser[]> {
    const response = await api.get<UsersResponse>('/users', {
      params: {
        role: 'trafficOfficer',
        page: 1,
        limit: 100
      }
    });

    return response.data.data.users.filter(
      (user) => user.isActive
    );
  }
};
