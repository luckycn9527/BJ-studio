<template>
  <a-drawer
    v-model:visible="visible"
    :title="title"
    :mask-closable="false"
    :esc-to-close="false"
    :width="width >= 500 ? 500 : '100%'"
    @before-ok="save"
    @close="reset"
  >
    <GiForm ref="formRef" v-model="form" :columns="columns" />
  </a-drawer>
</template>

<script setup lang="ts">
import { Message, type TreeNodeData } from '@arco-design/web-vue'
import { useWindowSize } from '@vueuse/core'
import { addUser, getUser, updateUser } from '@/apis/system/user'
import { listPostOptions } from '@/apis/system/post'
import { type ColumnItem, GiForm } from '@/components/GiForm'
import type { Gender, LabelValueState, Status } from '@/types/global'
import { GenderList } from '@/constant/common'
import { useResetReactive } from '@/hooks'
import { useDept, useRole } from '@/hooks/app'

const emit = defineEmits<{
  (e: 'save-success'): void
}>()

const { width } = useWindowSize()

const dataId = ref('')
const visible = ref(false)
const isUpdate = computed(() => !!dataId.value)
const title = computed(() => (isUpdate.value ? '修改用户' : '新增用户'))
const formRef = ref<InstanceType<typeof GiForm>>()
const { roleList, getRoleList } = useRole()
const { deptList, getDeptList } = useDept()
const postList = ref<LabelValueState[]>([])

const deptOptions = computed<LabelValueState[]>(() => {
  const result: LabelValueState[] = []
  const walk = (nodes: TreeNodeData[]) => {
    nodes.forEach((node) => {
      result.push({ label: String(node.title ?? ''), value: String(node.key) })
      if (node.children?.length) walk(node.children)
    })
  }
  walk(deptList.value)
  return result
})
const selectedDeptOptions = computed(() => deptOptions.value
  .filter(option => form.deptIds?.includes(String(option.value))))
const selectedPostOptions = computed(() => postList.value
  .filter(option => form.postIds?.includes(String(option.value))))

const [form, resetForm] = useResetReactive({
  gender: 1 as Gender,
  status: 1 as Status,
  roleIds: [] as string[],
  deptIds: [] as string[],
  primaryDeptId: undefined as string | undefined,
  postIds: [] as string[],
  primaryPostId: undefined as string | undefined,
})

const columns: ColumnItem[] = reactive([
  {
    label: '昵称',
    field: 'nickname',
    type: 'input',
    span: 24,
    required: true,
    props: {
      maxLength: 30,
    },
  },
  {
    label: '用户名',
    field: 'username',
    type: 'input',
    span: 24,
    required: true,
    props: {
      maxLength: 64,
    },
  },
  {
    label: '密码',
    field: 'password',
    type: 'input-password',
    span: 24,
    required: true,
    props: {
      maxLength: 32,
      showWordLimit: true,
    },
    hide: () => isUpdate.value,
  },
  {
    label: '手机号码',
    field: 'phone',
    type: 'input',
    span: 24,
    props: {
      maxLength: 11,
    },
  },
  {
    label: '邮箱',
    field: 'email',
    type: 'input',
    span: 24,
    props: {
      maxLength: 255,
    },
  },
  {
    label: '性别',
    field: 'gender',
    type: 'radio-group',
    span: 24,
    props: {
      options: GenderList,
    },
  },
  {
    label: '所属部门',
    field: 'deptIds',
    type: 'tree-select',
    span: 24,
    required: true,
    props: {
      data: deptList,
      multiple: true,
      allowClear: true,
      allowSearch: true,
      fallbackOption: false,
      filterTreeNode(searchKey: string, nodeData: TreeNodeData) {
        if (nodeData.title) {
          return nodeData.title.toLowerCase().includes(searchKey.toLowerCase())
        }
        return false
      },
    },
  },
  {
    label: '主部门',
    field: 'primaryDeptId',
    type: 'select',
    span: 24,
    required: true,
    props: {
      options: selectedDeptOptions,
      allowClear: false,
    },
  },
  {
    label: '岗位',
    field: 'postIds',
    type: 'select',
    span: 24,
    props: {
      options: postList,
      multiple: true,
      allowClear: true,
      allowSearch: true,
    },
  },
  {
    label: '主岗位',
    field: 'primaryPostId',
    type: 'select',
    span: 24,
    required: currentForm => Boolean(currentForm.postIds?.length),
    hide: currentForm => !currentForm.postIds?.length,
    props: {
      options: selectedPostOptions,
      allowClear: false,
    },
  },
  {
    label: '角色',
    field: 'roleIds',
    type: 'select',
    span: 24,
    required: true,
    props: {
      options: roleList,
      multiple: true,
      allowClear: true,
      allowSearch: true,
    },
  },
  {
    label: '描述',
    field: 'description',
    type: 'textarea',
    span: 24,
  },
  {
    label: '状态',
    field: 'status',
    type: 'switch',
    span: 24,
    props: {
      type: 'round',
      checkedValue: 1,
      uncheckedValue: 2,
      checkedText: '启用',
      uncheckedText: '禁用',
    },
  },
])

// 重置
const reset = () => {
  formRef.value?.formRef?.resetFields()
  resetForm()
}

// 保存
const save = async () => {
  const rawPassword = form.password
  try {
    const isInvalid = await formRef.value?.formRef?.validate()
    if (isInvalid) return false
    if (isUpdate.value) {
      await updateUser(form, dataId.value)
      Message.success('修改成功')
    } else {
      await addUser(form)
      Message.success('新增成功')
    }
    emit('save-success')
    return true
  } catch (error) {
    form.password = rawPassword
    return false
  }
}

// 新增
const onAdd = async () => {
  reset()
  if (!deptList.value.length) {
    await getDeptList()
  }
  if (!roleList.value.length) {
    await getRoleList()
  }
  if (!postList.value.length) {
    postList.value = (await listPostOptions()).data
  }
  dataId.value = ''
  visible.value = true
}

// 修改
const onUpdate = async (id: string) => {
  reset()
  dataId.value = id
  if (!deptList.value.length) {
    await getDeptList()
  }
  if (!roleList.value.length) {
    await getRoleList()
  }
  if (!postList.value.length) {
    postList.value = (await listPostOptions()).data
  }
  const { data } = await getUser(id)
  Object.assign(form, data)
  visible.value = true
}

watch(
  () => [...(form.deptIds ?? [])],
  (deptIds) => {
    if (!deptIds.includes(form.primaryDeptId)) {
      form.primaryDeptId = deptIds[0]
    }
  },
)

watch(
  () => [...(form.postIds ?? [])],
  (postIds) => {
    if (!postIds.includes(form.primaryPostId)) {
      form.primaryPostId = postIds[0]
    }
  },
)

defineExpose({ onAdd, onUpdate })
</script>

<style scoped lang="scss"></style>
