<template>
  <div class="gi_page workplace">
    <section class="welcome">
      <div>
        <span class="eyebrow">BEIJI STUDIO</span>
        <h1>{{ greeting }}，{{ userStore.nickname || userStore.username }}</h1>
        <p>从商品素材到最终视觉内容，所有 AI 电商生产任务都在一个工作台完成。</p>
      </div>
      <a-button type="primary" size="large" @click="router.push('/studio/white-image')">
        <template #icon><icon-plus /></template>
        开始创作
      </a-button>
    </section>

    <section class="quick-grid">
      <button
        v-for="item in quickActions"
        :key="item.path"
        class="quick-card"
        type="button"
        @click="router.push(item.path)"
      >
        <span class="quick-icon"><component :is="item.icon" /></span>
        <span>
          <strong>{{ item.title }}</strong>
          <small>{{ item.description }}</small>
        </span>
        <icon-right />
      </button>
    </section>

    <section class="overview">
      <div class="section-title">
        <div>
          <h2>今日概览</h2>
          <p>生成任务与资产数据将在业务模块接入后实时展示。</p>
        </div>
        <a-link @click="router.push('/studio/tasks')">查看全部任务</a-link>
      </div>
      <div class="metrics">
        <div v-for="metric in metrics" :key="metric.label" class="metric">
          <small>{{ metric.label }}</small>
          <strong>{{ metric.value }}</strong>
          <span>{{ metric.hint }}</span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { IconImage, IconPalette, IconRobot, IconSkin } from '@arco-design/web-vue/es/icon'
import { useUserStore } from '@/stores'

defineOptions({ name: 'Workplace' })

const router = useRouter()
const userStore = useUserStore()
const hour = new Date().getHours()
const greeting = computed(() => hour < 6 ? '夜深了' : hour < 12 ? '早上好' : hour < 18 ? '下午好' : '晚上好')

const quickActions = [
  { title: '商品白底图', description: '清理背景并输出标准商品图', path: '/studio/white-image', icon: IconImage },
  { title: 'AI 智能试穿', description: '组合商品与模特生成试穿效果', path: '/studio/try-on', icon: IconSkin },
  { title: '商品场景图', description: '生成品牌一致的商品展示场景', path: '/studio/scene-image', icon: IconPalette },
  { title: '营销素材', description: '快速产出多渠道营销内容', path: '/studio/marketing', icon: IconRobot },
]

const metrics = [
  { label: '进行中的任务', value: '0', hint: '等待业务任务接入' },
  { label: '今日生成图片', value: '0', hint: '生成成功后自动统计' },
  { label: '待审核结果', value: '0', hint: '支持团队审核流程' },
  { label: '资产总数', value: '0', hint: '商品、模特与场景资产' },
]
</script>

<style scoped lang="scss">
.workplace {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.welcome,
.overview {
  background: var(--color-bg-1);
  border: 1px solid var(--color-border-2);
  border-radius: 12px;
}

.welcome {
  display: flex;
  min-height: 150px;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 30px 34px;
  background:
    radial-gradient(circle at 90% 10%, rgb(var(--primary-2)), transparent 33%),
    var(--color-bg-1);

  h1 {
    margin: 7px 0 10px;
    color: var(--color-text-1);
    font-size: 26px;
  }

  p {
    margin: 0;
    color: var(--color-text-3);
  }
}

.eyebrow {
  color: rgb(var(--primary-6));
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.6px;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.quick-card {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 13px;
  padding: 20px;
  color: var(--color-text-2);
  text-align: left;
  cursor: pointer;
  background: var(--color-bg-1);
  border: 1px solid var(--color-border-2);
  border-radius: 12px;
  transition: 0.2s ease;

  &:hover {
    border-color: rgb(var(--primary-5));
    box-shadow: 0 8px 28px rgb(0 0 0 / 7%);
    transform: translateY(-2px);
  }

  > span:nth-child(2) {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
    gap: 5px;
  }

  strong {
    color: var(--color-text-1);
    font-size: 15px;
  }

  small {
    overflow: hidden;
    color: var(--color-text-3);
    font-size: 12px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.quick-icon {
  display: grid;
  width: 42px;
  height: 42px;
  flex: none;
  place-items: center;
  color: rgb(var(--primary-6));
  font-size: 21px;
  background: rgb(var(--primary-1));
  border-radius: 11px;
}

.overview {
  padding: 26px 30px 30px;
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 22px;

  h2 {
    margin: 0 0 5px;
    color: var(--color-text-1);
    font-size: 18px;
  }

  p {
    margin: 0;
    color: var(--color-text-3);
    font-size: 13px;
  }
}

.metrics {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.metric {
  display: flex;
  padding: 20px;
  flex-direction: column;
  background: var(--color-fill-1);
  border-radius: 10px;

  small,
  span {
    color: var(--color-text-3);
  }

  strong {
    margin: 9px 0;
    color: var(--color-text-1);
    font-size: 28px;
  }

  span {
    font-size: 12px;
  }
}

@media (max-width: 1100px) {
  .quick-grid,
  .metrics {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .welcome {
    align-items: flex-start;
    flex-direction: column;
  }

  .quick-grid,
  .metrics {
    grid-template-columns: 1fr;
  }
}
</style>
