<template>
  <div class="log-pane">
    <GiTable
      row-key="id"
      :data="dataList"
      :columns="columns"
      :loading="loading"
      :scroll="{ x: '100%', y: '100%', minWidth: 1450 }"
      :pagination="pagination"
      column-resizable
      :disabled-tools="['size', 'setting']"
      @filter-change="filterChange"
      @refresh="search"
    >
      <template #toolbar-left>
        <a-input-search
          v-model="queryForm.description"
          placeholder="搜索操作内容"
          allow-clear
          @search="search"
        />
        <a-input-search
          v-model="queryForm.createUserString"
          placeholder="搜索操作人"
          allow-clear
          @search="search"
        />
        <a-input-search
          v-model="queryForm.ip"
          placeholder="搜索操作 IP 或地点"
          allow-clear
          @search="search"
        />
        <DateRangePicker v-model="queryForm.createTime" @change="search" />
        <a-button @click="reset">
          <template #icon><icon-refresh /></template>
          <template #default>重置</template>
        </a-button>
      </template>
      <template #toolbar-right>
        <a-button
          v-permission="['admin:system:operation-logs:clear']"
          status="danger"
          @click="onClear"
        >
          <template #icon><icon-delete /></template>
          <template #default>清空日志</template>
        </a-button>
      </template>
      <template #status="{ record }">
        <a-tag v-if="record.status === 1" color="green">
          <GiDot type="success" style="width: 5px; height: 5px" />
          <span style="margin-left: 5px">成功</span>
        </a-tag>
        <a-tooltip v-else :content="record.errorMsg || '执行失败'">
          <a-tag color="red" style="cursor: pointer">
            <GiDot type="danger" style="width: 5px; height: 5px" />
            <span style="margin-left: 5px">失败</span>
          </a-tag>
        </a-tooltip>
      </template>
      <template #requestMethod="{ record }">
        <a-tag v-if="record.requestMethod" color="arcoblue">{{ record.requestMethod }}</a-tag>
        <span v-else>-</span>
      </template>
      <template #timeTaken="{ record }">
        <a-tag v-if="record.timeTaken > 500" color="red">{{ record.timeTaken }}ms</a-tag>
        <a-tag v-else-if="record.timeTaken > 200" color="orange">{{ record.timeTaken }}ms</a-tag>
        <a-tag v-else color="green">{{ record.timeTaken }}ms</a-tag>
      </template>
      <template #action="{ record }">
        <a-space>
          <a-link
            v-permission="['admin:system:operation-logs:view']"
            @click="onDetail(record)"
          >
            详情
          </a-link>
          <a-link
            v-permission="['admin:system:operation-logs:del']"
            status="danger"
            @click="onDelete(record)"
          >
            删除
          </a-link>
        </a-space>
      </template>
    </GiTable>

    <OperationLogDetailDrawer ref="OperationLogDetailDrawerRef" />
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import type { TableInstance } from '@arco-design/web-vue'
import { Message, Modal } from '@arco-design/web-vue'
import OperationLogDetailDrawer from './OperationLogDetailDrawer.vue'
import { clearLog, deleteLog, type LogQuery, type LogResp, listLog } from '@/apis/monitor'
import DateRangePicker from '@/components/DateRangePicker/index.vue'
import { useTable } from '@/hooks'
import has from '@/utils/has'

defineOptions({ name: 'OperationLog' })

const queryForm = reactive<LogQuery>({
  category: 'OPERATION',
  createTime: [
    dayjs().subtract(6, 'day').startOf('day').format('YYYY-MM-DD HH:mm:ss'),
    dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss'),
  ],
  sort: ['createTime,desc'],
})

const {
  loading,
  tableData: dataList,
  pagination,
  search,
  handleDelete,
} = useTable((page) => listLog({ ...queryForm, ...page }), { immediate: true })
const columns: TableInstance['columns'] = [
  {
    title: '序号',
    minWidth: 66,
    align: 'center',
    render: ({ rowIndex }) => h('span', {}, rowIndex + 1 + (pagination.current - 1) * pagination.pageSize),
  },
  { title: '操作时间', dataIndex: 'createTime', width: 180 },
  { title: '操作人', dataIndex: 'createUserString', ellipsis: true, tooltip: true },
  { title: '操作内容', dataIndex: 'description', ellipsis: true, tooltip: true },
  { title: '所属模块', dataIndex: 'module', align: 'center', ellipsis: true, tooltip: true },
  { title: '请求方式', dataIndex: 'requestMethod', slotName: 'requestMethod', width: 100, align: 'center' },
  {
    title: '状态',
    dataIndex: 'status',
    slotName: 'status',
    align: 'center',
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
  { title: '操作 IP', dataIndex: 'ip', ellipsis: true, tooltip: true },
  { title: '操作地点', dataIndex: 'address', ellipsis: true, tooltip: true },
  { title: '耗时', dataIndex: 'timeTaken', slotName: 'timeTaken', align: 'center' },
  { title: '客户端', dataIndex: 'browser', minWidth: 180, ellipsis: true, tooltip: true },
  { title: '操作系统', dataIndex: 'os', minWidth: 140, ellipsis: true, tooltip: true },
  {
    title: '操作',
    dataIndex: 'action',
    slotName: 'action',
    width: 130,
    align: 'center',
    fixed: 'right',
    show: has.hasPermOr([
      'admin:system:operation-logs:view',
      'admin:system:operation-logs:del',
    ]),
  },
]

// 重置
const reset = () => {
  queryForm.description = undefined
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

// 删除
const onDelete = (item: LogResp) => {
  return handleDelete(() => deleteLog(item.id), {
    content: `是否确定删除 ${item.createTime} 的操作日志？`,
    showModal: true,
  })
}

// 清空
const onClear = () => {
  Modal.warning({
    title: '清空操作日志',
    content: '清空后不可恢复，是否继续？',
    okButtonProps: { status: 'danger' },
    hideCancel: false,
    maskClosable: false,
    onBeforeOk: async () => {
      try {
        await clearLog()
        Message.success('操作日志已清空')
        search()
        return true
      } catch {
        return false
      }
    },
  })
}

const OperationLogDetailDrawerRef = ref<InstanceType<typeof OperationLogDetailDrawer>>()
// 详情
const onDetail = (item: LogResp) => {
  OperationLogDetailDrawerRef.value?.onOpen(item.id)
}
</script>

<style scoped lang="scss">
.log-pane {
  min-height: 0;
  height: 100%;
}
</style>
