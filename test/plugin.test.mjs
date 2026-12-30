import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { runInThisContext } from 'node:vm'

const clientPath = fileURLToPath(new URL('../client.js', import.meta.url))
const source = fs.readFileSync(clientPath, 'utf8')

function loadPlugin(react = {}, testMode = true) {
  let definition
  const loader = {
    load(entry) {
      definition = entry
    },
  }
  // Execute the known local client entry in the current realm.
  const evaluate = runInThisContext('(function(window) {\n' + source + '\n})', { filename: clientPath })
  evaluate({ __ModuleLoader__: loader, __DSH_MODEL_INFO_TEST__: testMode })
  assert.equal(definition.id, 'dsh-model-info')
  const exports = definition.factory(name => name === 'react' ? react : {})
  return exports
}

const plugin = loadPlugin()
const api = plugin.__test

const providerDeepSeek = { id: 'deepseek-account', name: 'DeepSeek' }
const deepSeekModel = {
  id: 'deepseek-v4.1-flash-1214',
  name: 'DeepSeek-V4.1-Flash',
  snapshot_date: '2025-12-14',
  reasoning: {
    defaultEffort: 'high',
    efforts: [
      { id: 'low', name: 'Low' },
      { id: 'high', name: 'High' },
      { id: 'max', name: 'Max' },
    ],
  },
}
const deepSeekMaxState = {
  current: { provider: 'deepseek-account', model: 'deepseek-v4.1-flash-1214', reasoningEffort: 'max' },
}

test('DeepSeek: full four-field label and explicit Max effort from live state', () => {
  const info = api.buildModelInfo(providerDeepSeek, deepSeekModel, deepSeekMaxState)
  assert.equal(info.text, 'DeepSeek · DeepSeek-V4.1-Flash · 1214 · Max')
  assert.deepEqual(info.parts, {
    provider: 'DeepSeek',
    model: 'DeepSeek-V4.1-Flash',
    date: '1214',
    reasoning: 'Max',
  })
})

test('non-DeepSeek: provider-neutral OpenAI, Anthropic and Google fixtures', () => {
  const openai = { id: 'openai', name: 'OpenAI' }
  const gpt = {
    id: 'gpt-5.2',
    name: 'GPT-5.2',
    released_at: '2025-11-20T16:30:00Z',
    reasoning: { defaultEffort: 'high', efforts: [{ id: 'high', name: 'High' }] },
  }
  assert.equal(
    api.buildModelInfo(openai, gpt, { current: { provider: 'openai', model: 'gpt-5.2', reasoningEffort: 'high' } }).text,
    'OpenAI · GPT-5.2 · 1120 · High',
  )

  const anthropic = { id: 'anthropic', name: 'Anthropic' }
  const claude = {
    id: 'claude-sonnet-fixture',
    name: 'Claude Sonnet Fixture',
    metadata: { date: '2026-02-03' },
    reasoning: { defaultEffort: 'medium', efforts: [{ id: 'medium', name: 'Medium' }, { id: 'low', name: 'Low' }] },
  }
  assert.equal(
    api.buildModelInfo(anthropic, claude, { current: { provider: 'anthropic', model: 'claude-sonnet-fixture', reasoningEffort: 'medium' } }).text,
    'Anthropic · Claude Sonnet Fixture · 0203 · Medium',
  )

  const google = { id: 'google', name: 'Google' }
  const gemini = {
    id: 'gemini-fixture',
    display_name: 'Gemini Fixture',
    metadata: { released_at: '2026-04-05' },
    reasoning: { defaultEffort: 'low', efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }] },
  }
  assert.equal(
    api.buildModelInfo(google, gemini, { current: { provider: 'google', model: 'gemini-fixture', reasoningEffort: 'high' } }).text,
    'Google · Gemini Fixture · 0405 · High',
  )
})

test('reasoning: default effort, arbitrary effort ids, and state/model mismatch omission', () => {
  const provider = { id: 'acme', name: 'Acme' }
  const model = {
    id: 'nova-x',
    name: 'Nova X',
    reasoning: { defaultEffort: 'deep-think', efforts: [{ id: 'deep-think', name: 'Deep Think' }] },
  }
  assert.equal(
    api.buildModelInfo(provider, model, { current: { provider: 'acme', model: 'nova-x' } }).text,
    'Acme · Nova X · Deep Think',
  )
  assert.equal(
    api.buildModelInfo(provider, model, { current: { provider: 'acme', model: 'other-model', reasoningEffort: 'deep-think' } }).text,
    'Acme · Nova X',
  )
})

test('reasoning never comes from the model name or a prior selection', () => {
  const provider = { id: 'p', name: 'Provider' }
  const model = { id: 'model-name-ends-in-max', name: 'Model Name Ends In Max' }
  assert.equal(
    api.buildModelInfo(provider, model, { current: { provider: 'p', model: model.id, reasoningEffort: 'max' } }).text,
    'Provider · Model Name Ends In Max',
  )
})

test('date parsing: real formats only, strict calendar validation', () => {
  assert.equal(api.formatSnapshotDate('2025-12-14'), '1214')
  assert.equal(api.formatSnapshotDate('2025-12-14T23:59:59+08:00'), '1214')
  assert.equal(api.formatSnapshotDate('2025/1/2'), '0102')
  assert.equal(api.formatSnapshotDate('20251214'), '1214')
  assert.equal(api.formatSnapshotDate('1214'), '1214')
  assert.equal(api.formatSnapshotDate('0229'), '0229')
  assert.equal(api.formatSnapshotDate(Date.UTC(2025, 11, 14)), '1214')
  assert.equal(api.formatSnapshotDate(new Date('2025-12-14T00:00:00Z')), '1214')
  for (const bad of ['', 'not-a-date', '2025-02-30', '2025-13-01', '20250229', '0230', '2025', '1214abc', null, undefined, {}, [], true, NaN]) {
    assert.equal(api.formatSnapshotDate(bad), '', `should reject ${String(bad)}`)
  }
})

test('date metadata priority and invalid-first fallthrough', () => {
  const provider = { id: 'p', name: 'P' }
  assert.equal(
    api.buildModelInfo(provider, { id: 'm', name: 'M', snapshot_date: '2025-01-02', released_at: '2025-03-04', date: '2025-05-06' }, null).parts.date,
    '0102',
  )
  assert.equal(
    api.buildModelInfo(provider, { id: 'm', name: 'M', snapshot_date: '', released_at: '2025-03-04', date: '2025-05-06' }, null).parts.date,
    '0304',
  )
  assert.equal(
    api.buildModelInfo(provider, { id: 'm', name: 'M', snapshot_date: 'not-a-date', date: '2025-05-06' }, null).parts.date,
    '0506',
  )
})

test('date is omitted when metadata is absent, even if the model name contains digits', () => {
  const info = api.buildModelInfo(
    { id: 'openai', name: 'OpenAI' },
    { id: 'gpt-1214', name: 'GPT 1214', reasoning: { defaultEffort: 'low', efforts: [{ id: 'low', name: 'Low' }] } },
    { current: { provider: 'openai', model: 'gpt-1214', reasoningEffort: 'low' } },
  )
  assert.equal(info.text, 'OpenAI · GPT 1214 · Low')
  assert.equal(info.parts.date, '')
})

test('field degradation omits only missing parts and leaves no placeholders or doubled separators', () => {
  assert.equal(api.buildModelInfo({ id: 'p' }, { id: 'm' }, null).text, 'p · m')
  assert.equal(api.buildModelInfo({ id: 'p', name: '  ' }, { id: 'm', display_name: 'Real Display' }, null).text, 'p · Real Display')
  assert.equal(api.buildModelInfo(null, null, null).text, '')
  assert.equal(api.buildModelInfo({ id: 'p', name: 'P' }, { id: 'm', name: 'M', date: '2025-07-08' }, { current: null }).text, 'P · M · 0708')
  assert.equal(api.menuLabel({ id: 'm', name: 'Menu Model' }), 'Menu Model')
  assert.equal(api.menuLabel({ id: 'm-id' }), 'm-id')
  assert.equal(api.menuLabel(null), '')
})

test('malformed metadata cannot throw out of the formatter', () => {
  const hostile = new Proxy({}, { get() { throw new Error('boom') } })
  assert.doesNotThrow(() => api.safeBuildModelInfo(hostile, hostile, hostile))
  assert.equal(api.safeBuildModelInfo(hostile, hostile, hostile).text, '')
})

test('slot registration is minimal and cleans up', () => {
  const registrations = []
  const injections = []
  const effects = []
  const slotDisposers = []
  let store = { getSnapshot: () => null, subscribe: () => () => {} }
  const ctx = {
    effect(factory, id) {
      effects.push({ id, dispose: factory() })
    },
    modelDirectories: { directoryFor: (sessionId) => ({ sessionId, store }) },
    slots: {
      inject(name, callback) {
        injections.push(name)
        const dispose = callback()
        if (name !== 'conversation.input.model.options') slotDisposers.push(dispose)
        return dispose
      },
      register(options, component) {
        const registration = { options, component, disposed: false }
        registrations.push(registration)
        return () => { registration.disposed = true }
      },
    },
  }
  plugin.apply(ctx)
  assert.deepEqual(plugin.inject, ['slots', 'modelDirectories', 'locale'])
  assert.deepEqual(injections, [
    'conversation.input.model.pane',
    'conversation.input.model.options',
    'conversation.input.model.options',
    'conversation.input.model.label',
  ])
  assert.equal(registrations.length, 5)
  assert.equal(registrations[0].options.key, 'dsh-model-info-effort')
  assert.equal(registrations[1].options.id, 'dsh-model-info.effort')
  assert.equal(registrations[2].options.key, 'dsh-model-info-picker')
  assert.equal(registrations[3].options.id, 'dsh-model-info.picker')
  assert.equal(registrations[4].options.name, 'conversation.input.model.label')
  assert.equal(registrations[4].options.id, 'dsh-model-info')
  assert.equal(registrations[4].component, api.ModelInfoLabel)
  const injected = registrations[4].options.inject('session-1')
  assert.equal(injected.directory, store)
  for (const dispose of slotDisposers) dispose()
  for (const effect of effects) effect.dispose()
  assert.ok(registrations.every(registration => registration.disposed))
})

test('style suppresses sibling native team/effort captions without hiding StateDot or MenuSurface material', () => {
  assert.match(api.STYLE_TEXT, /button\[aria-haspopup="menu"\] > span:has\(\[data-dsh-model-info\]\) ~ span:not\(\[data-state\]\)/)
  assert.match(api.STYLE_TEXT, /button\[aria-haspopup="menu"\] > span:has\(\[data-dsh-model-info-pending\]\) \+ span:not\(\[data-state\]\):has\(svg\)/)
  assert.match(api.STYLE_TEXT, /display: none !important/)
  assert.match(api.STYLE_TEXT, /\[data-model-menu\]:not\(\[data-menu-material\]\):has\(/)
  assert.match(api.STYLE_TEXT, /\[data-model-menu\]:has\(> \[data-dsh-model-info-native-host\]\) > :not\(\[data-dsh-model-info-native-host\]\):not\(\[aria-hidden="true"\]\)/)
  assert.match(api.STYLE_TEXT, /--dsw-alias-interactive-bg-hover/)
  assert.match(api.STYLE_TEXT, /--dsw-alias-border-l2/)
})

test('registration failure is swallowed so the native selector continues', () => {
  let warned = false
  const oldWarn = console.warn
  console.warn = () => { warned = true }
  try {
    const ctx = {
      modelDirectories: { directoryFor: () => ({ store: {} }) },
      slots: {
        inject(_name, callback) { return callback() },
        register() { throw new Error('occupied') },
      },
    }
    assert.doesNotThrow(() => plugin.apply(ctx))
    assert.equal(warned, true)
  } finally {
    console.warn = oldWarn
  }
})

test('effort policies use only declared catalog levels', () => {
  assert.deepEqual(api.policyLevels({ id: 'deepseek-v4' }), [])
  const model = { id: 'mini', reasoning: { efforts: [{ id: 'off' }, { id: 'low' }, { id: 'high' }] } }
  assert.deepEqual(api.policyLevels(model), ['low', 'high'])
  assert.equal(api.downgradeEffort(['low', 'high', 'ultra'], 'max'), 'high')
  assert.equal(api.downgradeEffort(['high', 'max'], 'low'), 'high')
})

test('switching uses the current actual effort at every step', async () => {
  const model = (id, ids) => ({ id, name: id, reasoning: { efforts: ids.map(id => ({ id })) } })
  let state = {
    current: { provider: 'p', model: 'a', reasoningEffort: 'max' },
    groups: [{ id: 'p', models: [model('a', ['low', 'high', 'max']), model('b', ['low', 'high', 'max'])] }],
  }
  const select = async selection => {
    if (selection.model === 'b' && selection.reasoningEffort === 'max') {
      return { ok: false, error: { code: 'session/model-unavailable', message: 'model b does not support reasoning effort "max"' } }
    }
    state = { ...state, current: selection }
    return { ok: true }
  }
  const directory = { store: { getSnapshot: () => state }, select }
  const switcher = api.createEffortSwitcher()
  switcher.attach(directory)
  try {
    await directory.select({ provider: 'p', model: 'b' })
    assert.equal(state.current.reasoningEffort, 'high')
    await directory.select({ provider: 'p', model: 'a' })
    assert.equal(state.current.reasoningEffort, 'high')
    await directory.select({ provider: 'p', model: 'a', reasoningEffort: 'low' })
    await directory.select({ provider: 'p', model: 'b' })
    assert.equal(state.current.reasoningEffort, 'low')
  } finally { switcher.dispose() }
  assert.equal(directory.select, select)
})

test('switching inherits the effective Off or positive default and falls back when Off is unavailable', async () => {
  const source = { id: 'a', reasoning: { defaultEffort: 'max', efforts: [{ id: 'off' }, { id: 'high' }, { id: 'max' }] } }
  const target = { id: 'b', reasoning: { defaultEffort: 'high', efforts: [{ id: 'off' }, { id: 'low' }, { id: 'high' }] } }
  const other = { id: 'c', reasoning: { efforts: [{ id: 'low' }] } }
  const groups = [{ id: 'p', models: [source, target, other] }, { id: 'deepseek-account', models: [target] }]
  let current = { provider: 'p', model: 'a', reasoningEffort: 'off' }
  const directory = { store: { getSnapshot: () => ({ current, groups }) }, async select(selection) {
    current = selection
    return { ok: true }
  } }
  const switcher = api.createEffortSwitcher()
  switcher.attach(directory)
  try {
    await directory.select({ provider: 'p', model: 'b' })
    assert.equal(current.reasoningEffort, 'off')
    await directory.select({ provider: 'p', model: 'c' })
    assert.equal(current.reasoningEffort, 'low')
    await directory.select({ provider: 'deepseek-account', model: 'b' })
    assert.equal(current.reasoningEffort, 'low')
    current = { provider: 'p', model: 'a' }
    await directory.select({ provider: 'p', model: 'b' })
    assert.equal(current.reasoningEffort, 'high')
    source.reasoning.defaultEffort = 'off'
    current = { provider: 'p', model: 'a' }
    await directory.select({ provider: 'p', model: 'b' })
    assert.equal(current.reasoningEffort, 'off')
    current = { provider: 'p', model: 'a' }
    await directory.select({ provider: 'p', model: 'c' })
    assert.equal(current.reasoningEffort, 'low')
  } finally { switcher.dispose() }
})

test('failed selection leaves the actual host state as the source', async () => {
  const model = { id: 'a', reasoning: { efforts: [{ id: 'low' }, { id: 'max' }] } }
  const state = { current: { provider: 'p', model: 'a', reasoningEffort: 'max' }, groups: [{ id: 'p', models: [model] }] }
  const directory = { store: { getSnapshot: () => state }, select: async () => { throw new Error('failed') } }
  const switcher = api.createEffortSwitcher()
  switcher.attach(directory)
  try {
    await assert.rejects(directory.select({ provider: 'p', model: 'a', reasoningEffort: 'low' }), /failed/)
    assert.equal(state.current.reasoningEffort, 'max')
  } finally { switcher.dispose() }
})

test('native effort row is restored when its replacement unmounts', () => {
  const attributes = new Map()
  const native = {
    disabled: false,
    firstElementChild: { textContent: '推理等级' },
    getAttribute: key => attributes.get(key) ?? null,
    setAttribute: (key, value) => attributes.set(key, value),
    removeAttribute: key => attributes.delete(key),
  }
  const menu = { querySelectorAll: () => [native] }
  const replacement = { closest: () => menu }
  const restore = api.hideNativeEffortRow(replacement, '推理等级')
  assert.equal(native.disabled, true)
  assert.equal(attributes.has('data-dsh-model-info-excluded-option'), true)
  restore()
  assert.equal(native.disabled, false)
  assert.equal(attributes.size, 0)
  assert.doesNotThrow(() => api.hideNativeEffortRow(null, '推理等级')())
})

test('native effort row follows late replacements and restores its original state', () => {
  const previous = globalThis.MutationObserver
  const observers = []
  class Observer {
    constructor(callback) { this.callback = callback; observers.push(this) }
    observe(target, options) { this.target = target; this.options = options }
    disconnect() { this.disconnected = true }
  }
  const makeRow = (disabled, marker) => {
    const attributes = new Map(marker === null ? [] : [['data-dsh-model-info-excluded-option', marker]])
    return {
      disabled, firstElementChild: { textContent: '推理等级' },
      getAttribute: key => attributes.get(key) ?? null,
      setAttribute: (key, value) => attributes.set(key, value),
      removeAttribute: key => attributes.delete(key),
    }
  }
  const marker = 'data-dsh-model-info-excluded-option'
  let rows = []
  let busy = 'false'
  const menu = { querySelectorAll: () => rows, getAttribute: () => busy }
  globalThis.MutationObserver = Observer
  try {
    const restore = api.hideNativeEffortRow({ closest: () => menu }, () => '推理等级')
    assert.equal(observers[0].target, menu)
    assert.equal(observers[0].options.subtree, true)
    const first = makeRow(true, 'original')
    const second = makeRow(false, null)
    rows = [first]
    observers[0].callback()
    assert.equal(first.getAttribute(marker), '')
    first.disabled = false
    observers[0].callback()
    assert.equal(first.disabled, true)
    rows = [second]
    observers[0].callback()
    assert.equal(first.getAttribute(marker), 'original')
    assert.equal(first.disabled, true)
    assert.equal(second.disabled, true)
    busy = 'true'
    restore()
    assert.equal(observers[0].disconnected, true)
    assert.equal(second.getAttribute(marker), null)
    assert.equal(second.disabled, true)
    assert.equal(observers[1].target, menu)
    busy = 'false'
    observers[1].callback()
    assert.equal(second.disabled, false)
    assert.equal(observers[1].disconnected, true)
  } finally {
    if (previous === undefined) delete globalThis.MutationObserver
    else globalThis.MutationObserver = previous
  }
})

test('effort menu item restores the native row on unmount and stays hidden when label is ambiguous', () => {
  const attributes = new Map()
  const native = {
    disabled: false, firstElementChild: { textContent: '推理等级' },
    getAttribute: key => attributes.get(key) ?? null,
    setAttribute: (key, value) => attributes.set(key, value),
    removeAttribute: key => attributes.delete(key),
  }
  let rows = [native]
  const menu = { querySelectorAll: () => rows, getAttribute: () => null }
  let effect
  let ready = false
  const react = {
    useCallback: callback => callback,
    useSyncExternalStore: (_subscribe, getSnapshot) => getSnapshot(),
    useState: initial => [ready, value => { ready = value ?? initial }],
    useRef: () => ({ current: { closest: () => menu } }),
    useLayoutEffect: callback => { effect = callback },
    createElement: (type, props, ...children) => ({ type, props, children }),
  }
  const item = loadPlugin(react).__test.EffortMenuItem
  const props = {
    directory: { getSnapshot: () => ({ ...deepSeekMaxState, groups: [{ id: 'deepseek-account', models: [deepSeekModel] }] }) },
    nativeEffortMenuLabel: () => '推理等级',
  }
  assert.equal(item(props).props.hidden, true)
  const cleanup = effect()
  assert.equal(native.disabled, true)
  assert.equal(ready, true)
  assert.equal(item(props).props.hidden, false)
  cleanup()
  assert.equal(native.disabled, false)
  assert.equal(attributes.size, 0)

  ready = false
  rows = [native, { ...native, disabled: false }]
  const cleanupAmbiguous = effect()
  assert.equal(rows[0].disabled, false)
  assert.equal(rows[1].disabled, false)
  assert.equal(ready, false)
  assert.equal(item(props).props.hidden, true)
  cleanupAmbiguous()
})

test('team status resolves root sessions and handles missing or cyclic parents', () => {
  const team = { enabled: true }
  const state = {
    byId: {
      root: {},
      child: { origin: 'subagent', parentSessionId: 'root' },
      grandchild: { origin: 'subagent', parentSessionId: 'child' },
      cycle: { origin: 'subagent', parentSessionId: 'cycle' },
      cycleA: { origin: 'subagent', parentSessionId: 'cycleB' },
      cycleB: { origin: 'subagent', parentSessionId: 'cycleA' },
      noProjection: {},
      orphan: { origin: 'subagent', parentSessionId: 'noProjection' },
    },
    projectionsBySession: { root: { values: { agentTeam: team } } },
  }
  assert.equal(api.rootTeamForChild(state, 'root', false), undefined)
  assert.equal(api.rootTeamForChild(state, 'grandchild', true), team)
  assert.equal(api.rootTeamForChild(state, 'cycle', true), null)
  assert.equal(api.rootTeamForChild(state, 'cycleA', true), null)
  assert.equal(api.rootTeamForChild(state, 'orphan', true), null)
  assert.equal(api.rootTeamForChild(state, 'missing', true), null)
})

test('effort menu clears saving state and reports controller failures', async () => {
  const updates = []
  const react = {
    useCallback: callback => callback,
    useSyncExternalStore: (_subscribe, getSnapshot) => getSnapshot(),
    useState: initial => [initial, value => updates.push(value)],
    useRef: initial => ({ current: initial }),
    useLayoutEffect: () => {},
    createElement: (type, props, ...children) => ({ type, props, children }),
  }
  const pane = loadPlugin(react).__test.EffortMenuPane
  const model = { id: 'deepseek-a', name: 'DeepSeek A', reasoning: {
    defaultEffort: 'low', efforts: [{ id: 'low', name: 'Low' }, { id: 'max', name: 'Max' }],
  } }
  const state = { current: { provider: 'p', model: model.id, reasoningEffort: 'low' }, groups: [{ id: 'p', models: [model] }] }
  for (const [controller, message] of [
    [{ select() { throw new Error('synchronous failure') } }, 'synchronous failure'],
    [undefined, '会话模型目录不可用'],
    [{ select: async () => ({ ok: false, error: { message: 'rejected' } }) }, 'rejected'],
  ]) {
    updates.length = 0
    const failures = []
    let dismissed = false
    const tree = pane({
      directory: { getSnapshot: () => state, subscribe: () => () => {} },
      directoryController: controller,
      reportFailure: error => failures.push(error),
      dismiss: () => { dismissed = true },
    })
    tree.children[0].find(row => row.children[0] === 'Max').props.onClick()
    await new Promise(resolve => setImmediate(resolve))
    assert.deepEqual(failures, [message])
    assert.equal(dismissed, false)
    assert.deepEqual(updates, controller ? ['max', null] : [])
  }
})

test('pending Tab confirmation keeps the selected row focusable and allows retry after rejection', async () => {
  const model = { id: 'a', reasoning: { defaultEffort: 'low', efforts: [{ id: 'off' }, { id: 'low' }] } }
  const state = { current: { provider: 'p', model: 'a', reasoningEffort: 'low' }, groups: [{ id: 'p', models: [model] }] }
  let resolveSelection
  let savingLevel = null
  let dismissed = 0
  const requests = []
  const failures = []
  const react = {
    useCallback: callback => callback,
    useSyncExternalStore: (_subscribe, getSnapshot) => getSnapshot(),
    useState: () => [savingLevel, value => { savingLevel = value }],
    useRef: initial => ({ current: initial }),
    useLayoutEffect: () => {},
    createElement: (type, props, ...children) => ({ type, props, children }),
  }
  const pane = loadPlugin(react).__test.EffortMenuPane
  const render = () => pane({
    directory: { getSnapshot: () => state },
    directoryController: { select: selection => new Promise(resolve => {
      requests.push(selection.reasoningEffort)
      resolveSelection = resolve
    }) },
    locked: savingLevel !== null,
    reportFailure: message => failures.push(message),
    dismiss: () => { dismissed++ },
  }).children[0]
  const tab = { key: 'Tab', preventDefault() {}, stopPropagation() {} }
  render()[0].props.onKeyDown(tab)
  const [off, low] = render()
  assert.equal(off.props.disabled, false)
  assert.equal(off.props['aria-disabled'], true)
  assert.equal(low.props.disabled, true)
  off.props.onKeyDown(tab)
  off.props.onClick()
  assert.deepEqual(requests, ['off'])
  resolveSelection({ ok: false, error: { code: 'UNSUPPORTED_REASONING_EFFORT' } })
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(dismissed, 0)
  assert.equal(failures.length, 1)
  assert.equal(render()[1].props['aria-checked'], true)
  render()[0].props.onKeyDown(tab)
  resolveSelection({ ok: true })
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(requests, ['off', 'off'])
  assert.equal(dismissed, 1)
})

test('failed pane registration leaves the native menu available', () => {
  const registered = []
  const oldWarn = console.warn
  console.warn = () => {}
  try {
    plugin.apply({
      slots: {
        inject: (_name, callback) => callback(),
        register(options) {
          if (options.name === 'conversation.input.model.pane') throw new Error('occupied')
          registered.push(options.name)
          return () => {}
        },
      },
    })
    assert.ok(!registered.includes('conversation.input.model.options'))
    assert.ok(registered.includes('conversation.input.model.label'))
  } finally {
    console.warn = oldWarn
  }
})

test('failed options registration releases the pane and keeps the label available', () => {
  const registered = []
  const removed = []
  const warnings = []
  const previousWarn = console.warn
  console.warn = (...args) => warnings.push(args)
  try {
    let removePane
    plugin.apply({
      slots: {
        inject(name, callback) {
          if (name === 'conversation.input.model.options') throw new Error('occupied')
          const dispose = callback()
          if (name === 'conversation.input.model.pane') removePane = dispose
          return dispose
        },
        register(options) {
          registered.push(options.name)
          return () => removed.push(options.name)
        },
      },
    })
    assert.ok(registered.includes('conversation.input.model.pane'))
    assert.ok(registered.includes('conversation.input.model.label'))
    assert.equal(warnings.length, 2)
    removePane()
    assert.deepEqual(removed, ['conversation.input.model.pane', 'conversation.input.model.pane'])
  } finally {
    console.warn = previousWarn
  }
})

test('fallback ranks unordered declarations and hides invalid live efforts', () => {
  assert.equal(api.downgradeEffort(['medium', 'low', 'high'], 'unknown'), 'low')
  assert.equal(api.downgradeEffort(['high', 'medium'], 'low'), 'medium')
  assert.equal(api.downgradeEffort(['custom-a', 'custom-b'], 'unknown'), 'custom-a')
  for (const effort of ['off', 'medium', 'unknown']) {
    const state = { current: { ...deepSeekMaxState.current, reasoningEffort: effort } }
    assert.equal(api.resolveReasoningLevel(deepSeekModel, state, 'deepseek-account', deepSeekModel.id), '')
  }
})

test('requests retain the adapter declared IDs for every provider', () => {
  const model = { id: 'deepseek-v4', reasoning: { efforts: [{ id: 'HIGH' }, { id: 'high-v2' }] } }
  const selection = { provider: 'third-party', model: model.id }
  assert.equal(api.selectionWithEffort(selection, model, 'high').reasoningEffort, 'HIGH')
  const other = { id: 'other', reasoning: { efforts: [{ id: 'HIGH' }] } }
  assert.equal(api.selectionWithEffort({ provider: 'p', model: 'other' }, other, 'high').reasoningEffort, 'HIGH')
})

test('detached select preserves an explicit supported target effort', async () => {
  const models = ['a', 'b'].map(id => ({ id, reasoning: { efforts: ['low', 'high'].map(id => ({ id })) } }))
  const state = { current: { provider: 'p', model: 'a', reasoningEffort: 'high' }, groups: [{ id: 'p', models }] }
  let received
  const directory = {
    store: { getSnapshot: () => state },
    select(selection) {
      assert.equal(this, directory)
      received = selection
      return { ok: true }
    },
  }
  const preserver = api.createEffortSwitcher()
  try {
    preserver.attach(directory, 'detached')
    const select = directory.select
    await select({ provider: 'p', model: 'b', reasoningEffort: 'low' })
    assert.equal(received.reasoningEffort, 'low')
  } finally { preserver.dispose() }
})

test('unmounted or superseded effort panes ignore late results', async () => {
  const model = { id: 'a', reasoning: { efforts: ['low', 'high', 'max'].map(id => ({ id })) } }
  const state = { current: { provider: 'p', model: 'a', reasoningEffort: 'low' }, groups: [{ id: 'p', models: [model] }] }
  for (const mode of ['unmount', 'supersede']) {
    const pending = []
    const directory = {
      store: { getSnapshot: () => state },
      select: selection => new Promise(resolve => pending.push({ selection, resolve })),
    }
    const preserver = api.createEffortSwitcher()
    preserver.attach(directory)
    let cleanup
    const updates = []
    const react = {
      useCallback: callback => callback,
      useSyncExternalStore: (_subscribe, getSnapshot) => getSnapshot(),
      useState: initial => [initial, value => updates.push(value)],
      useRef: initial => ({ current: initial }),
      useLayoutEffect: callback => { cleanup = callback() },
      createElement: (type, props, ...children) => ({ type, props, children }),
    }
    let dismissed = 0
    const failures = []
    try {
      const pane = loadPlugin(react).__test.EffortMenuPane
      const tree = pane({
        directory: directory.store, directoryController: directory, getEffortRevision: () => preserver.revision(directory),
        dismiss: () => dismissed++, reportFailure: message => failures.push(message),
      })
      tree.children[0].find(row => row.children[0] === 'Max').props.onClick()
      if (mode === 'unmount') cleanup()
      else {
        const newer = directory.select({ provider: 'p', model: 'a', reasoningEffort: 'high' })
        pending[1].resolve({ ok: true })
        await newer
      }
      pending[0].resolve({ ok: true })
      await new Promise(resolve => setImmediate(resolve))
      assert.equal(dismissed, 0)
      assert.deepEqual(failures, [])
      assert.deepEqual(updates, mode === 'unmount' ? ['max'] : ['max', null])
      if (mode !== 'unmount') cleanup()
    } finally { preserver.dispose() }
  }
})

test('switching never reads or writes local storage and production hides test exports', async () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  let accesses = 0
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { accesses++; throw new Error('unexpected storage access') } })
  const model = { id: 'a', reasoning: { efforts: [{ id: 'low' }, { id: 'max' }] } }
  const state = { current: { provider: 'p', model: 'a', reasoningEffort: 'max' }, groups: [{ id: 'p', models: [model] }] }
  const directory = { store: { getSnapshot: () => state }, select: async () => ({ ok: true }) }
  const switcher = api.createEffortSwitcher()
  try {
    switcher.attach(directory)
    await directory.select({ provider: 'p', model: 'a', reasoningEffort: 'low' })
    assert.equal(accesses, 0)
    assert.equal(loadPlugin({}, false).__test, undefined)
  } finally {
    switcher.dispose()
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor)
    else delete globalThis.localStorage
  }
})

test('plugin messages use the host locale and fall back safely', () => {
  const english = { resolveText: value => value.en }
  const chinese = { resolveText: value => value.zh }
  assert.equal(api.translateMessage(english, 'effort'), 'Reasoning effort')
  assert.equal(api.translateMessage(chinese, 'teamOn'), '智能体团队协作：已开启')
  assert.equal(api.translateMessage({ resolveText() { throw new Error('unavailable') } }, 'defaultEffort'), 'Default')
  assert.equal(api.translateMessage(english, 'constructor'), '')
  assert.equal(api.translateMessage(english, 'toString'), '')
})

test('catalogModel, matchesId, rootTeamForChild and test-mode flag handle hostile inputs', () => {
  assert.equal(api.catalogModel({ groups: [null, { id: 'p', models: [null, { id: 'm' }] }] }, { provider: 'p', model: 'm' }).id, 'm')
  assert.equal(api.catalogModel({ groups: [undefined] }, { provider: 'p', model: 'm' }), null)
  assert.equal(api.matchesId(undefined, 'undefined'), false)
  assert.equal(api.matchesId(null, 'null'), false)
  assert.equal(api.matchesId(Symbol('x'), 'x'), false)
  assert.equal(api.matchesId('p', 'p'), true)
  const state = { byId: {}, projectionsBySession: {} }
  assert.equal(api.rootTeamForChild(state, '__proto__', true), null)
  assert.equal(api.rootTeamForChild(state, 'constructor', true), null)
  assert.equal(api.rootTeamForChild(state, 'toString', false), undefined)
  assert.equal(loadPlugin({}, 1).__test, undefined)
})

test('effort switcher preserves enumerable descriptor and hideNativeEffortRow handles detached busy menu', () => {
  const directory = { store: { getSnapshot: () => null }, select: async () => ({ ok: true }) }
  const switcher = api.createEffortSwitcher()
  switcher.attach(directory)
  try {
    assert.equal(Object.getOwnPropertyDescriptor(directory, 'select').enumerable, true)
  } finally { switcher.dispose() }

  class ProtoDirectory {
    constructor() { this.store = { getSnapshot: () => null } }
    async select() { return { ok: true } }
  }
  const protoDir = new ProtoDirectory()
  const protoSwitcher = api.createEffortSwitcher()
  protoSwitcher.attach(protoDir)
  try {
    assert.equal(Object.getOwnPropertyDescriptor(protoDir, 'select').enumerable, false)
  } finally { protoSwitcher.dispose() }

  const previous = globalThis.MutationObserver
  const observers = []
  class Observer {
    constructor(callback) { this.callback = callback; observers.push(this) }
    observe() {}
    disconnect() { this.disconnected = true }
  }
  const attrs = new Map()
  const row = {
    disabled: false, firstElementChild: { textContent: '推理等级' },
    getAttribute: key => attrs.get(key) ?? null,
    setAttribute: (key, value) => attrs.set(key, value),
    removeAttribute: key => attrs.delete(key),
  }
  const busy = 'true'
  const menu = { isConnected: true, querySelectorAll: () => [row], getAttribute: () => busy }
  globalThis.MutationObserver = Observer
  try {
    const restore = api.hideNativeEffortRow({ closest: () => menu }, () => '推理等级')
    restore()
    assert.equal(observers[1].disconnected, undefined)
    menu.isConnected = false
    observers[1].callback()
    assert.equal(observers[1].disconnected, true)
    assert.equal(row.disabled, true)
  } finally {
    if (previous === undefined) delete globalThis.MutationObserver
    else globalThis.MutationObserver = previous
  }
})

test('account provider name refreshes dynamically and teardown runs all disposers even if one throws', () => {
  let lang = '中文账号'
  const disposers = []
  const removed = []
  const oldWarn = console.warn
  console.warn = () => {}
  try {
    const ctx = {
      locale: { bind: () => () => lang, resolveText: v => v.zh },
      modelDirectories: { directoryFor: () => ({ store: { getSnapshot: () => null, subscribe: () => () => {} } }) },
      slots: {
        inject(name, cb) {
          const d = cb()
          if (name === 'conversation.input.model.pane') disposers.push(d)
          return d
        },
        register(options) {
          if (options.id === 'dsh-model-info.picker') {
            return () => { removed.push('picker-item'); throw new Error('boom') }
          }
          if (options.id === 'dsh-model-info') {
            const face = options.inject('s')
            const first = face.accountProviderName
            const dynamicFirst = face.getAccountProviderName()
            lang = 'English Account'
            const dynamicSecond = face.getAccountProviderName()
            const second = options.inject('s').accountProviderName
            assert.equal(first, '中文账号')
            assert.equal(dynamicFirst, '中文账号')
            assert.equal(dynamicSecond, 'English Account')
            assert.equal(second, 'English Account')
          }
          return () => removed.push(options.key || options.id)
        },
      },
    }
    plugin.apply(ctx)
    assert.doesNotThrow(() => disposers[0]())
    assert.deepEqual(removed, ['picker-item', 'dsh-model-info-picker', 'dsh-model-info.effort', 'dsh-model-info-effort'])
  } finally {
    console.warn = oldWarn
  }
})
