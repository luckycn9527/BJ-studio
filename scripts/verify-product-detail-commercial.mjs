import { chromium } from 'playwright';
import { buildPrompt, createKieTask } from '../server.mjs';

const browser = await chromium.launch({ headless: true, channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
await page.goto('http://127.0.0.1:8765/', { waitUntil: 'networkidle' });

const audit = await page.evaluate(() => {
  const modules = PRODUCT_DETAIL_IMAGE_MODULES.filter(item => !item.hidden);
  const mode = createModes.find(item => item.id === 'product-detail-image');
  const basePrompt = defaultGenerationPrompt(mode);
  return modules.map(module => {
    const prompt = buildProductDetailImageModulePrompt(basePrompt, module, {}, false);
    const checks = {
      shot: prompt.includes('【本项景别】') && Boolean(module.shot),
      composition: prompt.includes('【本项构图】') && Boolean(module.composition),
      beautify: prompt.includes('【本项美化】') && Boolean(module.beautify),
      reject: prompt.includes('【本项禁错】') && Boolean(module.reject),
      commercial: prompt.includes('【COMMERCIAL FINISH｜可商用成片】'),
      cleanRetouch: prompt.includes('【洁净修图｜只清理拍摄瑕疵】'),
      cleanTable: prompt.includes('【无杂物白桌】'),
      zeroArtifacts: prompt.includes('【光学与生成瑕疵归零】'),
      finalComposition: prompt.includes('【构图终审】'),
      evidenceFallback: prompt.includes('【失败处理】'),
      colorLock: prompt.includes('【COLOR LOCK｜颜色锁定】'),
      shapeLock: prompt.includes('【SHAPE LOCK｜版型结构锁定】'),
      materialLock: prompt.includes('【MATERIAL LOCK｜逐区域材质必须等同原图】'),
      noPeople: prompt.includes('最终完全移除人物'),
      singleOutput: prompt.includes('不拼图、不分屏'),
      preservesProductText: prompt.includes('商品本体原有的 Logo、织标、压印、尺码/数字标识必须按原图原样保留'),
      regionalMaterial: prompt.includes('逐区域材质必须等同原图')
    };
    return {
      id: module.id,
      title: module.title,
      length: prompt.length,
      allPassed: Object.values(checks).every(Boolean),
      failedChecks: Object.entries(checks).filter(([, passed]) => !passed).map(([key]) => key),
      prompt
    };
  });
});
const legacyAudit = await page.evaluate(() => {
  const mode = createModes.find(item => item.id === 'product-detail-image');
  const basePrompt = defaultGenerationPrompt(mode);
  return PRODUCT_DETAIL_IMAGE_MODULES.filter(item => item.hidden).map(module => {
    const profile = productDetailImagePresentationProfile(module);
    const prompt = buildProductDetailImageModulePrompt(basePrompt, module, {}, false);
    return {
      id: module.id,
      profileId: profile.id,
      passed: Boolean(profile.shot && profile.composition && profile.beautify && profile.reject)
        && prompt.includes(profile.shot)
        && prompt.includes(profile.composition)
        && prompt.includes(profile.beautify)
        && prompt.includes(profile.reject)
    };
  });
});
const runtimeAudit = await page.evaluate(() => {
  const stateBackup = {
    images: [...state.productDetailImageDetailImages],
    names: [...state.productDetailImageDetailImagesNames],
    ids: [...state.productDetailImageDetailImageModuleIds],
    labels: [...state.productDetailImageDetailImageLabels]
  };
  const task = {
    productDetailImageDetailImages: ['task-image-a', 'task-image-b'],
    productDetailImageDetailImagesNames: ['a.png', 'b.png'],
    productDetailImageDetailImageModuleIds: ['zipper-hardware', 'fabric-texture'],
    productDetailImageDetailImageLabels: ['拉链 / 拉头', '面料质感']
  };
  state.productDetailImageDetailImages = [];
  state.productDetailImageDetailImagesNames = [];
  state.productDetailImageDetailImageModuleIds = [];
  state.productDetailImageDetailImageLabels = [];
  const taskOnlyJobs = productDetailImageGenerationJobs(task, false);
  state.productDetailImageDetailImages = ['draft-image'];
  state.productDetailImageDetailImagesNames = ['draft.png'];
  state.productDetailImageDetailImageModuleIds = ['logo-badge'];
  state.productDetailImageDetailImageLabels = ['Logo / 徽标'];
  const isolatedJobs = productDetailImageGenerationJobs(task, false);
  Object.assign(state, {
    productDetailImageDetailImages: stateBackup.images,
    productDetailImageDetailImagesNames: stateBackup.names,
    productDetailImageDetailImageModuleIds: stateBackup.ids,
    productDetailImageDetailImageLabels: stateBackup.labels
  });
  const defaultPrompt = defaultGenerationPrompt(createModes.find(item => item.id === 'product-detail-image'));
  const edited = `${defaultPrompt}\n请更清晰`;
  const normalized = normalizeProductDetailImageBasePrompt(edited);
  const full = buildProductDetailImageModulePrompt(edited, productDetailImageModule('zipper-hardware'), {}, false);
  return {
    taskOnlyJobCount: taskOnlyJobs.length,
    isolatedJobCount: isolatedJobs.length,
    isolatedIds: isolatedJobs.map(item => item.id),
    normalizedDelta: normalized,
    materialLockCount: (full.match(/MATERIAL LOCK/g) || []).length,
    commercialFinishCount: (full.match(/COMMERCIAL FINISH/g) || []).length
  };
});
const legacySourceAudit = await page.evaluate(() => {
  const jobs = productDetailImageGenerationJobs({
    productDetailImageDetailImages: ['unmapped-first-image', 'zipper-second-image'],
    productDetailImageDetailImagesNames: ['unmapped.png', 'zipper.png'],
    productDetailImageModuleIds: ['zipper-hardware'],
    productDetailImageModuleLabels: ['拉链 / 拉头'],
    productDetailImageSourceIndexes: [1],
    productDetailImageSourceNames: ['zipper.png']
  }, false);
  return {
    count: jobs.length,
    sourceIndex: jobs[0]?.sourceIndex,
    sourceImage: jobs[0]?.sourceImage,
    moduleId: jobs[0]?.id
  };
});

let submittedPayload;
await page.route('**/api/kie/tasks', async route => {
  submittedPayload = route.request().postDataJSON();
  await route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ ok: true, data: { taskId: 'commercial-prompt-audit' } })
  });
});
const zipper = audit.find(item => item.id === 'zipper-hardware');
await page.evaluate(async prompt => {
  await window.KieClient.createTask({
    mode: 'product-detail-image',
    model: 'nano-banana-2',
    aspectRatio: '3:4',
    resolution: '2K',
    outputFormat: 'png',
    productDetailImageModuleId: 'zipper-hardware',
    productDetailImageModuleLabel: '拉链 / 拉头',
    productDetailImageModuleOrder: 4,
    prompt,
    images: [{ role: 'product', dataUrl: 'data:image/png;base64,iVBORw0KGgo=' }]
  });
}, zipper.prompt);

const finalServerPrompt = buildPrompt('product-detail-image', {
  mode: 'product-detail-image',
  productName: '商业提示词审计商品',
  productDetailImageModuleId: 'zipper-hardware',
  productDetailImageModuleLabel: '拉链 / 拉头',
  productDetailImageModuleOrder: 4,
  prompt: zipper.prompt
}, [{ url: 'https://example.com/source.png', role: 'product', referenceView: 'detail' }]);
const serverPromptAudit = {
  length: finalServerPrompt.length,
  materialLockCount: (finalServerPrompt.match(/【MATERIAL LOCK｜/g) || []).length,
  volumeTargetCount: (finalServerPrompt.match(/【VOLUME TARGET｜/g) || []).length,
  wrinkleTargetCount: (finalServerPrompt.match(/【WRINKLE TARGET｜/g) || []).length,
  commercialFinishCount: (finalServerPrompt.match(/【COMMERCIAL FINISH｜/g) || []).length,
  preservesProductText: finalServerPrompt.includes('商品本体原有的 Logo、织标、压印')
};

const idempotencyBody = {
  clientRequestId: `commercial-audit:${Date.now()}`,
  mode: 'product-detail-image',
  productName: '商业提示词审计商品',
  model: 'nano-banana-2',
  aspectRatio: '3:4',
  resolution: '2K',
  outputFormat: 'png',
  productDetailImageModuleId: 'zipper-hardware',
  productDetailImageModuleLabel: '拉链 / 拉头',
  productDetailImageModuleOrder: 4,
  prompt: zipper.prompt,
  images: [{ role: 'product', url: 'https://example.com/source.png', referenceView: 'detail' }]
};
let providerCalls = 0;
const requestKie = async () => {
  providerCalls += 1;
  await new Promise(resolve => setTimeout(resolve, 40));
  return { data: { taskId: 'idempotent-commercial-audit' } };
};
const idempotentResults = await Promise.all([
  createKieTask(idempotencyBody, { requestKie }),
  createKieTask(idempotencyBody, { requestKie })
]);
let failingProviderCalls = 0;
const failureBody = { ...idempotencyBody, clientRequestId: `${idempotencyBody.clientRequestId}:failure-retry` };
try {
  await createKieTask(failureBody, { requestKie: async () => {
    failingProviderCalls += 1;
    throw new Error('expected provider failure');
  } });
} catch {
  // Expected: a failed request must be evicted so the same stable key can retry.
}
const recovered = await createKieTask(failureBody, { requestKie: async () => {
  failingProviderCalls += 1;
  return { data: { taskId: 'recovered-commercial-audit' } };
} });
const idempotencyAudit = {
  providerCalls,
  taskIds: idempotentResults.map(item => item.taskId),
  replayFlags: idempotentResults.map(item => item.idempotentReplay),
  failingProviderCalls,
  recoveredTaskId: recovered.taskId
};

const largePayloadLength = 6 * 1024 * 1024;
await page.evaluate(async length => {
  window.FlyKidStore.set('commercialPersistenceProbe', `data:image/png;base64,${'A'.repeat(length)}`);
  await window.FlyKidStore.flush();
}, largePayloadLength);
await page.reload({ waitUntil: 'networkidle' });
await page.waitForFunction(() => window.FlyKidStore?.get);
const persistenceLengthAfterReload = await page.evaluate(() => window.FlyKidStore.get('commercialPersistenceProbe', '').length);
await page.evaluate(async () => {
  window.FlyKidStore.set('tasks', [{ id: 'admin-hydration-probe', status: '生成中' }]);
  await window.FlyKidStore.flush();
});
await page.goto('http://127.0.0.1:8765/admin.html', { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.FlyKidStore?.get && document.querySelector('#admin-root')?.children.length > 0);
const adminTasks = await page.evaluate(() => window.FlyKidStore.get('tasks', []));
const persistenceAudit = {
  expectedMinimumLength: largePayloadLength,
  lengthAfterReload: persistenceLengthAfterReload,
  adminPreservedTask: adminTasks.some(task => task.id === 'admin-hydration-probe')
};

const result = {
  moduleCount: audit.length,
  allModulesPassed: audit.every(item => item.allPassed),
  legacyModuleCount: legacyAudit.length,
  allLegacyModulesPassed: legacyAudit.every(item => item.passed),
  legacyModules: legacyAudit,
  runtimeAudit,
  legacySourceAudit,
  serverPromptAudit,
  idempotencyAudit,
  persistenceAudit,
  maxPromptLength: Math.max(...audit.map(item => item.length)),
  serverPromptLimit: 16000,
  withinServerLimit: audit.every(item => item.length <= 16000),
  modules: audit.map(({ prompt, ...item }) => item),
  submission: {
    captured: Boolean(submittedPayload),
    model: submittedPayload?.model,
    moduleId: submittedPayload?.productDetailImageModuleId,
    promptLength: submittedPayload?.prompt?.length || 0,
    promptPreserved: submittedPayload?.prompt === zipper.prompt,
    hasCommercialFinish: submittedPayload?.prompt?.includes('COMMERCIAL FINISH') || false,
    hasModuleMacroRule: submittedPayload?.prompt?.includes('微距五金特写') || false,
    imageCount: submittedPayload?.images?.length || 0
  }
};

console.log(JSON.stringify(result, null, 2));
await browser.close();

if (
  !result.allModulesPassed
  || !result.allLegacyModulesPassed
  || !result.withinServerLimit
  || !result.submission.promptPreserved
  || result.runtimeAudit.taskOnlyJobCount !== 2
  || result.runtimeAudit.isolatedJobCount !== 2
  || result.runtimeAudit.isolatedIds.join(',') !== 'zipper-hardware,fabric-texture'
  || result.runtimeAudit.normalizedDelta !== '请更清晰'
  || result.runtimeAudit.materialLockCount !== 1
  || result.runtimeAudit.commercialFinishCount !== 1
  || result.legacySourceAudit.count !== 1
  || result.legacySourceAudit.sourceIndex !== 1
  || result.legacySourceAudit.sourceImage !== 'zipper-second-image'
  || result.legacySourceAudit.moduleId !== 'zipper-hardware'
  || result.serverPromptAudit.materialLockCount !== 1
  || result.serverPromptAudit.volumeTargetCount !== 1
  || result.serverPromptAudit.wrinkleTargetCount !== 1
  || result.serverPromptAudit.commercialFinishCount !== 1
  || !result.serverPromptAudit.preservesProductText
  || result.idempotencyAudit.providerCalls !== 1
  || new Set(result.idempotencyAudit.taskIds).size !== 1
  || result.idempotencyAudit.failingProviderCalls !== 2
  || result.idempotencyAudit.recoveredTaskId !== 'recovered-commercial-audit'
  || result.persistenceAudit.lengthAfterReload < result.persistenceAudit.expectedMinimumLength
  || !result.persistenceAudit.adminPreservedTask
) process.exitCode = 1;
