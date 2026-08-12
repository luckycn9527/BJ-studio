import http from '@/utils/http'

const BASE_URL = '/admin/system/posts'

interface BackendPage<T> {
  page: number
  limit: number
  totalItems: number
  totalPages: number
  items: T[]
}

export interface PostResp {
  id: string
  name: string
  sort: number
  status: 1 | 2
  description: string
  createTime: string
  updateTime: string
}

export interface PostQuery extends PageQuery {
  name?: string
  status?: number
}

export interface PostSaveReq {
  name: string
  sort: number
  status: number
  description?: string
}

interface BackendPost {
  id: string
  name: string
  sort: number
  status: 0 | 1
  description?: string
  createdAt: string
  updatedAt: string
}

const mapPost = (post: BackendPost): PostResp => ({
  id: String(post.id),
  name: post.name,
  sort: post.sort,
  status: post.status === 1 ? 1 : 2,
  description: post.description ?? '',
  createTime: post.createdAt,
  updateTime: post.updatedAt,
})

const mapSaveData = (data: PostSaveReq) => ({
  ...data,
  status: data.status === 2 ? 0 : 1,
})

/** 分页查询岗位。 */
export function listPost(query: PostQuery) {
  return http.get<BackendPage<BackendPost>>(BASE_URL, {
    page: query.page,
    limit: query.size,
    name: query.name,
    status: query.status === 2 ? 0 : query.status,
  }).then(response => ({
    ...response,
    data: {
      list: response.data.items.map(mapPost),
      total: response.data.totalItems,
    },
  })) as Promise<ApiRes<PageRes<PostResp[]>>>
}

/** 查询岗位详情。 */
export function getPost(id: string) {
  return http.get<BackendPost>(`${BASE_URL}/${id}`).then(response => ({
    ...response,
    data: mapPost(response.data),
  })) as Promise<ApiRes<PostResp>>
}

/** 查询启用岗位选项，供用户表单使用。 */
export function listPostOptions() {
  return http.get<Array<{ id: string, name: string }>>(`${BASE_URL}/options`).then(response => ({
    ...response,
    data: response.data.map(item => ({
      label: item.name,
      value: String(item.id),
    })),
  }))
}

/** 新增岗位。 */
export function addPost(data: PostSaveReq) {
  return http.post<string>(BASE_URL, mapSaveData(data))
}

/** 修改岗位。 */
export function updatePost(data: PostSaveReq, id: string) {
  return http.put(`${BASE_URL}/${id}`, mapSaveData(data))
}

/** 删除岗位。 */
export function deletePost(id: string) {
  return http.del(`${BASE_URL}/${id}`)
}
