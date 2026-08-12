<template>
  <a-form
    ref="formRef"
    :model="form"
    :rules="rules"
    :label-col-style="{ display: 'none' }"
    :wrapper-col-style="{ flex: 1 }"
    size="large"
    @submit="handleLogin"
  >
    <a-form-item field="account" hide-label>
      <a-input v-model="form.account" placeholder="请输入账号" allow-clear>
        <template #prefix><icon-user /></template>
      </a-input>
    </a-form-item>
    <a-form-item field="password" hide-label>
      <a-input-password v-model="form.password" placeholder="请输入密码">
        <template #prefix><icon-lock /></template>
      </a-input-password>
    </a-form-item>
    <a-form-item v-if="captchaEnabled" field="captcha" hide-label>
      <a-input
        v-model="form.captcha"
        placeholder="请输入验证码"
        :max-length="4"
        allow-clear
        class="captcha-input"
        @press-enter="handleLogin"
      />
      <button class="captcha-container" type="button" title="点击刷新验证码" @click="getCaptcha">
        <img :src="captchaImage" alt="图片验证码" class="captcha" />
        <span v-if="form.expired" class="overlay">已过期，点击刷新</span>
      </button>
    </a-form-item>
    <a-form-item>
      <a-checkbox v-model="loginConfig.rememberMe">记住登录状态</a-checkbox>
    </a-form-item>
    <a-form-item>
      <a-button type="primary" :loading="loading" html-type="submit" size="large" long>
        登录
      </a-button>
    </a-form-item>
  </a-form>
</template>

<script setup lang="ts">
import type { FormInstance } from '@arco-design/web-vue'
import { Message } from '@arco-design/web-vue'
import { useStorage } from '@vueuse/core'
import { getImageCaptcha } from '@/apis/common'
import { useTabsStore, useUserStore } from '@/stores'

const loginConfig = useStorage('login-config', {
  rememberMe: true,
  account: '',
})
const captchaEnabled = ref(true)
const captchaImage = ref('')
const formRef = ref<FormInstance>()
const form = reactive({
  account: loginConfig.value.account,
  password: '',
  captcha: '',
  uuid: '',
  expired: false,
})
const rules: FormInstance['rules'] = {
  account: [{ required: true, message: '请输入账号' }],
  password: [{ required: true, message: '请输入密码' }],
  captcha: [{
    validator: (value, callback) => {
      if (captchaEnabled.value && !value) callback('请输入验证码')
      else callback()
    },
  }],
}

let timer: ReturnType<typeof setTimeout> | undefined
const startTimer = (expireTime?: number, currentTime = Date.now()) => {
  if (timer) clearTimeout(timer)
  if (!expireTime) return
  const remainingTime = expireTime - currentTime
  if (remainingTime <= 0) {
    form.expired = true
    return
  }
  timer = setTimeout(() => {
    form.expired = true
  }, remainingTime)
}

const getCaptcha = async () => {
  const response = await getImageCaptcha()
  const { uuid, img, expireTime, isEnabled } = response.data
  captchaEnabled.value = isEnabled
  captchaImage.value = img ?? ''
  form.uuid = uuid ?? ''
  form.captcha = ''
  form.expired = false
  startTimer(expireTime, Number(response.timestamp))
}

const userStore = useUserStore()
const tabsStore = useTabsStore()
const router = useRouter()
const loading = ref(false)

const handleLogin = async () => {
  try {
    if (await formRef.value?.validate()) return
    if (form.expired) {
      Message.warning('验证码已过期，请刷新后重试')
      return
    }
    loading.value = true
    await userStore.accountLogin({
      account: form.account.trim(),
      password: form.password,
      captcha: form.captcha,
      uuid: form.uuid,
      rememberMe: loginConfig.value.rememberMe,
    })
    loginConfig.value.account = loginConfig.value.rememberMe ? form.account.trim() : ''
    tabsStore.reset()

    const redirect = router.currentRoute.value.query.redirect
    await router.push(redirect ? decodeURIComponent(String(redirect)) : '/')
    Message.success('登录成功')
  } catch {
    await getCaptcha()
  } finally {
    loading.value = false
  }
}

onMounted(getCaptcha)
onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>

<style scoped lang="scss">
.arco-input-wrapper {
  height: 44px;
  border-radius: var(--beiji-radius-control);
}

.captcha-input {
  min-width: 0;
  flex: 1 1 auto;
}

.captcha-container {
  position: relative;
  display: flex;
  width: 108px;
  height: 44px;
  flex: 0 0 108px;
  padding: 0;
  margin-left: 8px;
  overflow: hidden;
  cursor: pointer;
  background: var(--beiji-surface-raised);
  border: 1px solid var(--beiji-line);
  border-radius: var(--beiji-radius-control);
}

.captcha {
  display: block;
  width: 108px;
  height: 42px;
  object-fit: contain;
}

.overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 12px;
  background: rgb(0 0 0 / 68%);
}
</style>
