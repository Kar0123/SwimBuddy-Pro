import axios from 'axios';
import type { SwimData } from '../types';

const API_BASE_URL = 'http://localhost:8000';

export const fetchSwimmerData = async (swimmerId: string): Promise<SwimData[]> => {
  try {
    const response = await axios.get<SwimData[]>(`${API_BASE_URL}/swimmer/${swimmerId}`);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.detail || 'Failed to fetch swimmer data');
    }
    throw error;
  }
};

export const fetchSwimmerHistory = async (swimmerId: string): Promise<any> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/swimmer/${swimmerId}/history`);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.detail || 'Failed to fetch swimmer history');
    }
    throw error;
  }
};
