import type * as T from './type'
import http from '@/utils/http'

export type * from './type'

const BASE_URL = '/admin/system/operation-logs'

interface BackendPage<T> {
  page: number
  limit: number
  totalItems: number
  totalPages: number
  items: T[]
}

interface BackendOperationLog {
  id: string
  traceId?: string
  operatorAccount?: string
  operatorName?: string
  module?: string
  title?: string
  operateType?: string
  requestMethod?: string
  requestUrl?: string
  className?: string
  methodName?: string
  status: 0 | 1
  ipAddress?: string
  location?: string
  browser?: string
  os?: string
  requestParams?: string
  responseSummary?: string
  error?: string
  elapsedMs?: number
  operatorTime: string
}

const mapLog = (log: BackendOperationLog): T.LogDetailResp => ({
  id: String(log.id),
  description: log.title ?? log.operateType ?? '',
  module: log.module ?? '',
  operationType: log.operateType ?? '',
  requestMethod: log.requestMethod ?? '',
  timeTaken: log.elapsedMs ?? 0,
  ip: log.ipAddress ?? '',
  address: log.location ?? '',
  browser: log.browser ?? '',
  os: log.os ?? '',
  status: log.status === 1 ? 1 : 2,
  errorMsg: log.error ?? '',
  createUserString: log.operatorName || log.operatorAccount || '',
  createTime: log.operatorTime,
  traceId: log.traceId ?? '',
  requestUrl: log.requestUrl ?? '',
  className: log.className ?? '',
  methodName: log.methodName ?? '',
  requestBody: log.requestParams ?? '',
  responseBody: log.responseSummary ?? '',
})

const toIsoDateTime = (value?: string) => value ? value.replace(' ', 'T') : undefined

/** @desc 查询日志列表 */
export function listLog(query: T.LogPageQuery) {
  return http.get<BackendPage<BackendOperationLog>>(BASE_URL, {
    page: query.page,
    limit: query.size,
    category: query.category,
    operatorKeyword: query.createUserString,
    keyword: query.description,
    module: query.module,
    ipKeyword: query.ip,
    status: query.status === 2 ? 0 : query.status,
    startTime: toIsoDateTime(query.createTime?.[0]),
    endTime: toIsoDateTime(query.createTime?.[1]),
  }).then(response => ({
    ...response,
    data: {
      list: response.data.items.map(mapLog),
      total: response.data.totalItems,
    },
  })) as Promise<ApiRes<PageRes<T.LogResp[]>>>
}

/** @desc 查询日志详情 */
export function getLog(id: string) {
  return http.get<BackendOperationLog>(`${BASE_URL}/${id}`).then(response => ({
    ...response,
    data: mapLog(response.data),
  })) as Promise<ApiRes<T.LogDetailResp>>
}

/** @desc 删除单条操作日志 */
export function deleteLog(id: string) {
  return http.del(`${BASE_URL}/${id}`)
}

/** @desc 清空操作日志 */
export function clearLog() {
  return http.del(BASE_URL)
}

