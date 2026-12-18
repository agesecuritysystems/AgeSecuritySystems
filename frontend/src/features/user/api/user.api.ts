// API functions to fetch and update user profile information from backend.



import { apiClient } from "../../../lib/api-client";


export const getMyProfile = async () => {
  const response = await apiClient.get("/users/me");
  return response.data;
};

export const updateMyProfile = async (data: unknown) => {
  const response = await apiClient.patch("/users/me", data);
  return response.data;
};
