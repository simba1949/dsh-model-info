import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { runInThisContext } from 'node:vm'
import test from 'node:test'

test('host slots apply only catalog effort IDs', async () => {
  const clientPath = fileURLToPath(new URL('../client.js', import.meta.url))
  let entry
  const react = {
    useCallback: callback => callback,
    useSyncExternalStore: (_subscribe, getSnapshot) => getSnapshot(),
    useState: initial => [initial, () => {}],
    useRef: initial => ({ current: initial }),
    useLayoutEffect: () => {},
    createElement: (type, props, ...children) => ({ type, props, children }),
  }
  const evaluate = runInThisContext('(function(window) {\n' + readFileSync(clientPath, 'utf8') + '\n})', { filename: clientPath })
  evaluate({ __ModuleLoader__: { load: definition => { entry = definition } } })
  const plugin = entry.factory(name => {
    if (name === 'react') return react
    throw new Error('Optional host primitive unavailable')
  })
  const slots = new Map()
  const disposers = []
  const effects = []
  const model = { id: 'deepseek-v4', reasoning: {
    defaultEffort: 'off',
    efforts: [{ id: 'off', name: 'Off' }, { id: 'low' }, { id: 'high' }, { id: 'max' }],
  } }
  const other = { id: 'other', reasoning: { efforts: [{ id: 'low' }, { id: 'high' }] } }
  let state = {
    current: { provider: 'third-party', model: 'other', reasoningEffort: 'high' },
    groups: [{ id: 'third-party', models: [model, other] }, { id: 'deepseek-account', models: [model] }],
  }
  const directory = {
    store: { getSnapshot: () => state, subscribe: () => () => {} },
    async select(selection) {
      const selected = [model, other].find(entry => entry.id === selection.model)
      if (selection.reasoningEffort !== undefined) {
        assert.ok(selected.reasoning.efforts.some(level => level.id === selection.reasoningEffort))
      }
      state = { ...state, current: selection }
      return { ok: true }
    },
  }
  plugin.apply({
    modelDirectories: { directoryFor: id => { assert.equal(id, 'session'); return directory } },
    locale: { bind: () => () => '推理等级', resolveText: value => value.zh },
    effect: setup => effects.push(setup()),
    slots: {
      inject(name, setup) {
        const dispose = setup()
        if (name !== 'conversation.input.model.options' && typeof dispose === 'function') disposers.push(dispose)
        return dispose
      },
      register(options, component) {
        const key = options.key || options.id
        slots.set(key, { options, component })
        return () => slots.delete(key)
      },
    },
  })
  try {
    assert.ok(slots.has('dsh-model-info'))
    assert.ok(slots.has('dsh-model-info.effort'))
    const pane = slots.get('dsh-model-info-effort')
    const props = pane.options.inject('session')
    await directory.select({ provider: 'third-party', model: 'deepseek-v4' })
    assert.equal(state.current.reasoningEffort, 'high')
    const tree = pane.component({ ...props, dismiss() {}, reportFailure: assert.fail })
    const rows = tree.children[0]
    assert.deepEqual(rows.map(row => row.children[0]), ['Off', 'Low', 'High', 'Max'])
    assert.ok(rows.every(row => !row.props.disabled))
    assert.deepEqual(rows.filter(row => row.props.autoFocus).map(row => row.children[0]), ['High'])
    rows[3].props.onClick()
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(state.current.reasoningEffort, 'max')
    await directory.select({ provider: 'third-party', model: 'other' })
    assert.equal(state.current.reasoningEffort, 'high')
    model.reasoning.efforts = [{ id: 'HIGH' }, { id: 'high-v2' }, { id: 'MAX' }]
    await directory.select({ provider: 'third-party', model: 'deepseek-v4' })
    assert.equal(state.current.reasoningEffort, 'HIGH')
    const updatedTree = pane.component({ ...props, dismiss() {}, reportFailure: assert.fail })
    updatedTree.children[0][2].props.onClick()
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(state.current.reasoningEffort, 'MAX')

    model.reasoning.efforts.unshift({ id: 'off', name: 'Off' })
    let dismissed = 0
    const render = () => pane.component({ ...props, dismiss: () => dismissed++, reportFailure: assert.fail }).children[0]
    const off = render()[0]
    const events = []
    const tab = {
      key: 'Tab', preventDefault: () => events.push('prevented'), stopPropagation: () => events.push('stopped'),
    }
    off.props.onKeyDown({ ...tab, shiftKey: true })
    assert.deepEqual(events, [])
    assert.equal(state.current.reasoningEffort, 'MAX')
    off.props.onKeyDown(tab)
    await new Promise(resolve => setImmediate(resolve))
    assert.deepEqual(events, ['prevented', 'stopped'])
    assert.equal(state.current.reasoningEffort, 'off')
    assert.equal(dismissed, 1)
    assert.equal(render()[0].props['aria-checked'], true)

    state.current = { provider: 'third-party', model: model.id }
    assert.equal(render()[0].props['aria-checked'], true)
    assert.equal(render()[0].props.autoFocus, true)

    state.current = { provider: 'deepseek-account', model: model.id }
    assert.equal(render()[0].children[0], 'Off')
    model.reasoning.defaultEffort = 'HIGH'
    assert.ok(render().every(row => row.children[0] !== 'Off'))

    model.reasoning = { efforts: [{ id: 'off', name: 'Off' }] }
    state.current = { provider: 'third-party', model: model.id, reasoningEffort: 'off' }
    const offOnlyRows = render()
    assert.deepEqual(offOnlyRows.map(row => row.children[0]), ['Default', 'Off'])
    offOnlyRows[0].props.onClick()
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(state.current.reasoningEffort, undefined)
  } finally {
    for (const dispose of disposers.reverse()) dispose()
    for (const dispose of effects.reverse()) dispose()
  }
})

test('package manifest targets DeepSeek Harness 0.4.0-rc.2 with consistent version metadata', () => {
  const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(manifest.version, '0.0.8')
  assert.equal(manifest.dsh.version, manifest.version)
  assert.equal(manifest.engines.dsh, '>=0.3.0-rc.2 <0.5.0-0')
  assert.ok(manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-primitives'))
  assert.ok(manifest.dsh.client.external.includes('@deepseek-ai/dsh-client-ui-primitives/client'))
})
