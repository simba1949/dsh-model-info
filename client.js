// DeepSeek Harness client plugin: model labels, reasoning selection and team status.
window.__ModuleLoader__.load({
  id: 'dsh-model-info',
  factory: (require) => {
    const module = { exports: {} }
    const exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })
    const React = require('react')
    let NativeTag = null
    let NativeAgentsIcon = null
    try {
      const primitives = require('@deepseek-ai/dsh-client-ui-primitives/client')
      NativeTag = primitives.Tag
      NativeAgentsIcon = primitives.IconAgentsOutlineRegular
    } catch (_) {}

    const PLUGIN_ID = 'dsh-model-info'
    const SLOT_NAME = 'conversation.input.model.label'
    const STYLE_ID = 'dsh-model-info-style'
    const SEPARATOR = ' · '
    const MESSAGES = {
      effort: { en: 'Reasoning effort', zh: '推理等级' },
      unset: { en: 'Not set', zh: '未设置' },
      unavailable: { en: 'This effort is not configured by the adapter', zh: '当前适配器未配置此等级' },
      noDirectory: { en: 'Session model directory unavailable', zh: '会话模型目录不可用' },
      saveFailed: { en: 'Could not save reasoning effort', zh: '推理等级保存失败' },
      unconfigured: { en: 'The adapter does not configure this effort', zh: '当前模型的适配器未配置此等级' },
      teamOn: { en: 'Agent teamwork: enabled', zh: '智能体团队协作：已开启' },
      teamOff: { en: 'Agent teamwork: disabled', zh: '智能体团队协作：已关闭' },
      teamUnknown: { en: 'Agent teamwork: unavailable', zh: '智能体团队协作：状态未就绪' },
      request: { en: 'Request effort', zh: '当前请求等级' },
    }
    function translateMessage(locale, key) {
      const message = MESSAGES[key]
      if (!message) return ''
      try {
        const resolved = locale && typeof locale.resolveText === 'function'
          ? locale.resolveText({ en: message.en, zh: message.zh, 'zh-CN': message.zh, 'zh-Hans': message.zh }) : ''
        if (typeof resolved === 'string' && resolved) return resolved
      } catch (_) {}
      return message.zh
    }
    function messageFor(translate, key) {
      return typeof translate === 'function' ? translate(key) : translateMessage(null, key)
    }
    const DATE_KEYS = [
      'snapshot_date',
      'snapshotDate',
      'released_at',
      'releasedAt',
      'date',
    ]
    const STYLE_TEXT = [
      '[data-dsh-model-info], [data-dsh-model-info-pending] {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  min-width: 0;',
      '  max-width: 100%;',
      '  overflow: hidden;',
      '  text-overflow: ellipsis;',
      '  white-space: nowrap;',
      '  vertical-align: bottom;',
      '}',
      '[data-dsh-model-info-part="provider"], [data-dsh-model-info-part="model"], [data-dsh-model-info-catalog-name] {',
      '  min-width: 0;',
      '  overflow: hidden;',
      '  text-overflow: ellipsis;',
      '}',
      '[data-dsh-model-info-separator], [data-dsh-model-info-part="date"], [data-dsh-model-info-part="reasoning"] {',
      '  flex: none;',
      '  white-space: pre;',
      '}',
      '[data-dsh-model-info-badge] {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  flex: none;',
      '  margin-inline: 0.15em;',
      '  padding: 0 0.55em;',
      '  border-radius: 999px;',
      '  background: rgba(82, 129, 217, 0.18);',
      '  color: #82adfa;',
      '  font-size: 0.9em;',
      '  line-height: 1.6;',
      '  white-space: nowrap;',
      '}',
      '.dsh-model-info-native-badge {',
      '  flex: none;',
      '}',
      '[data-dsh-model-info-badge-tone="success"] {',
      '  background: rgba(52, 168, 83, 0.16);',
      '  color: #64c982;',
      '}',
      '[data-dsh-model-info-badge-tone="warning"] {',
      '  background: rgba(235, 170, 56, 0.16);',
      '  color: #f0bd61;',
      '}',
      '[data-dsh-model-info-badge-tone="danger"] {',
      '  background: rgba(230, 80, 80, 0.16);',
      '  color: #f07b7b;',
      '}',
      '[data-dsh-model-info-badge-tone="neutral"] {',
      '  background: rgba(150, 160, 175, 0.16);',
      '  color: #b7c0ce;',
      '}',
      '[data-dsh-model-info-catalog-label] {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 0.45em;',
      '  min-width: 0;',
      '  max-width: 100%;',
      '  white-space: nowrap;',
      '}',
      '[data-dsh-model-info-catalog-badge] {',
      '  flex: none;',
      '}',
      '[data-dsh-model-info-team] {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  flex: none;',
      '  margin-inline-start: 8px;',
      '  color: var(--dsw-alias-label-tertiary, #777f8c);',
      '  opacity: 0.7;',
      '}',
      '[data-dsh-model-info-team="on"] {',
      '  color: var(--dsw-alias-state-business-primary, #80aaff);',
      '  opacity: 1;',
      '  filter: drop-shadow(0 0 3px rgba(108, 157, 255, 0.55));',
      '}',
      '[data-dsh-model-info-team="unknown"] {',
      '  opacity: 0.45;',
      '}',
      '[data-dsh-model-info-excluded-option] {',
      '  display: none !important;',
      '}',
      '.dsh-model-info-menu-item, .dsh-model-info-effort-option {',
      '  display: flex; align-items: center; justify-content: space-between;',
      '  width: 100%; padding: 7px 12px; border: 0; border-radius: 8px;',
      '  background: transparent; color: inherit; font: inherit; text-align: start;',
      '  cursor: pointer;',
      '}',
      '.dsh-model-info-menu-item:hover, .dsh-model-info-effort-option:hover,',
      '.dsh-model-info-menu-item:focus-visible, .dsh-model-info-effort-option:focus-visible,',
      '.dsh-model-info-effort-option[aria-checked="true"] { background: var(--dsw-alias-bg-interactive-hover, rgba(128,128,128,.16)); }',
      'button[aria-haspopup="menu"] > span:has([data-dsh-model-info]) + span {',
      '  display: none !important;',
      '}',
    ].join('\n')

    function text(value) {
      return typeof value === 'string' ? value.trim() : ''
    }

    function pad2(number) {
      return number < 10 ? '0' + number : String(number)
    }

    function validMonthDay(year, month, day) {
      if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return ''
      if (year < 1900 || year > 9999 || month < 1 || month > 12 || day < 1 || day > 31) return ''
      const probe = new Date(Date.UTC(year, month - 1, day))
      if (
        probe.getUTCFullYear() !== year
        || probe.getUTCMonth() !== month - 1
        || probe.getUTCDate() !== day
      ) return ''
      return pad2(month) + pad2(day)
    }

    function validMonthDayOnly(month, day) {
      if (!Number.isInteger(month) || !Number.isInteger(day)) return ''
      if (month < 1 || month > 12 || day < 1 || day > 31) return ''
      // 2000 is a leap year, so a real 0229 is accepted while 0230 is not.
      const probe = new Date(Date.UTC(2000, month - 1, day))
      if (probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) return ''
      return pad2(month) + pad2(day)
    }

    /**
     * Convert a real date metadata value to MMdd. Returns '' for invalid data.
     * Date-only ISO strings are read as calendar text, not shifted through the
     * local timezone. Epoch numbers are treated as UTC (seconds or milliseconds).
     */
    function formatSnapshotDate(value) {
      try {
        if (value === undefined || value === null) return ''
        if (value instanceof Date) {
          if (Number.isNaN(value.getTime())) return ''
          return validMonthDay(value.getUTCFullYear(), value.getUTCMonth() + 1, value.getUTCDate())
        }
        if (typeof value === 'number') {
          if (!Number.isFinite(value) || value <= 0) return ''
          const millis = value < 100000000000 ? value * 1000 : value
          const stamp = new Date(millis)
          if (Number.isNaN(stamp.getTime())) return ''
          return validMonthDay(stamp.getUTCFullYear(), stamp.getUTCMonth() + 1, stamp.getUTCDate())
        }
        if (typeof value !== 'string') return ''
        const raw = value.trim()
        if (!raw) return ''

        const iso = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:$|[T\s])/.exec(raw)
        if (iso) return validMonthDay(Number(iso[1]), Number(iso[2]), Number(iso[3]))

        const compact = /^(\d{4})(\d{2})(\d{2})$/.exec(raw)
        if (compact) return validMonthDay(Number(compact[1]), Number(compact[2]), Number(compact[3]))

        const monthDay = /^(\d{2})(\d{2})$/.exec(raw)
        if (monthDay) return validMonthDayOnly(Number(monthDay[1]), Number(monthDay[2]))
        return ''
      } catch (_) {
        return ''
      }
    }

    function dateCandidates(model) {
      if (!model || typeof model !== 'object') return []
      const containers = [model]
      if (model.metadata && typeof model.metadata === 'object') containers.push(model.metadata)
      if (model.meta && typeof model.meta === 'object') containers.push(model.meta)
      const values = []
      for (let c = 0; c < containers.length; c++) {
        for (let k = 0; k < DATE_KEYS.length; k++) values.push(containers[c][DATE_KEYS[k]])
      }
      return values
    }

    /** First valid real metadata date; never reads model.id or model.name. */
    function extractSnapshotDate(model) {
      const values = dateCandidates(model)
      for (let i = 0; i < values.length; i++) {
        const formatted = formatSnapshotDate(values[i])
        if (formatted) return formatted
      }
      return ''
    }

    /**
     * Reasoning level comes only from the live session selection and the real
     * catalog reasoning declaration on the current model. Never from model text.
     */
    function resolveReasoningLevel(model, state, providerId, modelId) {
      try {
        if (!model || typeof model !== 'object' || !state || typeof state !== 'object') return ''
        const current = state.current
        if (!current || typeof current !== 'object') return ''
        if (String(current.provider) !== String(providerId)) return ''
        if (String(current.model) !== String(modelId)) return ''

        const reasoning = model.reasoning
        if (!reasoning || typeof reasoning !== 'object') return ''
        let effortId = current.reasoningEffort
        if (effortId === undefined || effortId === null || effortId === '') effortId = reasoning.defaultEffort
        if (effortId === undefined || effortId === null || effortId === '') return ''
        if (!allowedEffort(current, model, effortId)) return ''

        const efforts = Array.isArray(reasoning.efforts) ? reasoning.efforts : []
        for (let i = 0; i < efforts.length; i++) {
          const effort = efforts[i]
          if (effort && effort.id === effortId) {
            const label = text(effort.name)
            if (label) return label
            break
          }
        }
        // The effort id is itself an adapter-supplied value, not an invented label.
        return typeof effortId === 'string' ? effortId.trim() : ''
      } catch (_) {
        return ''
      }
    }

    function catalogModel(state, selection) {
      if (!state || !selection || !Array.isArray(state.groups)) return null
      const group = state.groups.find(function (entry) { return entry.id === selection.provider })
      return group && Array.isArray(group.models)
        ? group.models.find(function (model) { return model.id === selection.model }) || null
        : null
    }

    function sameModel(left, right) {
      return !!left && !!right && left.provider === right.provider && left.model === right.model
    }

    function effortIsOff(id) {
      return typeof id === 'string' && /^(off|none|disabled)$/i.test(id)
    }

    function effortKind(id) {
      if (typeof id !== 'string') return ''
      const key = id.toLowerCase()
      return /^(low|medium|high|xhigh|max|ultra)$/.test(key) ? key : ''
    }

    function effortId(id) {
      const value = text(id)
      return value && value.length <= 128 && !effortIsOff(value) ? value : ''
    }

    function declaredEfforts(model) {
      const efforts = model && model.reasoning && model.reasoning.efforts
      if (!Array.isArray(efforts) || !efforts.length) return null
      return efforts.filter(function (entry) { return entry && effortId(entry.id) })
    }

    function sameEffort(left, right) {
      return !!left && !!right && (left === right
        || (!!effortKind(left) && effortKind(left) === effortKind(right)))
    }

    function isDeepSeekModel(selection, model) {
      return !!selection && !!model && (selection.provider === 'deepseek-account'
        || selection.provider === 'deepseek-official'
        || /deepseek/i.test(text(model.id)) || /deepseek/i.test(text(model.name)))
    }

    function allowedEffort(selection, model, id) {
      if (!selection || !model || !effortId(id)) return false
      if (isDeepSeekModel(selection, model)) return ['low', 'high', 'max'].indexOf(effortKind(id)) >= 0
      const declared = declaredEfforts(model)
      return declared === null ? !!effortKind(id)
        : declared.some(function (entry) { return sameEffort(entry.id, id) })
    }

    // Rank the supported levels so a missing preference falls back to the lowest.
    function effortRank(id) {
      const ranks = { low: 1, medium: 2, high: 3, xhigh: 4, max: 5, ultra: 6 }
      const kind = effortKind(id)
      return Object.prototype.hasOwnProperty.call(ranks, kind) ? ranks[kind] : null
    }

    function downgradeEffort(levels, wanted) {
      const exact = levels.find(function (id) { return sameEffort(id, wanted) })
      if (exact) return exact
      const ceiling = effortRank(wanted)
      let best = ''
      let bestRank = -1
      if (ceiling !== null) levels.forEach(function (id) {
        const rank = effortRank(id)
        if (rank !== null && rank <= ceiling && rank > bestRank) { best = id; bestRank = rank }
      })
      if (best) return best
      let lowest = ''
      let lowestRank = Infinity
      levels.forEach(function (id) {
        const rank = effortRank(id)
        if (rank !== null && rank < lowestRank) {
          lowest = id
          lowestRank = rank
        }
      })
      return lowest || levels[0] || ''
    }

    function selectionWithEffort(selection, model, currentEffort) {
      if (!selection || !model) return selection
      const levels = policyLevels(selection, model).filter(function (id) { return allowedEffort(selection, model, id) })
      if (!effortId(currentEffort)) {
        const defaultEffort = model.reasoning && model.reasoning.defaultEffort
        currentEffort = allowedEffort(selection, model, defaultEffort) ? defaultEffort : ''
      }
      if (!currentEffort) {
        const withoutSelection = Object.assign({}, selection)
        delete withoutSelection.reasoningEffort
        return withoutSelection
      }
      const chosen = downgradeEffort(levels, currentEffort)
      if (chosen) {
        const requestId = isDeepSeekModel(selection, model) ? effortKind(chosen) : effortRequestId(model, chosen)
        return selectionWithId(selection, requestId)
      }
      const withoutEffort = Object.assign({}, selection)
      delete withoutEffort.reasoningEffort
      return withoutEffort
    }

    function selectionWithId(selection, id) {
      return Object.assign({}, selection, { reasoningEffort: id })
    }

    function effortRequestId(model, id) {
      const declared = declaredEfforts(model)
      const match = declared && declared.find(function (entry) { return sameEffort(entry.id, id) })
      return match ? match.id : id
    }

    // Use the current host selection as the only source for a model switch.
    function createEffortSwitcher() {
      const patches = new WeakMap()
      const records = new Set()
      let active = true
      const weak = typeof WeakRef === 'function'

      function attach(directory) {
        if (!active || !directory || typeof directory.select !== 'function' || patches.has(directory)) return
        const original = directory.select
        const descriptor = Object.getOwnPropertyDescriptor(directory, 'select')
        const record = { directory: weak ? new WeakRef(directory) : { deref: function () { return directory } }, revision: 0 }
        function selectWithEffort(selection) {
          record.revision++
          if (!active || !selection) return original.apply(directory, arguments)
          let snapshot
          try { snapshot = directory.store.getSnapshot() } catch (_) { return original.apply(directory, arguments) }
          const previous = snapshot && snapshot.current
          const previousModel = catalogModel(snapshot, previous)
          const targetModel = catalogModel(snapshot, selection)
          const args = Array.prototype.slice.call(arguments)
          if (previous && !sameModel(previous, selection) && targetModel) {
            let currentEffort = previous.reasoningEffort
            if (currentEffort === undefined || currentEffort === null || currentEffort === '') {
              currentEffort = previousModel && previousModel.reasoning && previousModel.reasoning.defaultEffort
            }
            args[0] = selectionWithEffort(selection, targetModel, currentEffort)
          } else if (targetModel && selection.reasoningEffort !== undefined
            && !allowedEffort(selection, targetModel, selection.reasoningEffort)) {
            const fallback = previous && previous.reasoningEffort
            args[0] = selectionWithEffort(selection, targetModel, fallback)
          }
          return original.apply(directory, args)
        }
        record.wrapper = selectWithEffort
        record.descriptor = descriptor
        try {
          Object.defineProperty(directory, 'select', { value: selectWithEffort, configurable: true, writable: true })
        } catch (error) {
          try { console.warn('[dsh-model-info] 无法调整推理等级：', error) } catch (_) {}
          return
        }
        patches.set(directory, record)
        records.forEach(function (entry) { if (!entry.deref()) records.delete(entry) })
        records.add(weak ? new WeakRef(record) : { deref: function () { return record } })
      }

      function revision(directory) {
        const record = directory && patches.get(directory)
        return record ? record.revision : 0
      }

      function dispose() {
        active = false
        records.forEach(function (entry) {
          const record = entry.deref()
          if (!record) return
          const directory = record.directory.deref()
          if (!directory || directory.select !== record.wrapper) return
          try {
            if (record.descriptor) Object.defineProperty(directory, 'select', record.descriptor)
            else delete directory.select
          } catch (_) {}
        })
        records.clear()
      }
      return { attach: attach, revision: revision, dispose: dispose }
    }

    // Hide the native row only while the replacement is mounted.
    function hideNativeEffortRow(replacement, getLabel) {
      const menu = replacement && replacement.closest('[data-model-menu]')
      if (!menu) return function () {}
      let hidden = null
      function restore() {
        if (!hidden) return
        const row = hidden.row
        const disabled = hidden.disabled
        if (hidden.marker === null) row.removeAttribute('data-dsh-model-info-excluded-option')
        else row.setAttribute('data-dsh-model-info-excluded-option', hidden.marker)
        hidden = null
        if (!disabled && menu.getAttribute && menu.getAttribute('aria-busy') === 'true'
          && typeof MutationObserver === 'function') {
          const onIdle = new MutationObserver(function () {
            if (menu.getAttribute('aria-busy') !== 'true') {
              row.disabled = false
              onIdle.disconnect()
            }
          })
          onIdle.observe(menu, { attributes: true, attributeFilter: ['aria-busy'] })
        } else row.disabled = disabled
      }
      function refresh() {
        let label = ''
        try { label = typeof getLabel === 'function' ? getLabel() : getLabel } catch (_) {}
        const rows = Array.from(menu.querySelectorAll('button[role="menuitem"]:not([data-model-menu-pane])'))
        const row = label && rows.find(function (item) {
          return item.firstElementChild && text(item.firstElementChild.textContent) === label
        })
        if (hidden && hidden.row !== row) restore()
        if (!row) return
        if (!hidden) {
          hidden = { row: row, marker: row.getAttribute('data-dsh-model-info-excluded-option'), disabled: row.disabled }
          row.setAttribute('data-dsh-model-info-excluded-option', '')
        }
        if (!row.disabled) row.disabled = true
      }
      refresh()
      const observer = typeof MutationObserver === 'function' ? new MutationObserver(refresh) : null
      if (observer) observer.observe(menu, {
        childList: true, subtree: true, characterData: true, attributes: true,
        attributeFilter: ['disabled', 'aria-busy'],
      })
      return function () {
        if (observer) observer.disconnect()
        restore()
      }
    }

    function policyLevels(selection, model) {
      if (isDeepSeekModel(selection, model)) return ['low', 'high', 'max']
      const declared = declaredEfforts(model)
      if (declared !== null) return declared.map(function (entry) { return entry.id })
      return ['low', 'medium', 'high', 'xhigh', 'max', 'ultra']
    }

    function levelName(id, model) {
      const declared = declaredEfforts(model)
      const entry = declared && declared.find(function (item) { return sameEffort(item.id, id) })
      if (entry && text(entry.name)) return text(entry.name)
      const kind = effortKind(id)
      return kind ? kind.charAt(0).toUpperCase() + kind.slice(1) : text(id)
    }

    function modelEffortContext(state) {
      const selection = state && state.current
      const model = catalogModel(state, selection)
      return { selection: selection, model: model, levels: selection && model ? policyLevels(selection, model) : [] }
    }

    function effectivePolicyEffort(state) {
      const context = modelEffortContext(state)
      if (!context.levels.length) return ''
      const declared = declaredEfforts(context.model)
      const current = context.selection.reasoningEffort
        || (context.model.reasoning && context.model.reasoning.defaultEffort)
      if (declared === null) {
        return context.levels.find(function (id) { return sameEffort(id, current) }) || ''
      }
      const active = context.levels.find(function (id) {
        return sameEffort(id, current) && allowedEffort(context.selection, context.model, id)
      })
      if (active) return active
      return ''
    }

    function effortApplication(state, wanted) {
      const context = modelEffortContext(state)
      if (isDeepSeekModel(context.selection, context.model)) {
        return allowedEffort(context.selection, context.model, wanted) ? effortKind(wanted) : ''
      }
      if (declaredEfforts(context.model) === null) {
        return allowedEffort(context.selection, context.model, wanted) ? wanted : ''
      }
      const reasoning = context.model && context.model.reasoning
      const efforts = reasoning && Array.isArray(reasoning.efforts) ? reasoning.efforts : []
      const available = efforts.map(function (entry) { return entry && text(entry.id) })
        .filter(function (id) { return allowedEffort(context.selection, context.model, id) })
      const matching = available.find(function (id) { return sameEffort(id, wanted) })
      return matching || ''
    }

    function EffortMenuItem(props) {
      const state = useDirectoryState(props.directory)
      const row = React.useRef(null)
      const getLabel = props.nativeEffortMenuLabel
      const level = effectivePolicyEffort(state)
      const context = modelEffortContext(state)
      const visible = !!context.model
      React.useLayoutEffect(function () {
        if (visible) return hideNativeEffortRow(row.current, getLabel)
      }, [visible, getLabel])
      if (!visible) return null
      return React.createElement('button', {
        ref: row, type: 'button', role: 'menuitem', disabled: props.locked || !context.levels.length,
        'data-model-menu-pane': 'dsh-model-info-effort',
        className: 'dsh-model-info-menu-item',
        onClick: function () { props.openPane({ key: 'dsh-model-info-effort', title: messageFor(props.translate, 'effort') }) },
      }, React.createElement('span', null, messageFor(props.translate, 'effort')),
      React.createElement('span', null, (levelName(level, modelEffortContext(state).model) || messageFor(props.translate, 'unset')) + ' ›'))
    }

    function EffortMenuPane(props) {
      const state = useDirectoryState(props.directory)
      const context = modelEffortContext(state)
      const selected = effectivePolicyEffort(state)
      const savingPair = React.useState(false)
      const saving = savingPair[0]
      const setSaving = savingPair[1]
      const mounted = React.useRef(true)
      React.useLayoutEffect(function () {
        mounted.current = true
        return function () { mounted.current = false }
      }, [])
      const choose = function (level) {
        if (props.locked || saving || !context.selection) return
        const actual = effortApplication(state, level)
        if (!actual) {
          props.reportFailure(messageFor(props.translate, 'unconfigured') + ': ' + levelName(level, context.model))
          return
        }
        if (sameEffort(actual, selected)) {
          props.dismiss()
          return
        }
        if (!props.directoryController || typeof props.directoryController.select !== 'function') {
          props.reportFailure(messageFor(props.translate, 'noDirectory'))
          return
        }
        setSaving(true)
        let result
        try { result = props.directoryController.select(selectionWithId(context.selection, actual)) }
        catch (error) { result = Promise.reject(error) }
        const revision = props.getEffortRevision ? props.getEffortRevision() : 0
        const isCurrent = function () {
          return mounted.current && (!props.getEffortRevision || props.getEffortRevision() === revision)
        }
        Promise.resolve(result).then(function (outcome) {
          if (!isCurrent()) return
          if (!outcome || !outcome.ok) {
            props.reportFailure(outcome && outcome.error ? outcome.error.message : messageFor(props.translate, 'saveFailed'))
            return
          }
          props.dismiss()
        }).catch(function (error) {
          if (isCurrent()) props.reportFailure(error && error.message ? error.message : messageFor(props.translate, 'saveFailed'))
        }).finally(function () {
          if (mounted.current) setSaving(false)
        })
      }
      const rows = context.levels.map(function (level) {
        const unavailable = !effortApplication(state, level)
        return React.createElement('button', {
          key: level, type: 'button', role: 'menuitemradio', 'aria-checked': sameEffort(selected, level),
          disabled: props.locked || saving || unavailable,
          title: unavailable ? messageFor(props.translate, 'unavailable') : undefined,
          className: 'dsh-model-info-effort-option', onClick: function () { choose(level) },
        }, levelName(level, context.model))
      })
      return React.createElement('div', { 'data-dsh-model-info-effort-pane': '' }, rows)
    }

    function displayModelName(model) {
      if (!model || typeof model !== 'object') return ''
      return text(model.name) || text(model.display_name) || text(model.displayName) || text(model.id)
    }

    function displayLocalizedText(value) {
      if (typeof value === 'string') return text(value)
      return value && typeof value === 'object' ? text(value.en) : ''
    }

    /** Preserve the catalog badge as supplied; it is never inferred as a date. */
    function displayModelBadge(model, resolveBadgeText) {
      if (!model || typeof model !== 'object') return ''
      const badge = model.badge
      if (typeof badge === 'string') return text(badge)
      if (!badge || typeof badge !== 'object' || Array.isArray(badge)) return ''
      if (typeof resolveBadgeText === 'function') {
        try {
          const resolved = resolveBadgeText(badge.text)
          if (typeof resolved === 'string') return text(resolved)
        } catch (_) {}
      }
      return displayLocalizedText(badge.text)
    }

    function displayModelBadgeTone(model) {
      if (!model || typeof model !== 'object') return ''
      const badge = model.badge
      return badge && typeof badge === 'object' && !Array.isArray(badge)
        ? text(badge.tone)
        : ''
    }

    function displayProviderName(provider) {
      if (!provider || typeof provider !== 'object') return ''
      return text(provider.name) || text(provider.id)
    }

    function buildModelInfo(provider, model, state, resolveBadgeText) {
      const providerId = provider && provider.id !== undefined ? provider.id : ''
      const modelId = model && model.id !== undefined ? model.id : ''
      const parts = {
        provider: displayProviderName(provider),
        model: displayModelName(model),
        date: extractSnapshotDate(model),
        reasoning: resolveReasoningLevel(model, state, providerId, modelId),
      }
      const badge = displayModelBadge(model, resolveBadgeText)
      if (badge) {
        parts.badge = badge
        const tone = displayModelBadgeTone(model)
        if (tone) parts.badgeTone = tone
      }
      const items = orderedModelInfoEntries(parts)
      return { text: items.map(function (item) { return item.value }).join(SEPARATOR), parts: parts }
    }

    function safeBuildModelInfo(provider, model, state, resolveBadgeText) {
      try {
        return buildModelInfo(provider, model, state, resolveBadgeText)
      } catch (_) {
        return { text: '', parts: { provider: '', model: '', date: '', reasoning: '' } }
      }
    }

    function menuLabel(model) {
      const name = displayModelName(model)
      return name
    }

    function badgeElement(badge, tone) {
      if (!badge) return null
      if (NativeTag) {
        return React.createElement(NativeTag, {
          key: 'badge', tone: tone || 'neutral', className: 'dsh-model-info-native-badge',
        }, badge)
      }
      const attrs = { key: 'badge', 'data-dsh-model-info-badge': '' }
      attrs['data-dsh-model-info-badge-tone'] = tone || 'neutral'
      return React.createElement('span', attrs, badge)
    }

    function orderedModelInfoEntries(parts) {
      const entries = []
      if (parts.provider) entries.push({ kind: 'provider', value: parts.provider })
      if (parts.badge) entries.push({ kind: 'badge', value: parts.badge, tone: parts.badgeTone })
      if (parts.model) entries.push({ kind: 'model', value: parts.model })
      if (parts.date && parts.date !== parts.badge) entries.push({ kind: 'date', value: parts.date })
      if (parts.reasoning) entries.push({ kind: 'reasoning', value: parts.reasoning })
      return entries
    }

    function modelInfoChildren(parts) {
      const entries = orderedModelInfoEntries(parts)
      const children = []
      for (let i = 0; i < entries.length; i++) {
        if (i > 0) children.push(React.createElement('span', {
          key: 'separator-' + i, 'data-dsh-model-info-separator': '',
        }, SEPARATOR))
        children.push(entries[i].kind === 'badge'
          ? badgeElement(entries[i].value, entries[i].tone)
          : React.createElement('span', {
            key: entries[i].kind, 'data-dsh-model-info-part': entries[i].kind,
          }, entries[i].value))
      }
      return children
    }

    function ModelCatalogLabel(props) {
      const model = props && props.model
      const name = displayModelName(model)
      const badge = displayModelBadge(model, props && props.resolveBadgeText)
      const tone = displayModelBadgeTone(model)
      if (!name && !badge) return null
      const children = []
      if (name) children.push(React.createElement('span', {
        key: 'name', 'data-dsh-model-info-catalog-name': '',
      }, name))
      if (badge) children.push(React.createElement('span', {
        key: 'badge', 'data-dsh-model-info-catalog-badge': '',
      }, badgeElement(badge, tone)))
      return React.createElement('span', { 'data-dsh-model-info-catalog-label': '' }, children)
    }

    function readDirectory(directory) {
      if (!directory || typeof directory.getSnapshot !== 'function') return null
      try {
        return directory.getSnapshot()
      } catch (_) {
        return null
      }
    }

    function useDirectoryState(directory) {
      const subscribe = React.useCallback(function (notify) {
        if (!directory || typeof directory.subscribe !== 'function') return function () {}
        try {
          const unsubscribe = directory.subscribe(notify)
          return typeof unsubscribe === 'function' ? unsubscribe : function () {}
        } catch (_) {
          return function () {}
        }
      }, [directory])
      const getSnapshot = React.useCallback(function () {
        return readDirectory(directory)
      }, [directory])
      const getServerSnapshot = React.useCallback(function () {
        return readDirectory(directory)
      }, [directory])
      return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
    }

    function modelInfoText(props, state) {
      const info = safeBuildModelInfo(props && props.provider, props && props.model, state, props && props.resolveBadgeText)
      if (info.text) return info
      const fallback = menuLabel(props && props.model) || displayProviderName(props && props.provider)
      return { text: fallback, parts: { provider: '', badge: '', model: fallback, date: '', reasoning: '' } }
    }

    function teamStatusText(enabled, translate) {
      if (enabled === true) return messageFor(translate, 'teamOn')
      if (enabled === false) return messageFor(translate, 'teamOff')
      return messageFor(translate, 'teamUnknown')
    }

    // Team mode belongs to the root Session, including when viewing a subagent.
    // Return undefined for a root Session and null for an unresolved child.
    function rootTeamForChild(state, sessionId, addressedChild) {
      const byId = state && state.byId
      let entry = byId && byId[sessionId]
      if (!entry || entry.origin !== 'subagent') return addressedChild ? null : undefined
      const seen = new Set()
      while (entry && entry.origin === 'subagent') {
        if (seen.has(sessionId) || !entry.parentSessionId) return null
        seen.add(sessionId)
        sessionId = entry.parentSessionId
        entry = byId[sessionId]
      }
      if (!entry) return null
      const projection = state.projectionsBySession && state.projectionsBySession[sessionId]
      return projection && projection.values ? projection.values.agentTeam || null : null
    }

    function TeamStatusIcon(props) {
      const enabled = props.enabled
      const label = teamStatusText(enabled, props.translate)
      let state = 'unknown'
      if (enabled === true) state = 'on'
      else if (enabled === false) state = 'off'
      const icon = NativeAgentsIcon
        ? React.createElement(NativeAgentsIcon, { size: 16, 'aria-hidden': true })
        : React.createElement('svg', {
          width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none',
          stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round',
          strokeLinejoin: 'round', 'aria-hidden': true,
        },
        React.createElement('circle', { cx: 12, cy: 5, r: 2.5 }),
        React.createElement('circle', { cx: 5, cy: 18, r: 2.5 }),
        React.createElement('circle', { cx: 19, cy: 18, r: 2.5 }),
        React.createElement('path', { d: 'M10.5 7.2 6.4 15.6M13.5 7.2l4.1 8.4M7.5 18h9' }))
      return React.createElement('span', {
        'data-dsh-model-info-team': state, role: 'img', 'aria-label': label, title: label,
      }, icon)
    }

    function ModelInfoTriggerView(props) {
      const state = useDirectoryState(props && props.directory)
      const info = modelInfoText(props, state)
      const providerId = props && props.provider ? props.provider.id : undefined
      const modelId = props && props.model ? props.model.id : undefined
      const stateMatches = !!(
        state && state.current
        && String(state.current.provider) === String(providerId)
        && String(state.current.model) === String(modelId)
      )
      const chosenLevel = stateMatches ? effectivePolicyEffort(state) : ''
      if (chosenLevel) {
        info.parts.reasoning = levelName(chosenLevel, props.model)
      } else if (stateMatches) {
        info.parts.reasoning = messageFor(props.translate, 'unset')
      }
      if (!info.text) return null
      const actualLevel = stateMatches && props.model && props.model.reasoning
        ? state.current.reasoningEffort || props.model.reasoning.defaultEffort : ''
      let detail = ''
      if (chosenLevel && !sameEffort(actualLevel, chosenLevel)) detail = messageFor(props.translate, 'request') + ' ' + levelName(actualLevel, props.model)
      const attrs = {
        className: 'dsh-model-info',
        title: [info.parts.provider, info.parts.model, info.parts.reasoning, detail, teamStatusText(props.teamEnabled, props.translate)].filter(Boolean).join(SEPARATOR),
      }
      // Keep the native effort visible unless this caption actually supplies it.
      if (stateMatches && info.parts.reasoning) attrs['data-dsh-model-info'] = ''
      else attrs['data-dsh-model-info-pending'] = ''
      return React.createElement('span', attrs,
        modelInfoChildren(info.parts),
        React.createElement(TeamStatusIcon, { enabled: props.teamEnabled, translate: props.translate }))
    }

    function ModelInfoTriggerWithTeam(props) {
      const addressedChild = props.useSession(function (snapshot) { return !!(snapshot && snapshot.subagent) })
      const rootTeam = props.useSessions(function (state) {
        return rootTeamForChild(state, props.sessionId, addressedChild)
      })
      const currentTeam = props.useProjection('agentTeam')
      const team = rootTeam === undefined ? currentTeam : rootTeam
      const enabled = team && typeof team.enabled === 'boolean' ? team.enabled : null
      return React.createElement(ModelInfoTriggerView, Object.assign({}, props, { teamEnabled: enabled }))
    }

    function ModelInfoTrigger(props) {
      if (props && typeof props.useProjection === 'function'
        && typeof props.useSession === 'function' && typeof props.useSessions === 'function') {
        return React.createElement(ModelInfoTriggerWithTeam, props)
      }
      return React.createElement(ModelInfoTriggerView, Object.assign({}, props, { teamEnabled: null }))
    }

    /**
     * Native ModelSelect calls this slot for trigger, menu and option. The
     * trigger adds provider/reasoning context; menu and option retain the
     * catalog model name and original badge in the host's native order.
     */
    function ModelInfoLabel(props) {
      if (!props || props.placement !== 'trigger') return React.createElement(ModelCatalogLabel, props)
      return React.createElement(ModelInfoTrigger, props)
    }

    function installStyle() {
      if (typeof document === 'undefined' || !document.head) return function () {}
      try {
        const existing = document.getElementById(STYLE_ID)
        if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
        const element = document.createElement('style')
        element.id = STYLE_ID
        element.textContent = STYLE_TEXT
        document.head.appendChild(element)
        return function () {
          try {
            if (element.parentNode) element.parentNode.removeChild(element)
          } catch (_) {}
        }
      } catch (_) {
        return function () {}
      }
    }

    exports.name = PLUGIN_ID
    exports.inject = ['slots', 'modelDirectories', 'locale']

    exports.apply = function apply(ctx) {
      const removeStyle = installStyle()
      const effortSwitcher = createEffortSwitcher()
      const resolveBadgeText = function (value) {
        if (!ctx.locale || typeof ctx.locale.resolveText !== 'function') return null
        return ctx.locale.resolveText(value)
      }
      const nativeEffortMenuLabel = function () {
        if (!ctx.locale || typeof ctx.locale.bind !== 'function') return ''
        return ctx.locale.bind('model')('menu.effort')
      }
      function sessionFace(sessionId) {
        const face = { translate: function (key) { return translateMessage(ctx.locale, key) } }
        try {
          const directory = ctx.modelDirectories.directoryFor(sessionId)
          effortSwitcher.attach(directory)
          face.getEffortRevision = function () { return effortSwitcher.revision(directory) }
          face.directory = directory.store
          face.directoryController = directory
        } catch (error) {
          try { console.warn('[dsh-model-info] 无法读取会话模型目录：', error) } catch (_) {}
        }
        return face
      }
      if (typeof ctx.effect === 'function') {
        try {
          ctx.effect(function () { return removeStyle }, 'dsh-model-info.style')
          ctx.effect(function () { return effortSwitcher.dispose }, 'dsh-model-info.effort')
        } catch (_) {}
      }
      try {
        ctx.slots.inject('conversation.input.model.pane', function () {
          const removePane = ctx.slots.register({
            name: 'conversation.input.model.pane', key: 'dsh-model-info-effort',
            inject: sessionFace,
          }, EffortMenuPane)
          let removeItem
          try {
            removeItem = ctx.slots.inject('conversation.input.model.options', function () {
              return ctx.slots.register({
                name: 'conversation.input.model.options', id: 'dsh-model-info.effort', order: -100,
                inject: function (sessionId) {
                  return Object.assign(sessionFace(sessionId), { nativeEffortMenuLabel: nativeEffortMenuLabel })
                },
              }, EffortMenuItem)
            })
          } catch (error) {
            try { console.warn('[dsh-model-info] 推理菜单入口注册失败：', error) } catch (_) {}
          }
          return function () {
            try {
              if (typeof removeItem === 'function') removeItem()
            } finally {
              if (typeof removePane === 'function') removePane()
            }
          }
        })
      } catch (error) {
        try { console.warn('[dsh-model-info] 推理菜单注册失败：', error) } catch (_) {}
      }
      try {
        ctx.slots.inject(SLOT_NAME, function () {
          try {
            return ctx.slots.register({
              name: SLOT_NAME,
              id: PLUGIN_ID,
              inject: function (sessionId) {
                return Object.assign(sessionFace(sessionId), {
                  resolveBadgeText: resolveBadgeText,
                })
              },
            }, ModelInfoLabel)
          } catch (error) {
            // A label conflict must never block the native model selector.
            try { console.warn('[dsh-model-info] label registration failed:', error) } catch (_) {}
            return function () {}
          }
        })
      } catch (error) {
        try { console.warn('[dsh-model-info] slot injection failed:', error) } catch (_) {}
      }
    }

    // Exported for the offline test harness only; not part of the public API.
    if (window.__DSH_MODEL_INFO_TEST__) exports.__test = {
      PLUGIN_ID: PLUGIN_ID,
      SLOT_NAME: SLOT_NAME,
      STYLE_TEXT: STYLE_TEXT,
      translateMessage: translateMessage,
      hideNativeEffortRow: hideNativeEffortRow,
      createEffortSwitcher: createEffortSwitcher,
      selectionWithEffort: selectionWithEffort,
      downgradeEffort: downgradeEffort,
      policyLevels: policyLevels,
      rootTeamForChild: rootTeamForChild,
      EffortMenuPane: EffortMenuPane,
      EffortMenuItem: EffortMenuItem,
      formatSnapshotDate: formatSnapshotDate,
      extractSnapshotDate: extractSnapshotDate,
      displayModelBadge: displayModelBadge,
      displayModelBadgeTone: displayModelBadgeTone,
      resolveReasoningLevel: resolveReasoningLevel,
      buildModelInfo: buildModelInfo,
      safeBuildModelInfo: safeBuildModelInfo,
      menuLabel: menuLabel,
      ModelCatalogLabel: ModelCatalogLabel,
      ModelInfoLabel: ModelInfoLabel,
      ModelInfoTrigger: ModelInfoTrigger,
    }

    return module.exports
  },
})
