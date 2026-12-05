import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { IDashboardResponse } from '../responses/dashboard';
import { httpGETDashboard } from '../services/dashboard';

export const useDashboard = () => {
  const { data, isLoading, error } = useQuery<AxiosResponse<IDashboardResponse>, AxiosError>({
    queryKey: ['dashboard'],
    queryFn: httpGETDashboard,
  });
  return { dashboard: data?.data, isLoading, error };
};
