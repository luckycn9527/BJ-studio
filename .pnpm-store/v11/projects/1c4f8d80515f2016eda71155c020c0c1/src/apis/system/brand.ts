import http from '@/utils/http'

const BASE_URL = '/admin/system/brands'

interface BackendPage<T> {
  page: number
  limit: number
  totalItems: number
  totalPages: number
  items: T[]
}

interface BackendBrand {
  id: string
  code: string
  name: string
  logo?: string
  themeColor: string
  sort: number
  status: 0 | 1
  description?: string
  userIds: string[]
  userCount: number
  createdAt: string
  updatedAt: string
}

export interface BrandResp {
  id: string
  code: string
  name: string
  logo: string
  themeColor: string
  sort: number
  status: 1 | 2
  description: string
  userIds: string[]
  userCount: number
  createTime: string
  updateTime: string
}

export interface BrandQuery extends PageQuery {
  keyword?: string
  status?: number
}

export interface BrandSaveReq {
  code: string
  name: string
  logo?: string
  themeColor: string
  sort: number
  status: number
  description?: string
  userIds: string[]
}

const mapBrand = (brand: BackendBrand): BrandResp => ({
  id: String(brand.id),
  code: brand.code,
  name: brand.name,
  logo: brand.logo ?? '',
  themeColor: brand.themeColor,
  sort: brand.sort,
  status: brand.status === 1 ? 1 : 2,
  description: brand.description ?? '',
  userIds: (brand.userIds ?? []).map(String),
  userCount: brand.userCount ?? 0,
  createTime: brand.createdAt,
  updateTime: brand.updatedAt,
})

const mapSaveData = (data: BrandSaveReq) => ({
  ...data,
  code: data.code.trim().toUpperCase(),
  logo: data.logo?.trim() || undefined,
  status: data.status === 2 ? 0 : 1,
})

/** 分页查询品牌。 */
export function listBrand(query: BrandQuery) {
  return http.get<BackendPage<BackendBrand>>(BASE_URL, {
    page: query.page,
    limit: query.size,
    keyword: query.keyword,
    status: query.status === 2 ? 0 : query.status,
  }).then(response => ({
    ...response,
    data: {
      list: response.data.items.map(mapBrand),
      total: response.data.totalItems,
    },
  })) as Promise<ApiRes<PageRes<BrandResp[]>>>
}

/** 查询品牌详情。 */
export function getBrand(id: string) {
  return http.get<BackendBrand>(`${BASE_URL}/${id}`).then(response => ({
    ...response,
    data: mapBrand(response.data),
  })) as Promise<ApiRes<BrandResp>>
}

/** 查询可分配的品牌成员。 */
export function listBrandUserOptions(keyword?: string) {
  return http.get<Array<{ id: string, name: string }>>(`${BASE_URL}/user-options`, { keyword }).then(response => ({
    ...response,
    data: response.data.map(item => ({ label: item.name, value: String(item.id) })),
  }))
}

/** 新增品牌。 */
export function addBrand(data: BrandSaveReq) {
  return http.post<string>(BASE_URL, mapSaveData(data))
}

/** 修改品牌。 */
export function updateBrand(data: BrandSaveReq, id: string) {
  return http.put(`${BASE_URL}/${id}`, mapSaveData(data))
}

/** 修改品牌状态。 */
export function updateBrandStatus(id: string, status: number) {
  return http.put(`${BASE_URL}/${id}/status`, { status: status === 2 ? 0 : 1 })
}

/** 分配品牌成员。 */
export function assignBrandUsers(id: string, userIds: string[]) {
  return http.put(`${BASE_URL}/${id}/users`, { userIds })
}

/** 删除品牌。 */
export function deleteBrand(id: string) {
  return http.del(`${BASE_URL}/${id}`)
}
