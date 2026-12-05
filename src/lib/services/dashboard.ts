import axios from 'axios';
import { IDashboardResponse } from '../responses/dashboard';

export const httpGETDashboard = () => axios.get<IDashboardResponse>('/dashboard');
