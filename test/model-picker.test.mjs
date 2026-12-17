import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import test from 'node:test'

function createHarness() {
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
    __DSH_MODEL_INFO_TEST__: true,
    __ModuleLoader__: { load: value => { entry = value } },
  }, console, Promise })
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
