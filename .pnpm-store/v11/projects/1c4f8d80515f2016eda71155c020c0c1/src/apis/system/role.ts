import type * as T from './type'
import http from '@/utils/http'
import type { LabelValueState } from '@/types/global'

export type * from './type'

const BASE_URL = '/admin/system/roles'
const MENU_URL = '/admin/system/menus'

interface BackendPage<T> {
  page: number
  limit: number
  totalItems: number
  items: T[]
}

interface BackendRole {
  id: string
  name: string
  code: string
  sort: number
  description?: string
  dataScope: number
  status: 0 | 1
  isSystem: 0 | 1
  createdAt: string
  updatedAt: string
  menuIds?: number[]
  deptIds?: number[]
}

interface BackendMenu {
  id: string
  title: string
  parentId: string
  permissionCode?: string
  children?: BackendMenu[]
}

interface BackendRoleUser {
  id: string
  userId: string
  account: string
  nickname: string
  gender: number
  status: 0 | 1
  isSystem: 0 | 1
  description?: string
  primaryDeptId?: string
  primaryDeptName?: string
  roles?: Array<{ id: string, name: string }>
}

const mapRole = (role: BackendRole): T.RoleDetailResp => ({
  id: String(role.id),
  name: role.name,
  code: role.code,
  sort: role.sort,
  description: role.description ?? '',
  dataScope: role.dataScope,
  status: role.status === 1 ? 1 : 2,
  isSystem: role.isSystem === 1,
  createUserString: '',
  createTime: role.createdAt,
  updateUserString: '',
  updateTime: role.updatedAt,
  disabled: role.status !== 1,
  menuIds: role.menuIds?.map(String) ?? [],
  deptIds: role.deptIds?.map(String) ?? [],
  menuCheckStrictly: true,
  deptCheckStrictly: true,
})

const mapSaveData = (data: any) => ({
  code: data.code,
  name: data.name,
  dataScope: data.dataScope ?? 4,
  sort: data.sort ?? 0,
  status: data.status === 2 ? 0 : (data.status ?? 1),
  description: data.description,
  menuIds: data.menuIds ?? [],
  deptIds: data.deptIds ?? [],
})

const mapMenu = (menu: BackendMenu): T.RolePermissionResp => ({
  id: String(menu.id),
  title: menu.title,
  parentId: String(menu.parentId ?? 0),
  permission: menu.permissionCode,
  children: menu.children?.map(mapMenu),
})

const mapRoleUser = (user: BackendRoleUser): T.RoleUserResp => ({
  id: String(user.id),
  userId: String(user.userId),
  username: user.account,
  nickname: user.nickname,
  gender: user.gender,
  description: user.description ?? '',
  status: user.status === 1 ? 1 : 2,
  isSystem: user.isSystem === 1,
  deptId: user.primaryDeptId ? String(user.primaryDeptId) : '',
  deptName: user.primaryDeptName ?? '',
  roleIds: user.roles?.map(item => String(item.id)) ?? [],
  roleNames: user.roles?.map(item => item.name) ?? [],
  disabled: user.isSystem === 1,
})

/** 查询角色列表。 */
export function listRole(query: T.RoleQuery) {
  return http.get<BackendPage<BackendRole>>(BASE_URL, {
    page: 1,
    limit: 200,
    name: query.description,
  }).then(response => ({
    ...response,
    data: response.data.items.map(mapRole),
  })) as Promise<ApiRes<T.RoleResp[]>>
}

export function getRole(id: string) {
  return http.get<BackendRole>(`${BASE_URL}/${id}`).then(response => ({
    ...response,
    data: mapRole(response.data),
  })) as Promise<ApiRes<T.RoleDetailResp>>
}

export function addRole(data: any) {
  return http.post(BASE_URL, mapSaveData(data))
}

export function updateRole(data: any, id: string) {
  return http.put(`${BASE_URL}/${id}`, mapSaveData(data))
}

export function deleteRole(id: string) {
  return http.del(`${BASE_URL}/${id}`)
}

/** 查询用于角色授权的完整菜单树。 */
export function listRolePermissionTree() {
  return http.get<BackendMenu[]>(`${MENU_URL}/tree`).then(response => ({
    ...response,
    data: response.data.map(mapMenu),
  })) as Promise<ApiRes<T.RolePermissionResp[]>>
}

/** 修改角色菜单权限，并保留该角色现有的数据权限范围。 */
export async function updateRolePermission(id: string, data: { menuIds: Array<string | number> }) {
  const role = await getRole(id)
  return http.put(`${BASE_URL}/${id}/permissions`, {
    dataScope: role.data.dataScope,
    deptIds: role.data.deptIds,
    menuIds: data.menuIds,
  })
}

/** 以下角色用户接口将在后端提供专用关系查询后启用。 */
export function listRoleUser(id: string, query: T.RoleUserPageQuery) {
  return http.get<BackendPage<BackendRoleUser>>(`${BASE_URL}/${id}/users`, {
    page: query.page,
    limit: query.size,
    keyword: query.description,
  }).then(response => ({
    ...response,
    data: {
      list: response.data.items.map(mapRoleUser),
      total: response.data.totalItems,
    },
  })) as Promise<ApiRes<PageRes<T.RoleUserResp[]>>>
}

export function assignToUsers(id: string, userIds: Array<string>) {
  return http.post(`${BASE_URL}/${id}/users`, userIds)
}

export function unassignFromUsers(userRoleIds: Array<string | number>) {
  return http.del(`${BASE_URL}/users`, userRoleIds)
}

export function listRoleUserId(id: string) {
  return http.get<string[]>(`${BASE_URL}/${id}/users/ids`)
}

export function listRoleDict(query?: { name: string, status: number }) {
  return http.get<Array<{ id: string, name: string }>>(`${BASE_URL}/options`, query).then(response => ({
    ...response,
    data: response.data.map(item => ({ label: item.name, value: String(item.id) })),
  })) as Promise<ApiRes<LabelValueState[]>>
}
