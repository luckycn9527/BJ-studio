<template>
  <main class="login">
    <header class="brand">
      <img :src="logo || '/logo.svg'" alt="Beiji Studio" />
      <span>{{ title }}</span>
    </header>

    <section class="login-card">
      <div class="visual">
        <div class="visual-content">
          <span class="eyebrow">AI COMMERCE STUDIO</span>
          <h1>让商品视觉生产<br />更简单、更一致</h1>
          <p>白底图、智能试穿、场景图和营销素材，在一个工作台协同完成。</p>
          <div class="visual-meta">
            <span>AI 试穿</span>
            <span>商品白底图</span>
            <span>营销素材</span>
          </div>
        </div>
      </div>

      <div class="form-panel">
        <div class="form-content">
          <span class="form-kicker">BEIJI WORKSPACE</span>
          <h2>欢迎登录</h2>
          <p>使用公司内部账号进入 Beiji Studio</p>
          <AccountLogin />
        </div>
      </div>
    </section>

    <footer>{{ appStore.getCopyright() }}</footer>
    <GiThemeBtn class="theme-button" />
  </main>
</template>

<script setup lang="ts">
import AccountLogin from './components/account/index.vue'
import { useAppStore } from '@/stores'

defineOptions({ name: 'Login' })

const appStore = useAppStore()
const title = computed(() => appStore.getTitle())
const logo = computed(() => appStore.getLogo())
</script>

<style scoped lang="scss">
.login {
  position: relative;
  display: flex;
  min-height: 100%;
  align-items: center;
  justify-content: center;
  padding: 78px 28px 64px;
  box-sizing: border-box;
  background:
    radial-gradient(circle at 18% 12%, rgb(var(--primary-6) / 7%), transparent 30%),
    radial-gradient(circle at 86% 88%, rgb(var(--primary-6) / 5%), transparent 28%),
    var(--beiji-bg-deep);
}

.login::before {
  position: fixed;
  inset: 0;
  pointer-events: none;
  content: '';
  opacity: 0.24;
  background-image:
    linear-gradient(rgb(255 255 255 / 2%) 1px, transparent 1px),
    linear-gradient(90deg, rgb(255 255 255 / 2%) 1px, transparent 1px);
  background-size: 44px 44px;
  mask-image: linear-gradient(to bottom, black, transparent 78%);
}

.brand {
  position: fixed;
  top: 24px;
  left: 32px;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 11px;
  color: var(--beiji-text);
  font-size: 18px;
  font-weight: 750;
  letter-spacing: 0.2px;

  img {
    width: 36px;
    height: 36px;
    padding: 3px;
    border: 1px solid var(--beiji-line);
    border-radius: 10px;
    background: var(--beiji-surface);
  }
}

.login-card {
  position: relative;
  z-index: 1;
  display: grid;
  width: min(1080px, 100%);
  min-height: 570px;
  grid-template-columns: 1.12fr 0.88fr;
  overflow: hidden;
  background: var(--beiji-surface);
  border: 1px solid var(--beiji-line);
  border-radius: 20px;
  box-shadow: 0 30px 100px rgb(0 0 0 / 38%);
}

.visual {
  position: relative;
  display: flex;
  align-items: flex-end;
  padding: 54px;
  color: #fff;
  background-image:
    linear-gradient(90deg, rgb(7 10 8 / 86%) 0%, rgb(7 10 8 / 54%) 48%, rgb(7 10 8 / 8%) 88%),
    linear-gradient(0deg, rgb(7 10 8 / 76%) 0%, transparent 54%),
    url('@/assets/images/login-hero.webp');
  background-position: center;
  background-size: cover;

  &::after {
    position: absolute;
    inset: 0;
    content: '';
    pointer-events: none;
    box-shadow: inset -1px 0 0 rgb(255 255 255 / 6%);
  }

  h1 {
    margin: 14px 0 16px;
    font-size: clamp(34px, 4vw, 50px);
    font-weight: 760;
    line-height: 1.18;
    letter-spacing: -1.5px;
  }

  p {
    max-width: 390px;
    margin: 0;
    color: rgb(255 255 255 / 72%);
    font-size: 15px;
    line-height: 1.8;
  }
}

.visual-content {
  position: relative;
  z-index: 1;
}

.eyebrow,
.form-kicker {
  color: var(--beiji-accent);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 2px;
}

.visual-meta {
  display: flex;
  gap: 8px;
  margin-top: 24px;
  flex-wrap: wrap;

  span {
    padding: 6px 10px;
    color: rgb(255 255 255 / 78%);
    font-size: 12px;
    border: 1px solid rgb(255 255 255 / 14%);
    border-radius: 999px;
    background: rgb(8 12 9 / 42%);
    backdrop-filter: blur(8px);
  }
}

.form-panel {
  display: flex;
  align-items: center;
  padding: 58px;
  background:
    linear-gradient(155deg, rgb(var(--primary-6) / 3%), transparent 46%),
    var(--beiji-surface);
}

.form-content {
  width: 100%;

  h2 {
    margin: 10px 0 8px;
    color: var(--beiji-text);
    font-size: 30px;
    font-weight: 750;
  }

  > p {
    margin: 0 0 34px;
    color: var(--beiji-muted);
  }
}

footer {
  position: fixed;
  bottom: 18px;
  z-index: 1;
  color: var(--beiji-muted-2);
  font-size: 12px;
}

.theme-button {
  position: fixed;
  top: 24px;
  right: 32px;
  z-index: 2;
}

@media (max-width: 760px) {
  .login {
    padding: 84px 18px 56px;
  }

  .brand {
    left: 20px;
  }

  .theme-button {
    right: 20px;
  }

  .login-card {
    display: block;
    min-height: 0;
    border-radius: 16px;
  }

  .visual {
    min-height: 210px;
    padding: 28px;
    background-position: 68% 24%;

    h1 {
      font-size: 28px;
      letter-spacing: -0.5px;
    }

    p,
    .visual-meta {
      display: none;
    }
  }

  .form-panel {
    padding: 36px 28px;
  }
}
</style>
