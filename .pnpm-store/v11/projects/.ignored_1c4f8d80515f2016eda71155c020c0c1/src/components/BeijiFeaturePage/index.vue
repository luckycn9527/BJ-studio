<template>
  <div class="gi_page feature-page">
    <section class="hero">
      <div>
        <span class="eyebrow">{{ eyebrow }}</span>
        <h1>{{ title }}</h1>
        <p>{{ description }}</p>
      </div>
      <a-button v-if="actionText" type="primary" size="large" @click="$emit('action')">
        <template #icon><icon-plus /></template>
        {{ actionText }}
      </a-button>
    </section>

    <section class="content">
      <div class="empty-icon">
        <icon-robot v-if="kind === 'create'" />
        <icon-folder v-else />
      </div>
      <h3>{{ emptyTitle }}</h3>
      <p>{{ emptyDescription }}</p>
      <a-button v-if="actionText" type="primary" @click="$emit('action')">{{ actionText }}</a-button>
    </section>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  eyebrow?: string
  title: string
  description: string
  actionText?: string
  emptyTitle?: string
  emptyDescription?: string
  kind?: 'create' | 'asset'
}>(), {
  eyebrow: 'BEIJI STUDIO',
  actionText: '',
  emptyTitle: '暂时还没有内容',
  emptyDescription: '相关业务能力将在这里持续完善。',
  kind: 'create',
})

defineEmits<{ action: [] }>()
</script>

<style scoped lang="scss">
.feature-page {
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding: 28px 32px 32px;
}

.hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 28px;
  padding: 4px 2px 0;

  h1 {
    margin: 8px 0 10px;
    color: var(--beiji-text);
    font-size: 30px;
    font-weight: 760;
    letter-spacing: -0.5px;
  }

  p {
    max-width: 760px;
    margin: 0;
    color: var(--beiji-muted);
    line-height: 1.75;
  }
}

.eyebrow {
  color: var(--beiji-accent);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.8px;
}

.content {
  display: flex;
  min-height: 380px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  padding: 48px;
  text-align: center;
  border: 1px solid var(--beiji-line);
  border-radius: var(--beiji-radius-panel);
  background:
    radial-gradient(circle at 50% 0, rgb(var(--primary-6) / 5%), transparent 40%),
    var(--beiji-surface);
  box-shadow: var(--beiji-shadow);

  h3 {
    margin: 18px 0 8px;
    color: var(--beiji-text);
    font-size: 17px;
  }

  p {
    margin: 0 0 20px;
    color: var(--beiji-muted);
  }
}

.empty-icon {
  display: grid;
  width: 64px;
  height: 64px;
  place-items: center;
  color: var(--beiji-accent);
  font-size: 30px;
  background: var(--beiji-surface-soft);
  border: 1px solid var(--beiji-line-strong);
  border-radius: 18px;
}

@media (max-width: 640px) {
  .feature-page {
    padding: 22px 18px;
  }

  .hero {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
