<template>
  <a-drawer v-model:visible="visible" title="日志详情" :width="width >= 720 ? 720 : '100%'" :footer="false">
    <a-descriptions title="基本信息" :column="2" size="large" class="general-description">
      <a-descriptions-item label="日志 ID">{{ dataDetail?.id }}</a-descriptions-item>
      <a-descriptions-item label="Trace ID"><a-typography-paragraph :copyable="!!dataDetail?.traceId">{{ dataDetail?.traceId }}</a-typography-paragraph></a-descriptions-item>
      <a-descriptions-item label="操作人">{{ dataDetail?.createUserString }}</a-descriptions-item>
      <a-descriptions-item label="操作时间">{{ dataDetail?.createTime }}</a-descriptions-item>
      <a-descriptions-item label="操作内容">{{ dataDetail?.description }}</a-descriptions-item>
      <a-descriptions-item label="所属模块">{{ dataDetail?.module }}</a-descriptions-item>
      <a-descriptions-item label="操作类型">{{ dataDetail?.operationType || '-' }}</a-descriptions-item>
      <a-descriptions-item label="请求方式">{{ dataDetail?.requestMethod || '-' }}</a-descriptions-item>
      <a-descriptions-item label="操作 IP"><a-typography-paragraph :copyable="!!dataDetail?.ip">{{ dataDetail?.ip }}</a-typography-paragraph></a-descriptions-item>
      <a-descriptions-item label="操作地点">{{ dataDetail?.address }}</a-descriptions-item>
      <a-descriptions-item label="浏览器">{{ dataDetail?.browser || '-' }}</a-descriptions-item>
      <a-descriptions-item label="操作系统">{{ dataDetail?.os || '-' }}</a-descriptions-item>
      <a-descriptions-item label="状态">
        <a-tag v-if="dataDetail?.status === 1" color="green">成功</a-tag>
        <a-tag v-else color="red">失败</a-tag>
      </a-descriptions-item>
      <a-descriptions-item label="耗时">
        <a-tag v-if="dataDetail?.timeTaken > 500" color="red"> {{ dataDetail?.timeTaken }}ms </a-tag>
        <a-tag v-else-if="dataDetail?.timeTaken > 200" color="orange"> {{ dataDetail?.timeTaken }}ms </a-tag>
        <a-tag v-else color="green">{{ dataDetail?.timeTaken }} ms</a-tag>
      </a-descriptions-item>
      <a-descriptions-item label="请求 URI" :span="2">
        <a-typography-paragraph :copyable="!!dataDetail?.requestUrl">{{ dataDetail?.requestUrl }}</a-typography-paragraph>
      </a-descriptions-item>
      <a-descriptions-item label="执行方法" :span="2">
        {{ executionMethod }}
      </a-descriptions-item>
      <a-descriptions-item v-if="dataDetail?.errorMsg" label="错误信息" :span="2">
        {{ dataDetail.errorMsg }}
      </a-descriptions-item>
    </a-descriptions>
    <a-descriptions
      title="响应信息"
      :column="2"
      size="large"
      class="general-description http"
      style="margin-top: 20px; position: relative"
    >
      <a-descriptions-item :span="2">
        <JsonPretty v-if="responseBodyIsJson" :json="responseBody" />
        <pre v-else-if="dataDetail?.responseBody" class="payload">{{ dataDetail.responseBody }}</pre>
        <span v-else>无</span>
      </a-descriptions-item>
    </a-descriptions>
    <a-descriptions
      title="请求信息"
      :column="2"
      size="large"
      class="general-description http"
      style="margin-top: 20px; position: relative"
    >
      <a-descriptions-item :span="2">
        <JsonPretty v-if="requestBodyIsJson" :json="requestBody" />
        <pre v-else-if="dataDetail?.requestBody" class="payload">{{ dataDetail.requestBody }}</pre>
        <span v-else>无</span>
      </a-descriptions-item>
    </a-descriptions>
  </a-drawer>
</template>

<script setup lang="ts">
import { useWindowSize } from '@vueuse/core/index'
import { type LogDetailResp, getLog as getDetail } from '@/apis/monitor'

const { width } = useWindowSize()

const dataId = ref('')
const dataDetail = ref<LogDetailResp>()
const visible = ref(false)
const executionMethod = computed(() => {
  if (!dataDetail.value) return '-'
  const { className, methodName } = dataDetail.value
  return [className, methodName].filter(Boolean).join('#') || '-'
})

const isJson = (value?: string) => {
  if (!value) return false
  try {
    JSON.parse(value)
    return true
  } catch {
    return false
  }
}
const requestBodyIsJson = computed(() => isJson(dataDetail.value?.requestBody))
const responseBodyIsJson = computed(() => isJson(dataDetail.value?.responseBody))
const requestBody = computed(() => dataDetail.value?.requestBody ?? '')
const responseBody = computed(() => dataDetail.value?.responseBody ?? '')

// 查询详情
const getDataDetail = async () => {
  const { data } = await getDetail(dataId.value)
  dataDetail.value = data
}

// 打开
const onOpen = async (id: string) => {
  dataId.value = id
  await getDataDetail()
  visible.value = true
}

defineExpose({ onOpen })
</script>

<style scoped lang="scss">
.http :deep(.arco-descriptions-item-label-block) {
  padding-right: 0;
}

:deep(.arco-tabs-content) {
  padding-top: 5px;
}

.payload {
  max-height: 360px;
  margin: 0;
  padding: 12px;
  overflow: auto;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: var(--color-text-1);
  background: var(--color-fill-2);
  border-radius: 6px;
}
</style>
