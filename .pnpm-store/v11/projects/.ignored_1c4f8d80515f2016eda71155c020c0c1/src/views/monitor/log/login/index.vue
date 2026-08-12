<template>
  <GiTable
    row-key="id"
    :data="dataList"
    :columns="columns"
    :loading="loading"
    :scroll="{ x: '100%', y: '100%', minWidth: 1180 }"
    :pagination="pagination"
    column-resizable
    :disabled-tools="['size', 'setting']"
    @filter-change="filterChange"
    @refresh="search"
  >
    <template #toolbar-left>
      <a-input-search v-model="queryForm.createUserString" placeholder="搜索登录账号或用户" allow-clear @search="search" />
      <a-input-search v-model="queryForm.ip" placeholder="搜索登录 IP 或地点" allow-clear @search="search" />
      <DateRangePicker v-model="queryForm.createTime" @change="search" />
      <a-button @click="reset">
        <template #icon><icon-refresh /></template>
        <template #default>重置</template>
      </a-button>
    </template>
    <template #status="{ record }">
      <a-tag v-if="record.status === 1" color="green">
        <GiDot type="success" style="width: 5px; height: 5px" />
        <span style="margin-left: 5px">成功</span>
      </a-tag>
      <a-tooltip v-else :content="record.errorMsg || '登录失败'">
        <a-tag color="red" style="cursor: pointer">
          <GiDot type="danger" style="width: 5px; height: 5px" />
          <span style="margin-left: 5px">失败</span>
        </a-tag>
      </a-tooltip>
    </template>
    <template #timeTaken="{ record }">
      <a-tag v-if="record.timeTaken > 500" color="red">{{ record.timeTaken }}ms</a-tag>
      <a-tag v-else-if="record.timeTaken > 200" color="orange">{{ record.timeTaken }}ms</a-tag>
      <a-tag v-else color="green">{{ record.timeTaken }}ms</a-tag>
    </template>
  </GiTable>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import type { TableInstance } from '@arco-design/web-vue'
import { type LogQuery, listLog } from '@/apis/monitor'
import DateRangePicker from '@/components/DateRangePicker/index.vue'
import { useTable } from '@/hooks'

defineOptions({ name: 'LoginLog' })

const queryForm = reactive<LogQuery>({
  category: 'LOGIN',
  createTime: [
    dayjs().subtract(6, 'day').startOf('day').format('YYYY-MM-DD HH:mm:ss'),
    dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss'),
  ],
  sort: ['createTime,desc'],
})

const {
  tableData: dataList,
  loading,
  pagination,
  search,
} = useTable((page) => listLog({ ...queryForm, ...page }), { immediate: true })

const columns: TableInstance['columns'] = [
  {
    title: '序号',
    minWidth: 66,
    align: 'center',
    render: ({ rowIndex }) => h('span', {}, rowIndex + 1 + (pagination.current - 1) * pagination.pageSize),
  },
  { title: '登录时间', dataIndex: 'createTime', width: 180 },
  { title: '登录用户', dataIndex: 'createUserString', minWidth: 120, ellipsis: true, tooltip: true },
  { title: '登录行为', dataIndex: 'description' },
  {
    title: '状态',
    dataIndex: 'status',
    slotName: 'status',
    align: 'center',
    width: 90,
    filterable: {
      filters: [
        {
          text: '成功',
          value: '1',
        },
        {
          text: '失败',
          value: '2',
        },
      ],
      filter: () => true,
      alignLeft: true,
    },
  },
  { title: '登录 IP', dataIndex: 'ip', minWidth: 130, ellipsis: true, tooltip: true },
  { title: '登录地点', dataIndex: 'address', minWidth: 130, ellipsis: true, tooltip: true },
  { title: '耗时', dataIndex: 'timeTaken', slotName: 'timeTaken', width: 100, align: 'center' },
  { title: '客户端', dataIndex: 'browser', minWidth: 220, ellipsis: true, tooltip: true },
  { title: '操作系统', dataIndex: 'os', minWidth: 140, ellipsis: true, tooltip: true },
]

// 重置
const reset = () => {
  queryForm.ip = undefined
  queryForm.createUserString = undefined
  queryForm.createTime = [
    dayjs().subtract(6, 'day').startOf('day').format('YYYY-MM-DD HH:mm:ss'),
    dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss'),
  ]
  queryForm.status = undefined
  search()
}

// 过滤查询
const filterChange: TableInstance['onFilterChange'] = (dataIndex, filteredValues) => {
  if (dataIndex !== 'status') return
  queryForm.status = filteredValues.length ? Number(filteredValues[0]) : undefined
  search()
}
</script>

<style scoped lang="scss"></style>
