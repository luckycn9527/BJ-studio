import type { TreeNodeData } from '@arco-design/web-vue'
import type * as T from './type'
import http from '@/utils/http'

export type * from './type'

const BASE_URL = '/admin/system/menus'
const typeToNumber = { M: 1, C: 2, B: 3 } as const
const numberToType = { 1: 'M', 2: 'C', 3: 'B' } as const

interface BackendMenu {
  id: string
  parentId?: string
  type: keyof typeof typeToNumber
  title: string
  routeName?: string
  component?: string
  path?: string
  redirect?: string
  icon?: string
  permissionCode?: string
  sort: number
  status: 0 | 1
  isCache: 0 | 1
  isHidden: 0 | 1
  isExternal: 0 | 1
  isFullscreen: 0 | 1
  isAffix: 0 | 1
  createdAt: string
  updatedAt: string
  children?: BackendMenu[]
}

const mapMenu = (menu: BackendMenu): T.MenuResp => ({
  id: String(menu.id),
  parentId: menu.parentId && Number(menu.parentId) !== 0 ? String(menu.parentId) : '',
  type: typeToNumber[menu.type],
  title: menu.title,
  path: menu.path ?? '',
  name: menu.routeName ?? '',
  component: menu.component ?? '',
  redirect: menu.redirect ?? '',
  icon: menu.icon ?? '',
  isExternal: menu.isExternal === 1,
  isCache: menu.isCache === 1,
  isHidden: menu.isHidden === 1,
  isFullscreen: menu.isFullscreen === 1,
  isAffix: menu.isAffix === 1,
  permission: menu.permissionCode ?? '',
  sort: menu.sort,
  status: menu.status === 1 ? 1 : 2,
  createUserString: '',
  createTime: menu.createdAt,
  updateUserString: '',
  updateTime: menu.updatedAt,
  children: menu.children?.map(mapMenu) ?? [],
})

const mapSaveData = (data: any) => ({
  parentId: data.parentId || null,
  type: numberToType[data.type as 1 | 2 | 3],
  title: data.title,
  routeName: data.name,
  component: data.component,
  path: data.path,
  redirect: data.redirect,
  icon: data.icon,
  permissionCode: data.permission,
  sort: data.sort ?? 0,
  status: data.status === 2 ? 0 : (data.status ?? 1),
  isCache: data.isCache ? 1 : 0,
  isHidden: data.isHidden ? 1 : 0,
  isExternal: data.isExternal ? 1 : 0,
  isFullscreen: data.isFullscreen ? 1 : 0,
  isAffix: data.isAffix ? 1 : 0,
})

export function listMenu(query: T.MenuQuery = {}) {
  return http.get<BackendMenu[]>(`${BASE_URL}/tree`, {
    title: query.title,
    status: query.status === 2 ? 0 : query.status,
  }).then(response => ({
    ...response,
    data: response.data.map(mapMenu),
  })) as Promise<ApiRes<T.MenuResp[]>>
}

export function getMenu(id: string) {
  return http.get<BackendMenu>(`${BASE_URL}/${id}`).then(response => ({
    ...response,
    data: mapMenu(response.data),
  })) as Promise<ApiRes<T.MenuResp>>
}

export function addMenu(data: any) {
  return http.post<boolean>(BASE_URL, mapSaveData(data))
}

export function updateMenu(data: any, id: string) {
  return http.put(`${BASE_URL}/${id}`, mapSaveData(data))
}

export function deleteMenu(id: string) {
  return http.del(`${BASE_URL}/${id}`)
}

export function listMenuDictTree(query?: T.MenuQuery) {
  const toTreeNode = (menu: T.MenuResp): TreeNodeData => ({
    key: menu.id,
    title: menu.title,
    children: menu.children?.map(toTreeNode),
  })
  return listMenu(query ?? {}).then(response => ({
    ...response,
    data: response.data.map(toTreeNode),
  })) as Promise<ApiRes<TreeNodeData[]>>
}
