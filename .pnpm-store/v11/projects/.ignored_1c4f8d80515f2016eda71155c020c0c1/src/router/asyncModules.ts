type ImportVueFileType = typeof import('*.vue')
type ImportVueFileFnType = () => Promise<ImportVueFileType>

/**
 * 仅注册当前项目会由后端下发的动态页面。
 * 避免把 ContiNew 示例、租户、开放平台等无关页面一起打入生产包。
 */
const moduleFiles = {
  ...import.meta.glob<ImportVueFileType>('@/views/studio/**/index.vue'),
  ...import.meta.glob<ImportVueFileType>('@/views/studio-config/**/index.vue'),
  ...import.meta.glob<ImportVueFileType>('@/views/assets/**/index.vue'),
  ...import.meta.glob<ImportVueFileType>('@/views/system/{user,role,dept,post,menu,brand}/index.vue'),
  ...import.meta.glob<ImportVueFileType>('@/views/monitor/log/index.vue'),
}

export const asyncRouteModules = Object.entries(moduleFiles).reduce((routes, [url, importFn]) => {
  const path = url.replace('/src/views/', '').replace('.vue', '')
  routes[path] = importFn

  return routes
}, {} as Recordable<ImportVueFileFnType>)
