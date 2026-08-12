<template>
  <GiPageLayout>
    <GiTable
      row-key="id"
      :data="tableData"
      :columns="columns"
      :loading="loading"
      :pagination="pagination"
      :scroll="{ x: '100%', y: '100%', minWidth: 1080 }"
      @refresh="search"
    >
      <template #toolbar-left>
        <a-input-search
          v-model="queryForm.keyword"
          placeholder="搜索品牌名称或编码"
          allow-clear
          style="width: 220px"
          @search="search"
        />
        <a-select
          v-model="queryForm.status"
          :options="statusOptions"
          placeholder="品牌状态"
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
        <a-button v-permission="['admin:system:brands:add']" type="primary" @click="onAdd">
          <template #icon><icon-plus /></template>
          新增品牌
        </a-button>
      </template>

      <template #brand="{ record }">
        <div class="brand-cell">
          <a-avatar :size="38" shape="square" :image-url="record.logo || undefined">
            {{ record.name.slice(0, 1) }}
          </a-avatar>
          <span class="brand-cell__copy">
            <strong>{{ record.name }}</strong>
            <small>{{ record.code }}</small>
          </span>
        </div>
      </template>

      <template #themeColor="{ record }">
        <span class="theme-color">
          <i :style="{ backgroundColor: record.themeColor }"></i>
          {{ record.themeColor }}
        </span>
      </template>

      <template #status="{ record }">
        <a-switch
          v-permission="['admin:system:brands:edit:status']"
          :model-value="record.status === 1"
          checked-text="启用"
          unchecked-text="禁用"
          @change="checked => onStatusChange(record, Boolean(checked))"
        />
        <GiCellStatus
          v-if="!has.hasPerm('admin:system:brands:edit:status')"
          :status="record.status"
        />
      </template>

      <template #action="{ record }">
        <a-space>
          <a-link v-permission="['admin:system:brands:view']" @click="onView(record.id)">详情</a-link>
          <a-link v-permission="['admin:system:brands:edit']" @click="onUpdate(record.id)">修改</a-link>
          <a-link
            v-permission="['admin:system:brands:del']"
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
      :title="readonly ? '品牌详情' : dataId ? '修改品牌' : '新增品牌'"
      :mask-closable="false"
      :esc-to-close="false"
      :width="720"
      :body-style="{ maxHeight: 'calc(100vh - 160px)', overflowX: 'hidden', overflowY: 'auto' }"
      :footer="readonly ? false : undefined"
      @before-ok="save"
      @close="resetForm"
    >
      <a-form
        ref="formRef"
        class="brand-form"
        :model="form"
        :rules="rules"
        layout="vertical"
        :disabled="readonly"
      >
        <section class="brand-form__section">
          <header class="brand-form__section-header">
            <strong>基础信息</strong>
            <span>用于识别和展示当前品牌</span>
          </header>

          <a-row :gutter="16">
            <a-col :xs="24" :sm="12">
              <a-form-item label="品牌名称" field="name">
                <a-input v-model="form.name" placeholder="请输入品牌名称" :max-length="100" />
              </a-form-item>
            </a-col>
            <a-col :xs="24" :sm="12">
              <a-form-item label="品牌编码" field="code">
                <a-input
                  v-model="form.code"
                  placeholder="例如：BEIJI"
                  :max-length="64"
                  :disabled="readonly || Boolean(dataId)"
                  @input="value => form.code = value.toUpperCase()"
                />
              </a-form-item>
            </a-col>
          </a-row>

          <a-form-item label="品牌 Logo" field="logo">
            <a-input v-model="form.logo" placeholder="请输入可访问的 Logo 图片地址" :max-length="1000">
              <template #prefix>
                <a-avatar :size="24" shape="square" :image-url="form.logo || undefined">
                  {{ form.name.slice(0, 1) || 'B' }}
                </a-avatar>
              </template>
            </a-input>
          </a-form-item>
        </section>

        <section class="brand-form__section">
          <header class="brand-form__section-header">
            <strong>显示设置</strong>
            <span>控制品牌工作空间的主题和展示顺序</span>
          </header>

          <a-row :gutter="16">
            <a-col :xs="24" :sm="12">
              <a-form-item label="品牌主题色" field="themeColor">
                <div class="color-editor">
                  <input v-model="form.themeColor" type="color" :disabled="readonly" aria-label="选择品牌主题色" />
                  <a-input v-model="form.themeColor" :max-length="7" placeholder="#B9F84C" />
                </div>
              </a-form-item>
            </a-col>
            <a-col :xs="24" :sm="12">
              <a-form-item label="显示排序" field="sort">
                <a-input-number v-model="form.sort" class="brand-form__number" :min="0" mode="button" />
              </a-form-item>
            </a-col>
          </a-row>

          <a-form-item label="品牌状态" field="status">
            <a-radio-group
              v-model="form.status"
              class="brand-form__status"
              type="button"
              :options="statusOptions"
              :disabled="Boolean(dataId) && !canEditStatus"
            />
          </a-form-item>
        </section>

        <section class="brand-form__section brand-form__section--last">
          <header class="brand-form__section-header">
            <strong>访问与说明</strong>
            <span>配置品牌成员及补充说明</span>
          </header>

          <a-form-item label="品牌成员" field="userIds">
            <a-select
              v-model="form.userIds"
              :options="userOptions"
              :loading="userLoading"
              placeholder="请选择可以访问该品牌的用户"
              multiple
              allow-search
              allow-clear
              :max-tag-count="4"
              :disabled="readonly || (Boolean(dataId) && !canAssignUser)"
            />
          </a-form-item>

          <a-form-item label="品牌说明" field="description">
            <a-textarea
              v-model="form.description"
              placeholder="请输入品牌定位或使用说明"
              :max-length="500"
              show-word-limit
              :auto-size="{ minRows: 3, maxRows: 6 }"
            />
          </a-form-item>
        </section>
      </a-form>
    </a-modal>
  </GiPageLayout>
</template>

<script setup lang="ts">
import type { FormInstance, TableInstance } from '@arco-design/web-vue'
import { Message } from '@arco-design/web-vue'
import {
  type BrandQuery,
  type BrandResp,
  type BrandSaveReq,
  addBrand,
  assignBrandUsers,
  deleteBrand,
  getBrand,
  listBrand,
  listBrandUserOptions,
  updateBrand,
  updateBrandStatus,
} from '@/apis/system/brand'
import { useResetReactive, useTable } from '@/hooks'
import { useBrandStore } from '@/stores'
import has from '@/utils/has'

defineOptions({ name: 'SystemBrand' })

const brandStore = useBrandStore()
const canAssignUser = computed(() => has.hasPerm('admin:system:brands:assign:user'))
const canEditStatus = computed(() => has.hasPerm('admin:system:brands:edit:status'))
const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 2 },
]

const queryForm = reactive<BrandQuery>({ page: 1, size: 10, sort: [] })
const { tableData, loading, pagination, search, handleDelete } = useTable(
  page => listBrand({ ...queryForm, ...page }),
  { immediate: true },
)

const columns: TableInstance['columns'] = [
  { title: '品牌', dataIndex: 'name', slotName: 'brand', minWidth: 200 },
  { title: '主题色', dataIndex: 'themeColor', slotName: 'themeColor', width: 145 },
  { title: '成员数', dataIndex: 'userCount', width: 90, align: 'center' },
  { title: '状态', dataIndex: 'status', slotName: 'status', width: 120, align: 'center' },
  { title: '排序', dataIndex: 'sort', width: 80, align: 'center' },
  { title: '品牌说明', dataIndex: 'description', minWidth: 180, ellipsis: true, tooltip: true },
  { title: '创建时间', dataIndex: 'createTime', width: 180 },
  {
    title: '操作',
    dataIndex: 'action',
    slotName: 'action',
    width: 160,
    align: 'center',
    fixed: 'right',
    show: has.hasPermOr([
      'admin:system:brands:view',
      'admin:system:brands:edit',
      'admin:system:brands:del',
    ]),
  },
]

const reset = () => {
  queryForm.keyword = undefined
  queryForm.status = undefined
  search()
}

const visible = ref(false)
const readonly = ref(false)
const dataId = ref('')
const formRef = ref<FormInstance>()
const userLoading = ref(false)
const userOptions = ref<Array<{ label: string, value: string }>>([])
const rules: FormInstance['rules'] = {
  name: [{ required: true, message: '请输入品牌名称' }],
  code: [
    { required: true, message: '请输入品牌编码' },
    { match: /^[A-Za-z0-9_-]{2,64}$/, message: '只能输入字母、数字、下划线和短横线' },
  ],
  themeColor: [
    { required: true, message: '请选择品牌主题色' },
    { match: /^#[0-9A-Fa-f]{6}$/, message: '请输入 #RRGGBB 格式颜色' },
  ],
  sort: [{ required: true, message: '请输入显示排序' }],
  status: [{ required: true, message: '请选择品牌状态' }],
}

const [form, resetFormData] = useResetReactive<BrandSaveReq>({
  code: '',
  name: '',
  logo: '',
  themeColor: '#B9F84C',
  sort: 0,
  status: 1,
  description: '',
  userIds: [],
})

const loadUserOptions = async () => {
  userLoading.value = true
  try {
    const { data } = await listBrandUserOptions()
    userOptions.value = data
  } finally {
    userLoading.value = false
  }
}

const resetForm = () => {
  dataId.value = ''
  readonly.value = false
  formRef.value?.resetFields()
  resetFormData()
}

const onAdd = async () => {
  resetForm()
  await loadUserOptions()
  visible.value = true
}

const openBrand = async (id: string, isReadonly: boolean) => {
  resetForm()
  readonly.value = isReadonly
  dataId.value = id
  await loadUserOptions()
  const { data } = await getBrand(id)
  Object.assign(form, data)
  visible.value = true
}

const onView = (id: string) => openBrand(id, true)
const onUpdate = (id: string) => openBrand(id, false)

const save = async () => {
  if (readonly.value) return true
  if (await formRef.value?.validate()) return false
  try {
    if (dataId.value) {
      await updateBrand(form, dataId.value)
      if (canAssignUser.value) await assignBrandUsers(dataId.value, form.userIds)
      if (canEditStatus.value) await updateBrandStatus(dataId.value, form.status)
      Message.success('品牌修改成功')
    } else {
      await addBrand(form)
      Message.success('品牌新增成功')
    }
    await Promise.all([search(), brandStore.loadBrands()])
    return true
  } catch {
    return false
  }
}

const onStatusChange = async (record: BrandResp, checked: boolean) => {
  const status = checked ? 1 : 2
  try {
    await updateBrandStatus(record.id, status)
    record.status = status
    await brandStore.loadBrands()
    Message.success('品牌状态修改成功')
  } catch {
    // 请求失败时表格数据未提前修改，无需回滚。
  }
}

const onDelete = (record: BrandResp) => {
  return handleDelete(() => deleteBrand(record.id), {
    content: `是否确定删除品牌「${record.name}」？删除前需要先移除全部品牌成员。`,
    showModal: true,
    onSuccess: () => brandStore.loadBrands(),
  })
}
</script>

<style scoped lang="scss">
.brand-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.brand-cell__copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;

  strong {
    color: var(--color-text-1);
    font-size: 14px;
  }

  small {
    color: var(--color-text-3);
    font-size: 12px;
  }
}

.theme-color {
  display: inline-flex;
  align-items: center;
  gap: 8px;

  i {
    width: 18px;
    height: 18px;
    border: 1px solid var(--color-border-2);
    border-radius: 5px;
    box-shadow: inset 0 0 0 1px rgb(255 255 255 / 20%);
  }
}

.color-editor {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 8px;

  input[type='color'] {
    width: 38px;
    height: 32px;
    padding: 2px;
    background: var(--color-bg-2);
    border: 1px solid var(--color-border-2);
    border-radius: 6px;
    cursor: pointer;
  }
}

.brand-form {
  padding: 0 4px;
}

.brand-form__section {
  padding: 0 0 4px;
  border-bottom: 1px solid var(--color-border-1);
  margin-bottom: 18px;
}

.brand-form__section--last {
  padding-bottom: 0;
  border-bottom: 0;
  margin-bottom: 0;
}

.brand-form__section-header {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 14px;

  strong {
    color: var(--color-text-1);
    font-size: 14px;
    font-weight: 600;
  }

  span {
    color: var(--color-text-3);
    font-size: 12px;
  }
}

.brand-form__number {
  width: 100%;
}

.brand-form__status {
  display: grid;
  width: 240px;
  max-width: 100%;
  grid-template-columns: repeat(2, minmax(0, 120px));
}

:deep(.brand-form__status .arco-radio-button) {
  text-align: center;
}

:deep(.brand-form__section .arco-form-item) {
  margin-bottom: 16px;
}

:deep(.brand-form__section--last .arco-form-item:last-child) {
  margin-bottom: 0;
}

@media (max-width: 640px) {
  .brand-form__section-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 3px;
  }

  .brand-form__status {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
