<template>
  <GiPageLayout>
    <GiTable
      row-key="id"
      :data="tableData"
      :columns="columns"
      :loading="loading"
      :pagination="pagination"
      :scroll="{ x: '100%', y: '100%', minWidth: 900 }"
      @refresh="search"
    >
      <template #toolbar-left>
        <a-input-search v-model="queryForm.name" placeholder="搜索岗位名称" allow-clear @search="search" />
        <a-select
          v-model="queryForm.status"
          :options="statusOptions"
          placeholder="岗位状态"
          allow-clear
          style="width: 130px"
          @change="search"
        />
        <a-button @click="reset">
          <template #icon><icon-refresh /></template>
          重置
        </a-button>
      </template>

      <template #toolbar-right>
        <a-button v-permission="['admin:system:posts:add']" type="primary" @click="onAdd">
          <template #icon><icon-plus /></template>
          新增岗位
        </a-button>
      </template>

      <template #status="{ record }">
        <GiCellStatus :status="record.status" />
      </template>

      <template #action="{ record }">
        <a-space>
          <a-link v-permission="['admin:system:posts:edit']" @click="onUpdate(record.id)">修改</a-link>
          <a-link
            v-permission="['admin:system:posts:del']"
            status="danger"
            @click="onDelete(record)"
          >
            删除
          </a-link>
        </a-space>
      </template>
    </GiTable>

    <a-modal
      v-model:visible="visible"
      :title="dataId ? '修改岗位' : '新增岗位'"
      :mask-closable="false"
      :esc-to-close="false"
      :width="520"
      @before-ok="save"
      @close="resetForm"
    >
      <a-form ref="formRef" :model="form" :rules="rules" auto-label-width>
        <a-form-item label="岗位名称" field="name">
          <a-input v-model="form.name" placeholder="请输入岗位名称" :max-length="100" show-word-limit />
        </a-form-item>
        <a-form-item label="显示排序" field="sort">
          <a-input-number v-model="form.sort" :min="0" mode="button" />
        </a-form-item>
        <a-form-item label="岗位状态" field="status">
          <a-radio-group v-model="form.status" :options="statusOptions" />
        </a-form-item>
        <a-form-item label="岗位说明" field="description">
          <a-textarea
            v-model="form.description"
            placeholder="请输入岗位职责或适用范围"
            :max-length="500"
            show-word-limit
            :auto-size="{ minRows: 3, maxRows: 6 }"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </GiPageLayout>
</template>

<script setup lang="ts">
import type { FormInstance, TableInstance } from '@arco-design/web-vue'
import { Message } from '@arco-design/web-vue'
import {
  type PostQuery,
  type PostResp,
  type PostSaveReq,
  addPost,
  deletePost,
  getPost,
  listPost,
  updatePost,
} from '@/apis/system/post'
import { useResetReactive, useTable } from '@/hooks'
import has from '@/utils/has'

defineOptions({ name: 'SystemPost' })

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 2 },
]

const queryForm = reactive<PostQuery>({
  page: 1,
  size: 10,
  sort: [],
})

const {
  tableData,
  loading,
  pagination,
  search,
  handleDelete,
} = useTable(page => listPost({ ...queryForm, ...page }), { immediate: true })

const columns: TableInstance['columns'] = [
  { title: '岗位名称', dataIndex: 'name', minWidth: 150, ellipsis: true, tooltip: true },
  { title: '状态', dataIndex: 'status', slotName: 'status', width: 90, align: 'center' },
  { title: '排序', dataIndex: 'sort', width: 80, align: 'center' },
  { title: '岗位说明', dataIndex: 'description', minWidth: 180, ellipsis: true, tooltip: true },
  { title: '创建时间', dataIndex: 'createTime', width: 180 },
  {
    title: '操作',
    dataIndex: 'action',
    slotName: 'action',
    width: 130,
    align: 'center',
    fixed: 'right',
    show: has.hasPermOr(['admin:system:posts:edit', 'admin:system:posts:del']),
  },
]

const reset = () => {
  queryForm.name = undefined
  queryForm.status = undefined
  search()
}

const visible = ref(false)
const dataId = ref('')
const formRef = ref<FormInstance>()
const rules: FormInstance['rules'] = {
  name: [{ required: true, message: '请输入岗位名称' }],
  sort: [{ required: true, message: '请输入显示排序' }],
  status: [{ required: true, message: '请选择岗位状态' }],
}

const [form, resetFormData] = useResetReactive<PostSaveReq>({
  name: '',
  sort: 0,
  status: 1,
  description: '',
})

const resetForm = () => {
  dataId.value = ''
  formRef.value?.resetFields()
  resetFormData()
}

const onAdd = () => {
  resetForm()
  visible.value = true
}

const onUpdate = async (id: string) => {
  resetForm()
  dataId.value = id
  const { data } = await getPost(id)
  Object.assign(form, data)
  visible.value = true
}

const save = async () => {
  if (await formRef.value?.validate()) return false
  try {
    if (dataId.value) {
      await updatePost(form, dataId.value)
      Message.success('岗位修改成功')
    } else {
      await addPost(form)
      Message.success('岗位新增成功')
    }
    search()
    return true
  } catch {
    return false
  }
}

const onDelete = (record: PostResp) => {
  return handleDelete(() => deletePost(record.id), {
    content: `是否确定删除岗位「${record.name}」？`,
    showModal: true,
  })
}
</script>
