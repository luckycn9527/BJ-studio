/** 白底图工作台本地参考文件。 */
export interface WhiteImageReferenceFile {
  id: string
  file: File
  previewUrl: string
  view: string
  assetId?: string
}

/** 创建任务前的客户端提交阶段。 */
export type WhiteImageSubmissionStage = 'idle' | 'uploading' | 'creating'
