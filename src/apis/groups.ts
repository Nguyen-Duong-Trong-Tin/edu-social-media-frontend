import axiosApi, { http } from ".";
import type { IGroupCreate, IGroupsFind, IGroupUpdate, IMyGroup } from "@/interfaces/groups";

export const findGroupsApi = async (params: IGroupsFind) => {
  const response = await axiosApi.get("v1/groups", { params });
  return response;
};

export const createGroupApi = async (payload: IGroupCreate) => {
  const response = await axiosApi.post("v1/groups", payload);
  return response;
};

export const updateGroupApi = async (id: number, payload: IGroupUpdate) => {
  const response = await axiosApi.patch(`v1/groups/${id}`, payload);
  return response;
};

export const deleteGroupApi = async (id: number) => {
  const response = await axiosApi.delete(`v1/groups/${id}`);
  return response;
};

// Groups the current user is an approved member of
export const getMyGroupsApi = () => http.get<IMyGroup[]>("v1/groups/my");

export const getGroupBySlugApi = (slug: string) =>
  http.get<IMyGroup>(`v1/groups/slug/${encodeURIComponent(slug)}`);
