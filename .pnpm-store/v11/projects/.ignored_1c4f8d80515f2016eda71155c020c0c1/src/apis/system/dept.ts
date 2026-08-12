import type { TreeNodeData } from '@arco-design/web-vue'
import type * as T from './type'
import http from '@/utils/http'

export type * from './type'

const BASE_URL = '/admin/system/departments'

interface BackendDept {
  id: string
  parentId?: string
  name: string
  leaderUserId?: string
  leaderName?: string
  mobile?: string
  sort: number
  status: 0 | 1
  description?: string
  createdAt: string
  updatedAt: string
  children?: BackendDept[]
}

const mapDept = (dept: BackendDept): T.DeptResp => ({
  id: String(dept.id),
  parentId: dept.parentId && Number(dept.parentId) !== 0 ? String(dept.parentId) : '',
  name: dept.name,
  leaderUserId: dept.leaderUserId ? String(dept.leaderUserId) : undefined,
  leaderName: dept.leaderName,
  mobile: dept.mobile,
  sort: dept.sort,
  status: dept.status === 1 ? 1 : 2,
  isSystem: false,
  description: dept.description ?? '',
  createUserString: '',
  createTime: dept.createdAt,
  updateUserString: '',
  updateTime: dept.updatedAt,
  children: dept.children?.map(mapDept) ?? [],
})

const mapSaveData = (data: any) => ({
  parentId: data.parentId || null,
  name: data.name,
  leaderUserId: data.leaderUserId,
  mobile: data.mobile,
  sort: data.sort ?? 0,
  status: data.status === 2 ? 0 : (data.status ?? 1),
  description: data.description,
})

export function listDept(query: T.DeptQuery) {
  return http.get<BackendDept[]>(`${BASE_URL}/tree`, {
    keyword: query.description,
    status: query.status === 2 ? 0 : query.status,
  }).then(response => ({
    ...response,
    data: response.data.map(mapDept),
  })) as Promise<ApiRes<T.DeptResp[]>>
}

export function getDept(id: string) {
  return http.get<BackendDept>(`${BASE_URL}/${id}`).then(response => ({
    ...response,
    data: mapDept(response.data),
  })) as Promise<ApiRes<T.DeptResp>>
}

export function addDept(data: any) {
  return http.post<boolean>(BASE_URL, mapSaveData(data))
}

export function updateDept(data: any, id: string) {
  return http.put(`${BASE_URL}/${id}`, mapSaveData(data))
}

export function deleteDept(id: string) {
  return http.del(`${BASE_URL}/${id}`)
}

export function listDeptDictTree(query: { description: string | unknown }) {
  const toTreeNode = (dept: T.DeptResp): TreeNodeData => ({
    key: dept.id,
    title: dept.name,
    disabled: dept.status !== 1,
    children: dept.children?.map(toTreeNode),
  })
  return listDept({ description: String(query.description ?? '') }).then(response => ({
    ...response,
    data: response.data.map(toTreeNode),
  })) as Promise<ApiRes<TreeNodeData[]>>
}
