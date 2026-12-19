import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import test from 'node:test'

function createHarness(windowOptions = {}, globals = {}) {
  const slots = []
  const cleanups = []
  let cursor = 0
  let first = true
  const react = {
    useCallback: fn => fn,
    useSyncExternalStore: (_subscribe, getSnapshot) => getSnapshot(),
    useState(initial) {
      const index = cursor++
      if (!(index in slots)) slots[index] = typeof initial === 'function' ? initial() : initial
      return [slots[index], value => { slots[index] = value }]
    },
    useRef(initial) {
      const index = cursor++
      if (!(index in slots)) slots[index] = { current: initial }
      return slots[index]
    },
    useLayoutEffect(effect) {
      if (first) {
        const cleanup = effect()
        if (cleanup) cleanups.push(cleanup)
      }
    },
    createElement: (type, props, ...children) => ({ type, props: props || {}, children }),
  }
  let entry
  const source = readFileSync(new URL('../client.js', import.meta.url), 'utf8')
  runInNewContext(source, { window: {
    ...windowOptions,
    __DSH_MODEL_INFO_TEST__: true,
    __ModuleLoader__: { load: value => { entry = value } },
  }, console, Promise, ...globals })
  const api = entry.factory(name => name === 'react' ? react : {}).__test
  return {
    api,
    render(props) {
      cursor = 0
      const tree = api.ModelPickerPane(props)
      first = false
      return tree
    },
    unmount() { for (const cleanup of cleanups) cleanup() },
  }
}

function nodes(tree, predicate) {
  if (Array.isArray(tree)) return tree.flatMap(child => nodes(child, predicate))
  if (!tree || typeof tree !== 'object') return []
  return [...(predicate(tree) ? [tree] : []), ...nodes(tree.children || [], predicate)]
}

const groups = [
  { id: 'zto', name: 'ZTO', models: [{ id: 'shared', name: 'Flash' }, { id: 'mini', name: 'Mini' }] },
  { id: 'deepseek-account', name: 'Account', models: [{ id: 'shared', name: 'Flash', badge: '1214' }] },
  { id: 'empty', name: 'Empty', models: [] },
]

test('catalog search keeps provider identity and host ordering', () => {
  const { api } = createHarness()
  const ordered = api.pickerGroups({ groups }, 'DeepSeek 账号')
  assert.deepEqual(Array.from(ordered, g => g.id), ['deepseek-account', 'zto'])
  assert.equal(ordered[0].name, 'DeepSeek 账号')
  assert.equal(groups[1].name, 'Account')
  assert.deepEqual(Array.from(api.pickerModels(ordered, 'flash'), x => x.group.id), ['deepseek-account', 'zto'])
  assert.deepEqual(Array.from(api.pickerModels(ordered, 'zto shared'), x => x.group.id), ['zto'])
  assert.deepEqual(Array.from(api.pickerModels(ordered, 'mini', 'deepseek-account')), [])
  assert.deepEqual(Array.from(api.pickerModels(ordered, 'MINI', 'zto'), x => x.model.id), ['mini'])
})

test('CLI filtering covers local agents, named profiles and legacy CLI defaults', () => {
  const { api } = createHarness()
  const cliGroups = [
    { id: 'local-antigravity', name: 'Antigravity', models: [{ id: 'neon', name: 'Neon' }] },
    { id: 'local-codex-cli@work', name: 'Work', models: [{ id: 'model' }] },
    { id: 'local-acp-custom', name: 'Custom', models: [{ id: 'model' }] },
    { id: 'legacy', name: 'Legacy', models: [{ id: 'default', name: 'CLI default' }] },
  ]
  const mixed = { id: 'custom-api', name: 'Custom API', models: [{ id: 'default', name: 'CLI default' }, { id: 'actual' }] }
  const state = { groups: [...groups, mixed, ...cliGroups] }
  const hidden = api.pickerGroups(state, 'Account', false)
  assert.deepEqual(Array.from(hidden, group => group.id), ['deepseek-account', 'zto', 'custom-api'])
  assert.equal(api.pickerModels(hidden, 'neon').length, 0)
  const shown = api.pickerGroups(state, 'Account', true)
  assert.deepEqual(Array.from(shown, group => group.id), ['deepseek-account', 'zto', 'custom-api', ...cliGroups.map(group => group.id)])
})

test('CLI preference ignores storage clears but accepts explicit changes', () => {
  let listener
  let stored = 'true'
  const harness = createHarness({
    localStorage: { getItem: () => stored, setItem: (_key, value) => { stored = value } },
    addEventListener: (_type, callback) => { listener = callback },
    removeEventListener: (_type, callback) => { if (listener === callback) listener = undefined },
  })
  const props = {
    directory: { getSnapshot: () => ({ groups, status: 'ready' }) },
    dismiss: assert.fail, reportFailure: assert.fail,
  }
  const checked = () => nodes(harness.render(props), node => node.props['data-picker-show-cli'] === '')[0].props.checked
  assert.equal(checked(), true)
  stored = null
  listener({ key: null, newValue: null })
  assert.equal(checked(), true)
  listener({ key: 'dsh-model-info.show-cli', newValue: null })
  assert.equal(checked(), true)
  listener({ key: 'dsh-model-info.show-cli', newValue: 'false' })
  assert.equal(checked(), false)
  listener({ key: 'unrelated', newValue: 'true' })
  assert.equal(checked(), false)
  harness.unmount()
  assert.equal(listener, undefined)
})

test('native picker keeps one menu host and transfers it after an anchor is removed', () => {
  const { api } = createHarness()
  const menu = {
    children: [],
    ownerDocument: { createElement: () => ({ setAttribute() {} }) },
    appendChild(element) { element.parentNode = this; this.children.push(element) },
    removeChild(element) { this.children.splice(this.children.indexOf(element), 1); element.parentNode = null },
  }
  const first = []
  const second = []
  const third = []
  const offFirst = api.registerNativePicker(menu, target => first.push(target))
  const offSecond = api.registerNativePicker(menu, target => second.push(target))
  const offThird = api.registerNativePicker(menu, target => third.push(target))
  assert.equal(menu.children.length, 1)
  assert.equal(first.length, 1)
  assert.equal(second.length, 0)
  offFirst()
  assert.equal(menu.children.length, 1)
  assert.equal(second[0], first[0])
  offThird()
  assert.equal(third.length, 0)
  offSecond()
  assert.equal(menu.children.length, 0)
  const offReopen = api.registerNativePicker(menu, target => first.push(target))
  assert.notEqual(first[0], first[1])
  offReopen()
  assert.equal(menu.children.length, 0)
})

test('native anchors share a document observer and release it after the last unsubscribe', () => {
  let observer
  class Observer {
    constructor(callback) { this.callback = callback; observer = this }
    observe(root, options) { this.root = root; this.options = options }
    disconnect() { this.disconnected = true }
  }
  const { api } = createHarness({}, { MutationObserver: Observer })
  const document = { documentElement: {} }
  const calls = []
  const offFirst = api.observeNativePickerAnchor(document, () => calls.push('first'))
  const firstObserver = observer
  const offSecond = api.observeNativePickerAnchor(document, () => calls.push('second'))
  assert.equal(observer, firstObserver)
  assert.equal(observer.root, document.documentElement)
  observer.callback([{ type: 'childList', addedNodes: [], removedNodes: [] }])
  assert.deepEqual(calls, [])
  observer.callback([{ type: 'childList', addedNodes: [{ nodeType: 1, matches: () => true }], removedNodes: [] }])
  assert.deepEqual(calls, ['first', 'second'])
  offFirst()
  assert.equal(observer.disconnected, undefined)
  offSecond()
  assert.equal(observer.disconnected, true)
})

test('provider changes, global search, local search and selection use the session directory', async () => {
  const harness = createHarness()
  const calls = []
  let dismissed = 0
  const props = {
    directory: { getSnapshot: () => ({ groups, current: { provider: 'zto', model: 'shared' }, status: 'ready' }) },
    directoryController: { select: async selection => { calls.push(selection); return { ok: true } } },
    dismiss: () => { dismissed++ }, reportFailure: assert.fail,
  }
  const find = (tree, predicate) => nodes(tree, predicate)[0]
  const provider = (tree, id) => find(tree, n => n.type === 'button' && n.props.key === id)
  const input = (tree, key) => find(tree, n => n.type === 'input' && key in n.props)
  let tree = harness.render(props)
  assert.equal(provider(tree, 'zto').props['aria-pressed'], true)
  provider(tree, 'deepseek-account').props.onClick()
  tree = harness.render(props)
  assert.equal(provider(tree, 'deepseek-account').props['aria-pressed'], true)
  assert.equal(calls.length, 0)
  input(tree, 'data-picker-local').props.onChange({ target: { value: 'missing' } })
  tree = harness.render(props)
  assert.ok(nodes(tree, n => n.props.role === 'status').length)
  provider(tree, 'zto').props.onClick()
  tree = harness.render(props)
  assert.equal(input(tree, 'data-picker-local').props.value, '')
  input(tree, 'data-picker-global').props.onChange({ target: { value: 'flash' } })
  tree = harness.render(props)
  const result = find(tree, n => n.type === 'button' && n.props.key === JSON.stringify(['deepseek-account', 'shared']))
  assert.ok(result)
  result.props.onClick()
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(calls[0].provider, 'deepseek-account')
  assert.equal(calls[0].model, 'shared')
  assert.equal(dismissed, 1)
  harness.unmount()
})

test('failed and pending selections do not close the picker or duplicate requests', async () => {
  const harness = createHarness()
  let resolve
  let calls = 0
  const errors = []
  const props = {
    directory: { getSnapshot: () => ({ groups, current: { provider: 'zto', model: 'shared' }, status: 'ready' }) },
    directoryController: { select: () => { calls++; return new Promise(done => { resolve = done }) } },
    dismiss: () => assert.fail('unexpected dismissal'), reportFailure: error => errors.push(error),
  }
  const tree = harness.render(props)
  const row = nodes(tree, n => n.type === 'button' && n.props.key === JSON.stringify(['zto', 'mini']))[0]
  row.props.onClick()
  row.props.onClick()
  assert.equal(calls, 1)
  resolve({ ok: false, error: { message: 'rejected' } })
  await new Promise(done => setImmediate(done))
  assert.deepEqual(errors, ['rejected'])
  harness.unmount()
})

test('current selection closes without a request; locked selections do nothing', () => {
  const harness = createHarness()
  let dismissed = 0
  const props = {
    directory: { getSnapshot: () => ({ groups, current: { provider: 'zto', model: 'shared' }, status: 'ready' }) },
    directoryController: { select: () => assert.fail('unexpected request') },
    dismiss: () => { dismissed++ }, reportFailure: assert.fail,
  }
  const currentRow = tree => nodes(tree, n => n.type === 'button' && n.props.key === JSON.stringify(['zto', 'shared']))[0]
  currentRow(harness.render({ ...props, locked: true })).props.onClick()
  assert.equal(dismissed, 0)
  currentRow(harness.render(props)).props.onClick()
  assert.equal(dismissed, 1)
  harness.unmount()
})

test('late selection results are ignored after the picker unmounts', async () => {
  const harness = createHarness()
  let resolve
  const tree = harness.render({
    directory: { getSnapshot: () => ({ groups, current: { provider: 'zto', model: 'shared' }, status: 'ready' }) },
    directoryController: { select: () => new Promise(done => { resolve = done }) },
    dismiss: () => assert.fail('unexpected dismissal'), reportFailure: assert.fail,
  })
  nodes(tree, n => n.type === 'button' && n.props.key === JSON.stringify(['zto', 'mini']))[0].props.onClick()
  harness.unmount()
  resolve({ ok: true })
  await new Promise(done => setImmediate(done))
})

test('native entry remains available when its label is ambiguous', () => {
  const { api } = createHarness()
  const makeRow = () => ({
    disabled: false, firstElementChild: { textContent: '模型' },
    getAttribute: () => null, setAttribute: () => assert.fail('must not hide'), removeAttribute: () => {},
  })
  const rows = [makeRow(), makeRow()]
  const availability = []
  const cleanup = api.hideNativeEffortRow({ closest: () => ({ querySelectorAll: () => rows }) }, '模型', v => availability.push(v))
  assert.ok(rows.every(row => !row.disabled))
  assert.deepEqual(availability, [])
  cleanup()
})
