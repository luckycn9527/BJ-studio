import type * as T from './type'
import http from '@/utils/http'
import type { LabelValueState } from '@/types/global'

const BASE_URL = '/admin/system/users'

interface BackendPage<T> {
  page: number
  limit: number
  totalItems: number
  totalPages: number
  items: T[]
}

interface BackendUser {
  id: string
  account: string
  nickname: string
  avatar?: string
  gender: number
  email?: string
  mobile?: string
  description?: string
  status: 0 | 1
  isSystem: 0 | 1
  createdAt: string
  updatedAt: string
  lastLoginAt?: string
  lastLoginIp?: string
  departments?: Array<{ id: string, name: string, primary: boolean }>
  posts?: Array<{ id: string, name: string, primary: boolean }>
  roles?: Array<{ id: string, name: string }>
}

const toFrontendStatus = (status: number) => status === 1 ? 1 : 2
const toBackendStatus = (status?: number) => status === 2 ? 0 : status

const mapUser = (user: BackendUser): T.UserDetailResp => {
  const primaryDept = user.departments?.find(item => item.primary) ?? user.departments?.[0]
  const primaryPost = user.posts?.find(item => item.primary) ?? user.posts?.[0]
  return {
    id: String(user.id),
    username: user.account,
    nickname: user.nickname,
    avatar: user.avatar ?? '',
    gender: user.gender,
    email: user.email ?? '',
    phone: user.mobile ?? '',
    description: user.description ?? '',
    status: toFrontendStatus(user.status) as 1 | 2,
    isSystem: user.isSystem === 1,
    createUserString: '',
    createTime: user.createdAt,
    updateUserString: '',
    updateTime: user.updatedAt,
    deptId: primaryDept ? String(primaryDept.id) : '',
    deptName: primaryDept?.name ?? '',
    deptIds: user.departments?.map(item => String(item.id)) ?? [],
    primaryDeptId: primaryDept ? String(primaryDept.id) : undefined,
    departments: user.departments?.map(item => ({
      id: String(item.id),
      name: item.name,
      primary: item.primary,
    })) ?? [],
    postIds: user.posts?.map(item => String(item.id)) ?? [],
    primaryPostId: primaryPost ? String(primaryPost.id) : undefined,
    posts: user.posts?.map(item => ({
      id: String(item.id),
      name: item.name,
      primary: item.primary,
    })) ?? [],
    postNames: user.posts?.map(item => item.name) ?? [],
    roleIds: user.roles?.map(item => String(item.id)) ?? [],
    roleNames: user.roles?.map(item => item.name) ?? [],
    lastLoginAt: user.lastLoginAt,
    lastLoginIp: user.lastLoginIp,
    disabled: user.status !== 1,
  }
}

const mapSaveData = (data: any) => ({
  account: data.username,
  nickname: data.nickname,
  password: data.password,
  avatar: data.avatar,
  email: data.email,
  mobile: data.phone,
  gender: data.gender ?? 0,
  status: toBackendStatus(data.status) ?? 1,
  description: data.description,
  roleIds: data.roleIds ?? [],
  deptIds: data.deptIds ?? (data.deptId ? [data.deptId] : []),
  primaryDeptId: data.primaryDeptId ?? data.deptId,
  postIds: data.postIds ?? [],
  primaryPostId: data.primaryPostId,
})

/** 查询用户分页列表。 */
export function listUser(query: T.UserPageQuery) {
  const params = {
    page: query.page,
    limit: query.size,
    keyword: query.description,
    deptId: query.deptId,
    excludeRoleId: query.roleId,
    userIds: query.userIds,
    status: toBackendStatus(query.status),
    createdFrom: query.createTime?.[0],
    createdTo: query.createTime?.[1],
  }
  return http.get<BackendPage<BackendUser>>(BASE_URL, params).then(response => ({
    ...response,
    data: {
      list: response.data.items.map(mapUser),
      total: response.data.totalItems,
    },
  })) as Promise<ApiRes<PageRes<T.UserResp[]>>>
}

/** 查询全部用户，供选择器使用。 */
export function listAllUser(query: Partial<T.UserPageQuery>) {
  return listUser({ page: 1, size: 200, sort: [], ...query } as T.UserPageQuery).then(response => ({
    ...response,
    data: response.data.list,
  })) as Promise<ApiRes<T.UserResp[]>>
}

/** 查询用户详情。 */
export function getUser(id: string) {
  return http.get<BackendUser>(`${BASE_URL}/${id}`).then(response => ({
    ...response,
    data: mapUser(response.data),
  })) as Promise<ApiRes<T.UserDetailResp>>
}

/** 新增用户。 */
export function addUser(data: any) {
  return http.post(BASE_URL, mapSaveData(data))
}

/** 修改用户。 */
export function updateUser(data: any, id: string) {
  const payload = mapSaveData(data)
  delete payload.password
  delete payload.account
  return http.put(`${BASE_URL}/${id}`, payload)
}

/** 删除用户。 */
export function deleteUser(id: string) {
  return http.del(`${BASE_URL}/${id}`)
}

/** 重置用户密码。 */
export function resetUserPwd(data: { newPassword: string }, id: string) {
  return http.put(`${BASE_URL}/password/reset`, { userId: id, newPassword: data.newPassword })
}

/** 分配用户角色。 */
export function updateUserRole(data: { roleIds: string[] }, id: string) {
  return http.put(`${BASE_URL}/roles`, { userId: id, roleIds: data.roleIds })
}

/** 查询用户选择项。 */
export function listUserDict(query?: { status: number }) {
  return listUser({
    page: 1,
    size: 200,
    sort: [],
    status: query?.status,
  } as T.UserPageQuery).then(response => ({
    ...response,
    data: response.data.list.map(item => ({
      label: item.nickname,
      value: item.id,
      disabled: item.disabled,
    })),
  })) as Promise<ApiRes<LabelValueState[]>>
}
