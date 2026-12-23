import axiosApi, { http } from ".";
import type { IUserProfile } from "@/interfaces/friends";
import type { IUser, IUserBrief, IUserChangePassword, IUserCreate, IUsersFind, IUserUpdate } from "@/interfaces/users";
import type { IResponse } from "@/interfaces";

export const findUsersApi = async (params: IUsersFind) => {
  const response = await axiosApi.get("v1/users", { params });
  return response;
};

export const createUserApi = async (payload: IUserCreate) => {
  const response = await axiosApi.post("v1/users", payload);
  return response;
};

export const updateUserApi = async (id: number, payload: IUserUpdate) => {
  const response = await axiosApi.patch(`v1/users/${id}`, payload);
  return response as unknown as IResponse<IUser>;
};

export const deleteUserApi = async (id: number) => {
  const response = await axiosApi.delete(`v1/users/${id}`);
  return response;
};

export const uploadUserAvatarOrCoverApi = async (userId: number, type: 'AVATAR' | 'COVER_PHOTO', file: File) => {
  const formData = new FormData();
  formData.append("userId", userId.toString());
  formData.append("type", type);
  formData.append("file", file);

  const response = await axiosApi.post("v1/users/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response as unknown as IResponse<IUser>;
};

// The backend needs at least 2 characters: part of a name, or a whole email
export const searchUsersApi = (q: string, limit = 10) =>
  http.get<IUserBrief[]>("v1/users/search", { q, limit });

// Fails with 404 when the user does not exist, or blocked the current user
export const getUserProfileApi = (slug: string) =>
  http.get<IUserProfile>(`v1/users/profile/${encodeURIComponent(slug)}`);

// Logs the current user out everywhere, on this device too
export const changePasswordApi = (payload: IUserChangePassword) =>
  http.post<null>("v1/users/me/change-password", payload);
