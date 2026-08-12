import { defineStore } from 'pinia'
import { computed, reactive, ref } from 'vue'
import { resetRouter } from '@/router'
import {
  type AccountLoginReq,
  type UserInfo,
  accountLogin as accountLoginApi,
  getUserInfo as getUserInfoApi,
  logout as logoutApi,
} from '@/apis'
import { clearToken, getToken, setToken } from '@/utils/auth'
import { resetHasRouteFlag } from '@/router/guard'
import { useBrandStore } from './brand'

const storeSetup = () => {
  const userInfo = reactive<UserInfo>({
    id: '',
    username: '',
    nickname: '',
    gender: 0,
    pwdExpired: false,
    registrationDate: '',
    departments: [],
    posts: [],
    roles: [],
    roleNames: [],
    permissions: [],
  })
  const nickname = computed(() => userInfo.nickname)
  const username = computed(() => userInfo.username)
  const avatar = computed(() => userInfo.avatar)
  const token = ref(getToken() || '')
  const pwdExpiredShow = ref(true)
  const roles = ref<string[]>([])
  const permissions = ref<string[]>([])

  const resetToken = () => {
    token.value = ''
    clearToken()
    resetHasRouteFlag()
  }

  const accountLogin = async (req: AccountLoginReq) => {
    const res = await accountLoginApi(req)
    setToken(res.data.accessToken)
    token.value = res.data.accessToken
  }

  const logoutCallBack = async () => {
    useBrandStore().reset()
    roles.value = []
    permissions.value = []
    pwdExpiredShow.value = true
    resetToken()
    resetRouter()
  }

  const logout = async () => {
    try {
      await logoutApi()
      await logoutCallBack()
      return true
    } catch {
      return false
    }
  }

  const getInfo = async () => {
    const { data } = await getUserInfoApi()
    Object.assign(userInfo, data)
    roles.value = data.roles ?? []
    permissions.value = data.permissions ?? []
  }

  return {
    userInfo,
    nickname,
    username,
    avatar,
    token,
    roles,
    permissions,
    pwdExpiredShow,
    accountLogin,
    logout,
    logoutCallBack,
    getInfo,
    resetToken,
  }
}

export const useUserStore = defineStore('user', storeSetup, {
  persist: { paths: ['token', 'roles', 'permissions', 'pwdExpiredShow'], storage: localStorage },
})
