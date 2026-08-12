/** 当前登录用户。 */
export interface UserInfo {
  id: string
  username: string
  nickname: string
  gender: 0 | 1 | 2
  email?: string
  phone?: string
  avatar?: string
  pwdExpired: boolean
  registrationDate: string
  lastLoginAt?: string
  deptName?: string
  departments: Array<{ id: string, name: string, primary: boolean }>
  posts: Array<{ id: string, name: string, primary: boolean }>
  roles: string[]
  roleNames: string[]
  permissions: string[]
}

/** 后端动态路由。 */
export interface RouteItem {
  id: string
  title: string
  parentId: string
  type: 1 | 2 | 3
  path: string
  name: string
  component: string
  redirect?: string
  icon?: string
  isExternal: boolean
  isHidden: boolean
  isCache: boolean
  permission?: string
  sort: number
  status: 0 | 1
  children: RouteItem[]
  activeMenu?: string
  alwaysShow: boolean
  breadcrumb: boolean
  showInTabs: boolean
  affix: boolean
}

/** 账号密码登录请求。 */
export interface AccountLoginReq {
  account: string
  password: string
  captcha?: string
  uuid?: string
  rememberMe: boolean
}

/** 登录令牌响应。 */
export interface LoginResp {
  accessToken: string
  expiresIn: number
}

/** 当前用户可访问品牌。 */
export interface BrandOption {
  id: string
  code: string
  name: string
  logo?: string
  themeColor: string
  isDefault: boolean
}

/** 兼容原框架个人中心类型；当前项目不启用第三方登录。 */
export interface SocialAuthAuthorizeResp {
  authorizeUrl: string
}
