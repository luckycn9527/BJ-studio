<template>
  <a-drawer v-model:visible="visible" title="用户详情" :width="width >= 500 ? 500 : '100%'" :footer="false">
    <a-descriptions :column="2" size="large" class="general-description">
      <a-descriptions-item label="ID" :span="2">
        <a-typography-paragraph copyable>{{ dataDetail?.id }}</a-typography-paragraph>
      </a-descriptions-item>
      <a-descriptions-item label="用户名">{{ dataDetail?.username }}</a-descriptions-item>
      <a-descriptions-item label="昵称">{{ dataDetail?.nickname }}</a-descriptions-item>
      <a-descriptions-item label="性别">
        <span v-if="dataDetail?.gender === 1">男</span>
        <span v-else-if="dataDetail?.gender === 2">女</span>
        <span v-else>未知</span>
      </a-descriptions-item>
      <a-descriptions-item label="状态">
        <a-tag v-if="dataDetail?.status === 1" color="green">启用</a-tag>
        <a-tag v-else color="red">禁用</a-tag>
      </a-descriptions-item>
      <a-descriptions-item label="手机号">{{ dataDetail?.phone || '暂无' }}</a-descriptions-item>
      <a-descriptions-item label="邮箱">{{ dataDetail?.email || '暂无' }}</a-descriptions-item>
      <a-descriptions-item label="所属部门" :span="2">
        <a-space wrap>
          <a-tag v-for="item in dataDetail?.departments" :key="item.id" :color="item.primary ? 'arcoblue' : undefined">
            {{ item.name }}{{ item.primary ? '（主部门）' : '' }}
          </a-tag>
          <span v-if="!dataDetail?.departments?.length">暂无</span>
        </a-space>
      </a-descriptions-item>
      <a-descriptions-item label="岗位" :span="2">
        <a-space wrap>
          <a-tag v-for="item in dataDetail?.posts" :key="item.id" :color="item.primary ? 'arcoblue' : undefined">
            {{ item.name }}{{ item.primary ? '（主岗位）' : '' }}
          </a-tag>
          <span v-if="!dataDetail?.posts?.length">暂无</span>
        </a-space>
      </a-descriptions-item>
      <a-descriptions-item label="角色"><GiCellTags :data="dataDetail?.roleNames" /></a-descriptions-item>
      <a-descriptions-item label="系统内置">
        <a-tag :color="dataDetail?.isSystem ? 'red' : 'arcoblue'">{{ dataDetail?.isSystem ? '是' : '否' }}</a-tag>
      </a-descriptions-item>
      <a-descriptions-item label="最后登录时间">{{ dataDetail?.lastLoginAt || '暂无' }}</a-descriptions-item>
      <a-descriptions-item label="最后登录 IP">{{ dataDetail?.lastLoginIp || '暂无' }}</a-descriptions-item>
      <a-descriptions-item label="创建人">{{ dataDetail?.createUserString }}</a-descriptions-item>
      <a-descriptions-item label="创建时间">{{ dataDetail?.createTime }}</a-descriptions-item>
      <a-descriptions-item label="修改人">{{ dataDetail?.updateUserString }}</a-descriptions-item>
      <a-descriptions-item label="修改时间">{{ dataDetail?.updateTime }}</a-descriptions-item>
      <a-descriptions-item label="描述" :span="2">{{ dataDetail?.description }}</a-descriptions-item>
    </a-descriptions>
  </a-drawer>
</template>

<script setup lang="ts">
import { useWindowSize } from '@vueuse/core'
import { type UserDetailResp, getUser as getDetail } from '@/apis/system/user'

const { width } = useWindowSize()

const dataId = ref('')
const dataDetail = ref<UserDetailResp>()
const visible = ref(false)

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

<style scoped lang="scss"></style>
