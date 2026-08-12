import type * as T from './type'
import http from '@/utils/http'

export type * from './type'

const BASE_URL = '/auth'

/** 账号密码登录。 */
export function accountLogin(req: T.AccountLoginReq) {
  return http.post<T.LoginResp>(`${BASE_URL}/login`, req)
}

/** 退出登录。 */
export function logout() {
  return http.post(`${BASE_URL}/logout`)
}

/** 获取当前用户信息。 */
export function getUserInfo() {
  return http.get<T.UserInfo>(`${BASE_URL}/user/info`)
}

/** 获取当前用户动态路由。 */
export function getUserRoute() {
  return http.get<T.RouteItem[]>(`${BASE_URL}/user/route`)
}

/** 获取当前用户可访问品牌。 */
export function getUserBrands() {
  return http.get<T.BrandOption[]>(`${BASE_URL}/user/brands`)
}

/**
 * 原框架个人中心的兼容入口。
 * 当前项目不在登录页暴露第三方登录，也不会将该路由加入动态菜单。
 */
export function socialAuth(source: string) {
  return http.get<T.SocialAuthAuthorizeResp>(`${BASE_URL}/${source}`)
}
