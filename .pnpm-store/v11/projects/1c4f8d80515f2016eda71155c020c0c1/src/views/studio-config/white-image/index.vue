<template>
  <WhiteImageConfigurationEditor v-if="selectedCapability === 'white-image'" @back="backToCapabilities" />
  <GiPageLayout v-else :margin="true">
    <main class="capability-page">
      <header class="page-hero">
        <div><span>GENERATION CAPABILITIES</span><h1>生成能力配置</h1><p>按业务能力独立维护工作台参数、提示词、输入约束和输出结构。</p></div>
        <div class="hero-count"><strong>{{ availableCount }}</strong><small>项可配置能力</small></div>
      </header>
      <section class="capability-block">
        <div class="block-title"><h2>选择生成能力</h2><p>进入对应能力后，配置保存成功会立即影响当前品牌的新任务。</p></div>
        <div class="capability-grid">
          <article v-for="item in capabilities" :key="item.key" class="capability-card" :class="{ planned: item.status === 'planned' }">
            <div class="capability-card__top"><span class="capability-icon" :style="{ '--capability-color': item.color }"><GiSvgIcon :name="item.icon" :size="25" /></span><a-tag :color="item.status === 'available' ? 'green' : 'gray'">{{ item.status === 'available' ? '可配置' : '规划中' }}</a-tag></div>
            <h3>{{ item.name }}</h3><p>{{ item.description }}</p>
            <div class="capability-tags"><span v-for="tag in item.tags" :key="tag">{{ tag }}</span></div>
            <a-button :type="item.status === 'available' ? 'primary' : 'secondary'" long :disabled="item.status !== 'available'" @click="openCapability(item.key)">{{ item.status === 'available' ? '进入配置' : '参数方案待确定' }}<template v-if="item.status === 'available'" #icon><icon-arrow-right /></template></a-button>
          </article>
        </div>
      </section>
    </main>
  </GiPageLayout>
</template>

<script setup lang="ts">
import WhiteImageConfigurationEditor from './WhiteImageConfigurationEditor.vue'

defineOptions({ name: 'StudioGenerationConfiguration' })
const route = useRoute()
const router = useRouter()
const selectedCapability = computed(() => route.query.capability === 'white-image' ? 'white-image' : null)
const capabilities = [
  { key: 'white-image', name: '商品白底图', description: '生成纯白背景、多视角、结构一致的标准电商商品图，字段、套组和视角均可动态扩展。', icon: 'image', color: '#7fb836', status: 'available', tags: ['动态参数', '任意视角', '质量规则'] },
  { key: 'virtual-try-on', name: 'AI 智能试穿', description: '配置模特、服装输入、姿态保持和试穿质量约束。', icon: 'user-group', color: '#7c6cf2', status: 'planned', tags: ['模特输入', '服装映射', '姿态约束'] },
  { key: 'scene-image', name: '商品场景图', description: '配置场景主题、构图、光线和营销氛围等生成参数。', icon: 'apps', color: '#ef9f3f', status: 'planned', tags: ['场景主题', '光线氛围', '营销构图'] },
  { key: 'model-wear', name: '模特上身图', description: '配置模特类型、拍摄视角、动作和服装呈现要求。', icon: 'skin-color', color: '#3fa7d6', status: 'planned', tags: ['模特类型', '动作视角', '服装细节'] },
] as const
const availableCount = computed(() => capabilities.filter((item) => item.status === 'available').length)
function openCapability(key: string) {
  if (key === 'white-image')
    router.replace({ path: route.path, query: { ...route.query, capability: key } })
}
function backToCapabilities() {
  const query = { ...route.query }
  delete query.capability
  router.replace({ path: route.path, query })
}
</script>

<style scoped lang="scss">
.capability-page { height: 100%; padding: 30px; overflow: auto; box-sizing: border-box; background: var(--beiji-bg); }.page-hero { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; padding: 24px 30px; border: 1px solid var(--color-border-2); border-radius: 16px; background: linear-gradient(135deg, var(--color-bg-2), rgba(var(--primary-6), .08)); }.page-hero span { color: rgb(var(--primary-6)); font-size: 10px; font-weight: 700; letter-spacing: .14em; }.page-hero h1 { margin: 7px 0 0; font-size: 29px; }.page-hero p { margin: 9px 0 0; color: var(--color-text-3); line-height: 1.7; }.hero-count { display: flex; min-width: 120px; padding: 15px 18px; flex-direction: column; align-items: center; border: 1px solid var(--color-border-2); border-radius: 12px; background: var(--color-bg-2); }.hero-count strong { color: rgb(var(--primary-6)); font-size: 28px; }.hero-count small { color: var(--color-text-3); }.capability-block { margin-top: 28px; }.block-title h2 { margin: 0; font-size: 19px; }.block-title p { margin: 6px 0 0; color: var(--color-text-3); }.capability-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-top: 17px; }.capability-card { display: flex; min-height: 294px; padding: 21px; flex-direction: column; border: 1px solid var(--color-border-2); border-radius: 14px; background: var(--color-bg-2); transition: transform .2s, border-color .2s, box-shadow .2s; }.capability-card:not(.planned):hover { border-color: rgba(var(--primary-6), .48); box-shadow: 0 13px 30px rgb(18 31 18 / 9%); transform: translateY(-2px); }.capability-card.planned { opacity: .7; }.capability-card__top { display: flex; align-items: center; justify-content: space-between; }.capability-icon { display: inline-flex; width: 50px; height: 50px; align-items: center; justify-content: center; color: var(--capability-color); border-radius: 12px; background: color-mix(in srgb, var(--capability-color) 12%, transparent); }.capability-card h3 { margin: 19px 0 0; font-size: 17px; }.capability-card > p { min-height: 52px; margin: 8px 0 0; color: var(--color-text-3); line-height: 1.65; }.capability-tags { display: flex; margin: 16px 0 20px; flex: 1; flex-wrap: wrap; align-content: flex-start; gap: 7px; }.capability-tags span { padding: 4px 8px; color: var(--color-text-3); font-size: 12px; border-radius: 6px; background: var(--color-fill-2); } @media (max-width: 1200px) { .capability-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } } @media (max-width: 700px) { .capability-page { padding: 16px; }.page-hero { flex-direction: column; }.capability-grid { grid-template-columns: 1fr; } }
</style>
