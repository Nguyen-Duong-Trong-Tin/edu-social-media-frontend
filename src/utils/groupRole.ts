import type { IMyGroup } from '@/interfaces/groups'

export const GROUP_ROLE_LABELS = {
  OWNER: 'Chủ nhóm',
  TEACHER: 'Giáo viên',
  MEMBER: 'Thành viên',
}

export const isMemberOf = ({ myStatus }: IMyGroup) => myStatus === 'APPROVED'

// They start the meetings of the group and see who attended
export const isManagerOf = (group: IMyGroup) =>
  isMemberOf(group) && (group.myRole === 'OWNER' || group.myRole === 'TEACHER')
