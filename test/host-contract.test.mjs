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
  const model = { id: 'deepseek-v4', reasoning: { efforts: [{ id: 'low' }, { id: 'high' }, { id: 'max' }] } }
  const other = { id: 'other', reasoning: { efforts: [{ id: 'low' }, { id: 'high' }] } }
  let state = {
    current: { provider: 'third-party', model: 'other', reasoningEffort: 'high' },
    groups: [{ id: 'third-party', models: [model, other] }],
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
    assert.deepEqual(rows.map(row => row.children[0]), ['Low', 'High', 'Max'])
    assert.ok(rows.every(row => !row.props.disabled))
    rows[2].props.onClick()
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
  } finally {
    for (const dispose of disposers.reverse()) dispose()
    for (const dispose of effects.reverse()) dispose()
  }
})
