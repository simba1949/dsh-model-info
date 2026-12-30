// DeepSeek Harness client plugin: model labels, reasoning selection and team status.
window.__ModuleLoader__.load({
  id: 'dsh-model-info',
  factory: (require) => {
    const module = { exports: {} }
    const exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })
    const React = require('react')
    let createPortal = null
    try { createPortal = require('react-dom').createPortal } catch (_) {}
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
      defaultEffort: { en: 'Default', zh: 'Default' },
      noDirectory: { en: 'Session model directory unavailable', zh: '会话模型目录不可用' },
      saveFailed: { en: 'Could not save reasoning effort', zh: '推理等级保存失败' },
      unconfigured: { en: 'The adapter does not configure this effort', zh: '当前模型的适配器未配置此等级' },
      teamOn: { en: 'Agent teamwork: enabled', zh: '智能体团队协作：已开启' },
      teamOff: { en: 'Agent teamwork: disabled', zh: '智能体团队协作：已关闭' },
      teamUnknown: { en: 'Agent teamwork: unavailable', zh: '智能体团队协作：状态未就绪' },
      request: { en: 'Request effort', zh: '当前请求等级' },
      model: { en: 'Model', zh: '模型' },
      providers: { en: 'Providers', zh: '供应商' },
      showCli: { en: 'Show CLI providers', zh: '显示 CLI 供应商' },
      searchAll: { en: 'Search all providers or models…', zh: '搜索所有供应商或模型…' },
      searchProvider: { en: 'Search models in this provider…', zh: '搜索当前供应商的模型…' },
      backProviders: { en: 'Back to providers', zh: '返回供应商' },
      noMatches: { en: 'No matching models', zh: '没有匹配的模型' },
      noModels: { en: 'No models available', zh: '暂无可用模型' },
      currentProvider: { en: 'Current provider', zh: '当前供应商' },
      selected: { en: 'Selected', zh: '已选中' },
      loading: { en: 'Loading models…', zh: '正在加载模型…' },
      retry: { en: 'Retry', zh: '重试' },
      selectFailed: { en: 'Could not select model', zh: '模型选择失败' },
    }
    function translateMessage(locale, key) {
      if (typeof key !== 'string' || !Object.prototype.hasOwnProperty.call(MESSAGES, key)) return ''
      const message = MESSAGES[key]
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
    function errorTextOf(error, fallback) {
      if (typeof error === 'string') return text(error) || fallback
      if (error && typeof error === 'object') {
        const message = text(error.message)
        if (message) return message
        const code = text(error.code)
        if (code) return code
      }
      return fallback
    }
    function formatDirectoryError(state) {
      if (!state || typeof state !== 'object') return ''
      if (state.status === 'error' && state.error) {
        const message = errorTextOf(state.error, '')
        if (message) return message
      }
      if (Array.isArray(state.failures) && state.failures.length) {
        return state.failures.map(function (failure) {
          if (typeof failure === 'string') return text(failure)
          if (!failure || typeof failure !== 'object') return ''
          return text(failure.name) || text(failure.id)
        }).filter(Boolean).join(', ')
      }
      return ''
    }
    function warn(message, error) {
      try { console.warn('[dsh-model-info] ' + message, error) } catch (_) {}
    }
    function isDetached(node) {
      return !!node && 'isConnected' in node && !node.isConnected
    }
    function matchesId(left, right) {
      if (left === undefined || left === null || right === undefined || right === null) return false
      if (typeof left === 'symbol' || typeof right === 'symbol') return false
      try { return String(left) === String(right) } catch (_) { return false }
    }
    const DATE_KEYS = [
      'snapshot_date',
      'snapshotDate',
      'released_at',
      'releasedAt',
      'date',
    ]
    const ROOT_MENU = '[data-model-menu]:has([data-dsh-model-info-model-entry]:not([hidden]))'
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
      '  color: var(--dsw-alias-button-info-fill, var(--dsw-alias-state-business-primary, #80aaff));',
      '  opacity: 1;',
      '  filter: drop-shadow(0 0 3px rgba(108, 157, 255, 0.55));',
      '}',
      '[data-dsh-model-info-team="unknown"] {',
      '  opacity: 0.45;',
      '}',
      '[data-dsh-model-info-excluded-option] {',
      '  display: none !important;',
      '}',
      '[data-model-menu]:not([data-menu-material]):has([data-dsh-model-info-picker], [data-dsh-model-info-model-entry]:not([hidden]), [data-dsh-model-info-effort-pane]) {',
      '  background: var(--dsw-alias-bg-layer-3, var(--dsw-alias-bg-base, Canvas)) !important;',
      '}',
      '.dsh-model-info-menu-item[hidden] { display: none !important; }',
      '.dsh-model-info-menu-item, .dsh-model-info-effort-option {',
      '  display: flex; align-items: center; justify-content: space-between;',
      '  width: 100%; padding: 7px 12px; border: 0; border-radius: 8px;',
      '  background: transparent; color: inherit; font: inherit; text-align: start;',
      '  cursor: pointer;',
      '}',
      '.dsh-model-info-menu-item:hover, .dsh-model-info-effort-option:hover,',
      '.dsh-model-info-menu-item:focus-visible, .dsh-model-info-effort-option:focus-visible,',
      '.dsh-model-info-effort-option[aria-checked="true"] { background: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-interactive-hover, rgba(128,128,128,.16))); }',
      'button[aria-haspopup="menu"] > span:has([data-dsh-model-info]) ~ span:not([data-state]) {',
      '  display: none !important;',
      '}',
      'button[aria-haspopup="menu"] > span:has([data-dsh-model-info-pending]) + span:not([data-state]):has(svg) {',
      '  display: none !important;',
      '}',
      ROOT_MENU + ' { width: min(304px, calc(100vw - 24px)) !important; max-width: min(304px, calc(100vw - 24px)) !important; padding: 6px !important; }',
      ROOT_MENU + ' button[role="menuitem"] { box-sizing: border-box; min-width: 0; width: 100%; height: 32px; min-height: 32px; padding: 0 8px; gap: 6px; border-radius: 6px; align-items: center; font-size: 13px !important; line-height: 18px !important; font-weight: 400 !important; }',
      ROOT_MENU + ' button[role="menuitem"] > span:first-child { flex: 0 0 auto; font-size: 13px !important; line-height: 18px !important; }',
      ROOT_MENU + ' button[role="menuitem"] > span:nth-child(2) { flex: 1; min-width: 0; text-align: end; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px !important; line-height: 18px !important; opacity: .76; }',
      ROOT_MENU + ' [data-model-menu-pane="agent-team"] > span:nth-child(2) { color: inherit !important; }',
      ROOT_MENU + ' button[role="menuitem"] > svg { flex: none; width: 14px; height: 14px; opacity: .7; }',
      ROOT_MENU + ' button[role="menuitem"]:hover, ' + ROOT_MENU + ' button[role="menuitem"]:focus-visible { background: color-mix(in srgb, currentColor 8%, transparent); }',
      ROOT_MENU + ' button[role="menuitem"]:focus-visible { outline: 1px solid var(--dsw-alias-state-business-primary, #819bd5); outline-offset: -1px; }',
      ROOT_MENU + ' .dsh-mi-menu-value { display: flex; justify-content: flex-end; align-items: center; gap: 5px; }',
      ROOT_MENU + ' .dsh-mi-menu-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
      ROOT_MENU + ' .dsh-mi-menu-chevron { flex: none; font-size: 15px; line-height: 14px; }',
      '[data-model-menu]:has([data-dsh-model-info-picker]) { width: min(600px, calc(100vw - 24px)) !important; max-width: min(600px, calc(100vw - 24px)) !important; }',
      '[data-model-menu]:has([data-dsh-model-info-picker]) > :has([data-dsh-model-info-picker]) { display: flex; flex-direction: column; flex: 0 1 auto; overflow: hidden !important; min-height: 0; }',
      '[data-model-menu]:has(> [data-dsh-model-info-native-host]) > :not([data-dsh-model-info-native-host]):not([aria-hidden="true"]) { display: none !important; }',
      '[data-model-menu] > [data-dsh-model-info-native-host] { display: flex; flex-direction: column; min-height: 0; min-width: 0; flex: 0 1 auto; overflow: hidden; }',
      '[data-dsh-model-info-model-entry] { min-height: 34px; }',
      '[data-dsh-model-info-picker] { box-sizing: border-box; container-type: inline-size; width: 100%; min-width: 0; min-height: 0; flex: 0 1 auto; }',
      '.dsh-mi-picker { display: flex; flex-direction: column; gap: 8px; padding: 6px; color: inherit; font-size: 13px; line-height: 18px; font-weight: 400; }',
      '.dsh-mi-picker > input { flex: none; }',
      '.dsh-mi-cli-toggle { display: flex; align-items: center; gap: 6px; align-self: flex-start; cursor: pointer; font-size: 12px; }',
      '.dsh-mi-picker .dsh-mi-cli-toggle input { width: 14px; height: 14px; padding: 0; margin: 0; cursor: pointer; }',
      '.dsh-mi-picker input { box-sizing: border-box; width: 100%; min-width: 0; height: 30px; padding: 5px 9px; border: 1px solid var(--dsw-alias-border-l2, var(--dsw-alias-border-primary, #8885)); border-radius: 6px; background: transparent; color: inherit; font: inherit; font-size: 12px; }',
      '.dsh-mi-picker input::placeholder { color: inherit; opacity: .65; }',
      '.dsh-mi-picker input:focus-visible, .dsh-mi-row:focus-visible { outline: 1px solid var(--dsw-alias-state-business-primary, #819bd5); outline-offset: -1px; }',
      '.dsh-mi-columns { display: grid; grid-template-columns: minmax(140px, 180px) minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); height: min(250px, 48vh); flex: 0 1 auto; min-height: 0; overflow: hidden; }',
      '.dsh-mi-providers, .dsh-mi-models, .dsh-mi-model-list { min-width: 0; min-height: 0; }',
      '.dsh-mi-providers, .dsh-mi-model-list { overflow-x: hidden; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--dsh-scrollbar-thumb, #8886) transparent; }',
      '.dsh-mi-providers { border-inline-end: 1px solid var(--dsw-alias-border-l2, #8883); padding-inline-end: 6px; }',
      '.dsh-mi-models { display: flex; flex-direction: column; overflow: hidden; padding-inline-start: 8px; }',
      '.dsh-mi-models > input, .dsh-mi-models > .dsh-mi-heading, .dsh-mi-back { flex: none; }',
      '.dsh-mi-model-list { position: relative; flex: 1 1 0; }',
      '.dsh-mi-heading, .dsh-mi-status { padding: 4px 7px; opacity: .72; font-size: 11px; line-height: 16px; font-weight: 500; }',
      '.dsh-mi-models > input { margin: 2px 0 5px; }',
      '.dsh-mi-row { box-sizing: border-box; display: flex; align-items: center; justify-content: space-between; gap: 6px; width: 100%; min-height: 29px; padding: 4px 7px; border: 0; border-radius: 6px; background: transparent; color: inherit; font: inherit; text-align: start; cursor: pointer; }',
      '.dsh-mi-row > span:first-child { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
      '.dsh-mi-row:hover, .dsh-mi-row[aria-pressed="true"] { background: color-mix(in srgb, currentColor 8%, transparent); }',
      '.dsh-mi-row[aria-pressed="true"] { font-weight: 500; }',
      '.dsh-mi-picker [data-dsh-model-info-catalog-label] { max-width: 100%; gap: 5px; vertical-align: middle; }',
      '.dsh-mi-picker .dsh-model-info-native-badge, .dsh-mi-picker [data-dsh-model-info-badge] { font-size: 10px; line-height: 15px; }',
      '.dsh-mi-row:disabled { opacity: .55; cursor: default; }',
      '.dsh-mi-secondary { font-size: 11px; line-height: 16px; opacity: .72; flex: none; }',
      '.dsh-mi-back { display: none; }',
      '.dsh-mi-provider-status { display: none; }',
      '@container (max-width: 520px) {',
      '  .dsh-mi-columns { grid-template-columns: minmax(0, 1fr); }',
      '  .dsh-mi-providers { border: 0; padding: 0; }',
      '  .dsh-mi-models { padding: 0; }',
      '  .dsh-mi-columns[data-page="providers"] .dsh-mi-models, .dsh-mi-columns[data-page="models"] .dsh-mi-providers { display: none; }',
      '  .dsh-mi-back { display: flex; }',
      '  .dsh-mi-provider-status { display: block; }',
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
        // 2000 is a leap year, so a real 0229 is accepted while 0230 is not.
        if (monthDay) return validMonthDay(2000, Number(monthDay[1]), Number(monthDay[2]))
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
        if (!matchesId(current.provider, providerId)) return ''
        if (!matchesId(current.model, modelId)) return ''

        const reasoning = model.reasoning
        if (!reasoning || typeof reasoning !== 'object') return ''
        const effortId = supportedEffortId(model, current.reasoningEffort || reasoning.defaultEffort)
        if (!effortId) return ''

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
      const group = state.groups.find(function (entry) { return entry && entry.id === selection.provider })
      return group && Array.isArray(group.models)
        ? group.models.find(function (model) { return model && model.id === selection.model }) || null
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
      return value.length <= 128 ? value : ''
    }

    function declaredEfforts(model) {
      const efforts = model && model.reasoning && model.reasoning.efforts
      return Array.isArray(efforts) ? efforts.filter(function (entry) { return entry && effortId(entry.id) }) : []
    }

    function sameEffort(left, right) {
      return !!left && !!right && (left === right
        || (!!effortKind(left) && effortKind(left) === effortKind(right)))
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

    function withoutReasoningEffort(selection) {
      const copy = Object.assign({}, selection)
      delete copy.reasoningEffort
      return copy
    }

    function selectionWithEffort(selection, model, currentEffort) {
      if (!selection || !model) return selection
      const wanted = effortId(currentEffort)
      if (effortIsOff(wanted)) {
        const offered = menuEffortIds(selection.provider, model)
        const exact = supportedEffortId(model, wanted)
        const off = offered.includes(exact) ? exact : offered.find(effortIsOff)
        if (off) return selectionWithId(selection, off)
      }
      // The adapter advertises efforts in ascending order.
      const levels = policyLevels(model)
      const preference = wanted && !effortIsOff(wanted) ? wanted : levels[0]
      const chosen = preference ? downgradeEffort(levels, preference) : ''
      return chosen ? selectionWithId(selection, chosen) : withoutReasoningEffort(selection)
    }

    function selectionWithId(selection, id) {
      return Object.assign({}, selection, { reasoningEffort: id })
    }

    // Preserve the adapter's exact ID for explicit selections and labels.
    function supportedEffortId(model, id) {
      const wanted = effortId(id)
      if (!wanted) return ''
      const valid = declaredEfforts(model)
      const match = valid.find(function (entry) { return entry.id === wanted })
        || valid.find(function (entry) {
          return sameEffort(entry.id, wanted)
            || (effortIsOff(entry.id) && effortIsOff(wanted) && entry.id.toLowerCase() === wanted.toLowerCase())
        })
      return match ? match.id : ''
    }

    function unsupportedEffort(error) {
      if (!error) return false
      if (error.code === 'UNSUPPORTED_REASONING_EFFORT') return true
      return /does not support reasoning effort|unsupported[ _-]reasoning[ _-]effort/i.test(text(error.message))
    }

    // The host may refresh adapter metadata after the browser catalog was loaded.
    // Retry only an explicit effort rejection, then let the adapter choose its default.
    function lowerEffortCandidates(model, requested) {
      const ceiling = effortRank(requested)
      if (ceiling === null) return []
      return policyLevels(model).filter(function (id) {
        const rank = effortRank(id)
        return rank !== null && rank < ceiling
      }).sort(function (a, b) { return effortRank(b) - effortRank(a) })
    }

    // Use the current host selection as the only source for a model switch.
    function createEffortSwitcher() {
      const patches = new WeakMap()
      const records = new Set()
      let active = true
      const weak = typeof WeakRef === 'function'

      function findPropertyDescriptor(object, key) {
        let cursor = object
        while (cursor) {
          const found = Object.getOwnPropertyDescriptor(cursor, key)
          if (found) return found
          cursor = Object.getPrototypeOf(cursor)
        }
        return undefined
      }

      function attach(directory) {
        if (!active || !directory || typeof directory.select !== 'function' || patches.has(directory)) return
        const original = directory.select
        const descriptor = Object.getOwnPropertyDescriptor(directory, 'select')
        const inherited = descriptor || findPropertyDescriptor(Object.getPrototypeOf(directory), 'select')
        const record = { directory: weak ? new WeakRef(directory) : { deref: function () { return directory } }, revision: 0 }
        function selectWithEffort(selection) {
          const revision = ++record.revision
          if (!active || !selection) return original.apply(directory, arguments)
          let snapshot
          try { snapshot = directory.store.getSnapshot() } catch (_) { return original.apply(directory, arguments) }
          const previous = snapshot && snapshot.current
          const targetModel = catalogModel(snapshot, selection)
          const explicitEffort = supportedEffortId(targetModel, selection.reasoningEffort)
          const args = Array.prototype.slice.call(arguments)
          if (explicitEffort) {
            args[0] = selectionWithId(selection, explicitEffort)
          } else if (previous && !sameModel(previous, selection) && targetModel) {
            let previousEffort = effortId(previous.reasoningEffort)
            if (!previousEffort) {
              previousEffort = modelEffortContext(snapshot).selected
            }
            args[0] = selectionWithEffort(selection, targetModel, previousEffort)
          } else if (!previous && targetModel) {
            args[0] = selectionWithEffort(selection, targetModel, '')
          } else if (targetModel && selection.reasoningEffort !== undefined) {
            args[0] = selectionWithEffort(selection, targetModel, selection.reasoningEffort)
          }
          // Preserve an explicit effort choice for the current model. Only model
          // switches may downgrade automatically; a rejected manual choice must surface.
          if (targetModel && args[0].reasoningEffort && !explicitEffort && !sameModel(previous, selection)) {
            const requested = args[0].reasoningEffort
            const attempts = [args[0]].concat(lowerEffortCandidates(targetModel, requested).map(function (id) {
              return selectionWithId(args[0], id)
            }))
            attempts.push(withoutReasoningEffort(args[0]))
            return (async function () {
              for (let i = 0; i < attempts.length; i++) {
                args[0] = attempts[i]
                try {
                  const result = await original.apply(directory, args)
                  if (result && !result.ok && unsupportedEffort(result.error)
                    && i + 1 < attempts.length && active && record.revision === revision) continue
                  return result
                } catch (error) {
                  if (unsupportedEffort(error) && i + 1 < attempts.length
                    && active && record.revision === revision) continue
                  throw error
                }
              }
            })()
          }
          return original.apply(directory, args)
        }
        record.wrapper = selectWithEffort
        record.descriptor = descriptor
        try {
          Object.defineProperty(directory, 'select', {
            value: selectWithEffort,
            configurable: true,
            writable: true,
            enumerable: inherited ? !!inherited.enumerable : false,
          })
        } catch (error) {
          warn('无法调整推理等级：', error)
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
    function hideNativeEffortRow(replacement, getLabel, onAvailability) {
      const menu = replacement && replacement.closest('[data-model-menu]')
      if (!menu) return function () {}
      let hidden = null
      let idleObserver = null
      let available = false
      function stopIdle() {
        if (!idleObserver) return
        idleObserver.disconnect()
        idleObserver = null
      }
      function notify(value) {
        if (available === value) return
        available = value
        if (typeof onAvailability === 'function') onAvailability(value)
      }
      function restore() {
        stopIdle()
        if (!hidden) return
        const row = hidden.row
        const disabled = hidden.disabled
        if (hidden.marker === null) row.removeAttribute('data-dsh-model-info-excluded-option')
        else row.setAttribute('data-dsh-model-info-excluded-option', hidden.marker)
        hidden = null
        if (!disabled && menu.getAttribute && menu.getAttribute('aria-busy') === 'true'
          && typeof MutationObserver === 'function' && !isDetached(menu)) {
          const onIdle = new MutationObserver(function () {
            if (isDetached(menu) || menu.getAttribute('aria-busy') !== 'true') {
              if (!isDetached(menu)) row.disabled = false
              onIdle.disconnect()
              if (idleObserver === onIdle) idleObserver = null
            }
          })
          idleObserver = onIdle
          onIdle.observe(menu, { attributes: true, attributeFilter: ['aria-busy'] })
        } else row.disabled = disabled
      }
      function refresh() {
        let label = ''
        try { label = typeof getLabel === 'function' ? getLabel() : getLabel } catch (_) {}
        const rows = Array.from(menu.querySelectorAll('button[role="menuitem"]:not([data-model-menu-pane])'))
        const matches = label ? rows.filter(function (item) {
          return item.firstElementChild && text(item.firstElementChild.textContent) === label
        }) : []
        const row = onAvailability ? (matches.length === 1 ? matches[0] : null) : matches[0]
        if (hidden && hidden.row !== row) restore()
        if (!row) { notify(false); return }
        if (!hidden) {
          hidden = { row: row, marker: row.getAttribute('data-dsh-model-info-excluded-option'), disabled: row.disabled }
          row.setAttribute('data-dsh-model-info-excluded-option', '')
        }
        if (!row.disabled) row.disabled = true
        notify(true)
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

    function policyLevels(model) {
      return declaredEfforts(model).filter(function (entry) { return !effortIsOff(entry.id) })
        .map(function (entry) { return entry.id })
    }

    function menuEffortIds(provider, model) {
      // Match the native menu: only the built-in routes hide a non-default `off`.
      const hidesOff = provider === 'deepseek-account' || provider === 'deepseek-official'
      const defaultEffort = model && model.reasoning && model.reasoning.defaultEffort
      return declaredEfforts(model).map(function (entry) { return entry.id }).filter(function (id) {
        return !hidesOff || id !== 'off' || defaultEffort === id
      })
    }

    function levelName(id, model) {
      const declared = model && model.reasoning && model.reasoning.efforts
      const entry = Array.isArray(declared) && declared.find(function (item) { return item && sameEffort(item.id, id) })
      if (entry && text(entry.name)) return text(entry.name)
      const kind = effortKind(id)
      return kind ? kind.charAt(0).toUpperCase() + kind.slice(1) : text(id)
    }

    function modelEffortContext(state) {
      const selection = state && state.current
      const model = catalogModel(state, selection)
      const defaultEffort = model && model.reasoning && model.reasoning.defaultEffort
      const selected = supportedEffortId(model, (selection && selection.reasoningEffort) || defaultEffort)
      return { selection: selection, model: model, defaultEffort: defaultEffort, selected: selected }
    }

    const PICKER_KEY = 'dsh-model-info-picker'

    const CLI_PREFERENCE_KEY = 'dsh-model-info.show-cli'
    let showCliFallback = false
    const cliListeners = new Set()
    let stopGlobalCliStorage = null

    function notifyShowCli(value) {
      cliListeners.forEach(function (listener) {
        try { listener(value) } catch (_) {}
      })
    }

    function onCliStorage(event) {
      if (!event || event.key !== CLI_PREFERENCE_KEY || event.newValue === null) return
      try {
        if (event.storageArea && window.localStorage && event.storageArea !== window.localStorage) return
      } catch (_) { return }
      showCliFallback = event.newValue === 'true'
      notifyShowCli(showCliFallback)
    }

    function subscribeShowCli(listener) {
      if (cliListeners.size === 0 && typeof window.addEventListener === 'function') {
        window.addEventListener('storage', onCliStorage)
        stopGlobalCliStorage = function () {
          if (typeof window.removeEventListener === 'function') window.removeEventListener('storage', onCliStorage)
          stopGlobalCliStorage = null
        }
      }
      cliListeners.add(listener)
      return function () {
        cliListeners.delete(listener)
        if (cliListeners.size === 0 && stopGlobalCliStorage) stopGlobalCliStorage()
      }
    }

    function readShowCli() {
      try {
        const value = window.localStorage.getItem(CLI_PREFERENCE_KEY)
        if (value !== null) showCliFallback = value === 'true'
      } catch (_) {}
      return showCliFallback
    }

    function writeShowCli(value) {
      showCliFallback = !!value
      try { window.localStorage.setItem(CLI_PREFERENCE_KEY, String(showCliFallback)) } catch (_) {}
      notifyShowCli(showCliFallback)
    }

    // The host catalog exposes provider IDs and names, but no adapter type.
    function isCliGroup(group) {
      if (!group || !Array.isArray(group.models)) return false
      // DS Bot reserves local-* provider IDs for its local-agent routes, including
      // custom agents and named profiles whose catalogs can omit CLI default.
      if (text(group.id).toLowerCase().startsWith('local-')) return true
      const compact = function (value) { return text(value).toLowerCase().replace(/[^a-z0-9]/g, '') }
      const names = [compact(group.id), compact(group.name)]
      const known = ['claudecode', 'codexcli', 'geminicli', 'qodercli']
      if (names.some(function (name) { return known.indexOf(name) !== -1 })) return true
      // Legacy catalogs without a route marker are only unambiguous when every
      // entry is explicitly a CLI default. Preserve mixed unknown providers.
      return group.models.length > 0 && group.models.every(function (model) {
        return model && [compact(model.id), compact(model.name), compact(model.displayName), compact(model.display_name)]
          .some(function (name) { return name === 'clidefault' || name === 'defaultcli' })
      })
    }

    function pickerGroups(state, accountName, showCli) {
      if (!state || !Array.isArray(state.groups)) return []
      const priority = function (id) { return id === 'deepseek-account' ? 0 : id === 'deepseek-official' ? 1 : 2 }
      return state.groups.filter(function (group) {
        return group && typeof group.id === 'string' && Array.isArray(group.models) && group.models.length
          && (showCli || !isCliGroup(group))
      }).map(function (group) {
        return group.id === 'deepseek-account' && accountName ? Object.assign({}, group, { name: accountName }) : group
      }).sort(function (a, b) { return priority(a.id) - priority(b.id) })
    }

    function pickerMatches(query, values) {
      const terms = text(query).toLocaleLowerCase().split(/\s+/).filter(Boolean)
      const haystack = values.map(text).join(' ').toLocaleLowerCase()
      return terms.every(function (term) { return haystack.indexOf(term) !== -1 })
    }

    function pickerModels(groups, query, providerId) {
      const results = []
      groups.forEach(function (group) {
        if (providerId !== undefined && group.id !== providerId) return
        group.models.forEach(function (model) {
          if (!model || typeof model.id !== 'string') return
          const fields = [displayModelName(model), model.id]
          if (providerId === undefined) fields.push(displayProviderName(group), group.id)
          if (pickerMatches(query, fields)) results.push({ group: group, model: model })
        })
      })
      return results
    }

    function renderMenuEntry(options) {
      const attrs = Object.assign({
        ref: options.rowRef, type: 'button', role: 'menuitem', hidden: !options.ready,
        disabled: options.locked || !options.ready, 'data-model-menu-pane': options.paneKey,
        className: 'dsh-model-info-menu-item', onClick: options.onClick,
      }, options.extraAttrs)
      return React.createElement('button', attrs,
        React.createElement('span', null, options.label),
        React.createElement('span', { className: 'dsh-mi-menu-value', title: options.title },
          React.createElement('span', { className: 'dsh-mi-menu-text' }, options.value),
          React.createElement('span', { className: 'dsh-mi-menu-chevron', 'aria-hidden': true }, '›')))
    }

    function submitSelection(props, mounted, selection, formatError, onDone) {
      let result
      try { result = props.directoryController.select(selection) }
      catch (error) { result = Promise.reject(error) }
      const revision = props.getEffortRevision ? props.getEffortRevision() : 0
      const isCurrent = function () {
        return mounted.current && (!props.getEffortRevision || props.getEffortRevision() === revision)
      }
      Promise.resolve(result).then(function (outcome) {
        if (!isCurrent()) return
        if (outcome && outcome.ok) props.dismiss()
        else props.reportFailure(formatError(outcome && outcome.error))
      }).catch(function (error) {
        if (isCurrent()) props.reportFailure(formatError(error))
      }).finally(onDone)
    }

    function accountNameOf(props) {
      if (!props) return ''
      return typeof props.getAccountProviderName === 'function' ? props.getAccountProviderName() : props.accountProviderName
    }

    function ModelPickerItem(props) {
      const state = useDirectoryState(props.directory)
      const row = React.useRef(null)
      const [ready, setReady] = React.useState(false)
      React.useLayoutEffect(function () {
        return hideNativeEffortRow(row.current, props.nativeModelMenuLabel, setReady)
      }, [props.nativeModelMenuLabel])
      const current = state && state.current
      const group = current && pickerGroups(state, accountNameOf(props), true).find(function (entry) { return entry.id === current.provider })
      const model = group && group.models.find(function (entry) { return entry && entry.id === current.model })
      const value = model ? [displayProviderName(group), displayModelNameForProvider(model, group)].filter(Boolean).join(SEPARATOR) : ''
      const label = messageFor(props.translate, 'model')
      return renderMenuEntry({
        rowRef: row, ready: ready, locked: props.locked, paneKey: PICKER_KEY,
        extraAttrs: { 'data-dsh-model-info-model-entry': '' }, label: label, value: value, title: value,
        onClick: function () { props.openPane({ key: PICKER_KEY, title: label }) },
      })
    }

    function ModelPickerPane(props) {
      const state = useDirectoryState(props.directory)
      const [showCli, setShowCli] = React.useState(readShowCli)
      React.useLayoutEffect(function () {
        return subscribeShowCli(setShowCli)
      }, [])
      const groups = pickerGroups(state, accountNameOf(props), showCli)
      const current = state && state.current
      const [providerId, setProvider] = React.useState(function () { return current && current.provider })
      const [globalQuery, setGlobal] = React.useState('')
      const [localQuery, setLocal] = React.useState('')
      const [page, setPage] = React.useState('providers')
      const [saving, setSaving] = React.useState(false)
      const root = React.useRef(null)
      const focusIntent = React.useRef('')
      const mounted = React.useRef(true)
      const inFlight = React.useRef(false)
      React.useLayoutEffect(function () {
        mounted.current = true
        return function () { mounted.current = false }
      }, [])
      const group = groups.find(function (entry) { return entry.id === providerId }) || groups[0]
      const searching = !!text(globalQuery)
      const results = pickerModels(groups, searching ? globalQuery : localQuery, searching ? undefined : group && group.id)
      const busy = !!(props.locked || saving || (state && state.pending))
      React.useLayoutEffect(function () {
        if (!focusIntent.current || !root.current) return
        const selector = focusIntent.current === 'providers' ? '[data-picker-provider-current]' : '[data-picker-local]'
        const target = root.current.querySelector(selector)
        if (target && target.getClientRects().length) target.focus()
        focusIntent.current = ''
      }, [page, providerId])
      const narrow = function () {
        const columns = root.current && root.current.querySelector('.dsh-mi-columns')
        return !!(columns && columns.clientWidth <= 520)
      }
      React.useLayoutEffect(function () {
        const selected = root.current && root.current.querySelector('[data-picker-provider-current]')
        if (selected && selected.getClientRects().length && typeof selected.scrollIntoView === 'function') {
          selected.scrollIntoView({ block: 'nearest' })
        }
      }, [group && group.id, page, searching])
      React.useLayoutEffect(function () {
        if (searching || !root.current) return
        const list = root.current.querySelector('.dsh-mi-model-list')
        const selected = list && list.querySelector('[data-picker-selected-model]')
        if (!selected || !list.clientHeight) return
        const top = selected.offsetTop
        const bottom = top + selected.offsetHeight
        if (top < list.scrollTop) list.scrollTop = top
        else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight
      }, [group && group.id, current && current.model, page, searching])
      const chooseProvider = function (id) {
        setProvider(id)
        setGlobal('')
        setLocal('')
        if (narrow()) focusIntent.current = 'models'
        setPage('models')
      }
      const back = function () {
        focusIntent.current = 'providers'
        setGlobal('')
        setLocal('')
        setPage('providers')
      }
      const chooseModel = function (entry) {
        if (busy || inFlight.current || !props.directoryController || typeof props.directoryController.select !== 'function') return
        if (current && current.provider === entry.group.id && current.model === entry.model.id) { props.dismiss(); return }
        inFlight.current = true
        setSaving(true)
        submitSelection(
          props, mounted, { provider: entry.group.id, model: entry.model.id },
          function (error) { return errorTextOf(error, messageFor(props.translate, 'selectFailed')) },
          function () { inFlight.current = false; if (mounted.current) setSaving(false) }
        )
      }
      const retry = function () {
        if (!props.directoryController || typeof props.directoryController.load !== 'function') return
        try { Promise.resolve(props.directoryController.load()).catch(function () {}) } catch (_) {}
      }
      const onKeyDown = function (event) {
        if (event.nativeEvent && event.nativeEvent.isComposing) { event.stopPropagation(); return }
        if (event.key === 'Tab') { event.stopPropagation(); return }
        const target = event.target
        if (event.key === 'Escape') {
          if (target && target.hasAttribute('data-picker-global') && globalQuery) {
            event.preventDefault(); event.stopPropagation(); setGlobal(''); setPage('providers'); return
          }
          if (target && target.hasAttribute('data-picker-local') && localQuery) {
            event.preventDefault(); event.stopPropagation(); setLocal(''); return
          }
          if (narrow() && page === 'models') { event.preventDefault(); event.stopPropagation(); back() }
          return
        }
        if (event.key === 'Enter' && target && (target.hasAttribute('data-picker-global') || target.hasAttribute('data-picker-local'))) {
          event.preventDefault(); event.stopPropagation()
          if ((searching || text(localQuery)) && results.length) chooseModel(results[0])
          return
        }
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
        event.preventDefault(); event.stopPropagation()
        const section = target && target.closest('[data-picker-section]')
        const scope = section || (searching && root.current && root.current.querySelector('.dsh-mi-models')) || root.current
        if (!scope) return
        const rows = Array.from(scope.querySelectorAll('[data-picker-row]:not([disabled])')).filter(function (row) {
          return row.getClientRects().length
        })
        if (!rows.length) return
        const index = rows.indexOf(target)
        const next = index < 0 ? (event.key === 'ArrowDown' ? 0 : rows.length - 1)
          : (index + (event.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length
        rows[next].focus()
      }
      const providerRows = groups.filter(function (entry) {
        return !searching || results.some(function (result) { return result.group.id === entry.id })
      }).map(function (entry) {
        const active = !!group && group.id === entry.id
        const selected = !!current && current.provider === entry.id
        return React.createElement('button', {
          key: entry.id, type: 'button', className: 'dsh-mi-row', 'data-picker-row': '',
          'data-picker-provider-current': active ? '' : undefined, 'aria-pressed': active,
          onClick: function () { chooseProvider(entry.id) },
          title: displayProviderName(entry),
        }, React.createElement('span', null, displayProviderName(entry)),
        React.createElement('span', { className: 'dsh-mi-secondary' },
          selected ? React.createElement('span', { title: messageFor(props.translate, 'currentProvider'), 'aria-label': messageFor(props.translate, 'currentProvider') }, '● ') : null,
          entry.models.length))
      })
      const modelRows = results.map(function (entry) {
        const selected = !!current && current.provider === entry.group.id && current.model === entry.model.id
        return React.createElement('button', {
          key: JSON.stringify([entry.group.id, entry.model.id]), type: 'button', className: 'dsh-mi-row',
          'data-picker-row': '', 'data-picker-selected-model': selected ? '' : undefined,
          'aria-pressed': selected, disabled: busy,
          title: displayModelName(entry.model) + SEPARATOR + displayProviderName(entry.group),
          onClick: function () { chooseModel(entry) },
        }, React.createElement('span', null,
          React.createElement(ModelCatalogLabel, {
            model: entry.model, displayName: displayModelNameForProvider(entry.model, entry.group),
            resolveBadgeText: props.resolveBadgeText,
          }),
          searching ? React.createElement('span', { className: 'dsh-mi-secondary' }, ' · ' + displayProviderName(entry.group)) : null),
        selected ? React.createElement('span', { 'aria-label': messageFor(props.translate, 'selected') }, '✓') : null)
      })
      const status = !state || state.status === 'loading' || state.status === 'idle' ? messageFor(props.translate, 'loading')
        : !groups.length ? messageFor(props.translate, 'noModels') : !results.length ? messageFor(props.translate, 'noMatches') : ''
      const directoryError = !!(state && ((state.status === 'error' && state.error) || (Array.isArray(state.failures) && state.failures.length)))
      const errorText = directoryError ? formatDirectoryError(state) || messageFor(props.translate, 'noDirectory') : ''
      const errorNotice = function () {
        return React.createElement('div', { className: 'dsh-mi-status', role: 'status' }, errorText,
          React.createElement('button', { type: 'button', className: 'dsh-mi-row', onClick: retry }, messageFor(props.translate, 'retry')))
      }
      return React.createElement('div', {
        ref: root, 'data-dsh-model-info-picker': '', className: 'dsh-mi-picker', onKeyDown: onKeyDown,
      }, React.createElement('input', {
        type: 'search', 'data-picker-global': '', 'aria-label': messageFor(props.translate, 'searchAll'),
        placeholder: messageFor(props.translate, 'searchAll'), value: globalQuery,
        onChange: function (event) { const value = event.target.value; setGlobal(value); setLocal(''); setPage(text(value) ? 'models' : 'providers') },
      }), React.createElement('label', { className: 'dsh-mi-cli-toggle' },
        React.createElement('input', {
          type: 'checkbox', checked: showCli, 'data-picker-show-cli': '',
          onChange: function (event) {
            const value = !!event.target.checked
            writeShowCli(value); setShowCli(value); setLocal(''); setPage(text(globalQuery) ? 'models' : 'providers')
          },
        }), messageFor(props.translate, 'showCli')),
      React.createElement('div', { className: 'dsh-mi-columns', 'data-page': page },
        React.createElement('div', { className: 'dsh-mi-providers', 'data-picker-section': '' },
          React.createElement('div', { className: 'dsh-mi-heading' }, messageFor(props.translate, 'providers')), providerRows,
          React.createElement('div', { className: 'dsh-mi-provider-status' },
            !groups.length && status ? React.createElement('div', { className: 'dsh-mi-status', role: 'status' }, status) : null,
            directoryError ? errorNotice() : null)),
        React.createElement('div', { className: 'dsh-mi-models', 'data-picker-section': '' },
          React.createElement('button', { type: 'button', className: 'dsh-mi-row dsh-mi-back', onClick: back }, '‹ ' + messageFor(props.translate, 'backProviders')),
          !searching && group ? React.createElement('div', { className: 'dsh-mi-heading' }, displayProviderName(group)) : null,
          !searching && group ? React.createElement('input', {
            type: 'search', 'data-picker-local': '', 'aria-label': messageFor(props.translate, 'searchProvider'),
            placeholder: messageFor(props.translate, 'searchProvider'), value: localQuery,
            onChange: function (event) { setLocal(event.target.value) },
          }) : null,
          React.createElement('div', { className: 'dsh-mi-model-list' },
            status ? React.createElement('div', { className: 'dsh-mi-status', role: 'status' }, status) : null,
            modelRows,
            directoryError ? errorNotice() : null))))
    }

    function EffortMenuItem(props) {
      const state = useDirectoryState(props.directory)
      const row = React.useRef(null)
      const [ready, setReady] = React.useState(false)
      const getLabel = props.nativeEffortMenuLabel
      const context = modelEffortContext(state)
      const visible = !!context.model
      React.useLayoutEffect(function () {
        if (!visible) { setReady(false); return }
        return hideNativeEffortRow(row.current, getLabel, setReady)
      }, [visible, getLabel])
      if (!visible) return null
      const label = messageFor(props.translate, 'effort')
      return renderMenuEntry({
        rowRef: row, ready: ready, locked: props.locked, paneKey: 'dsh-model-info-effort',
        label: label, value: levelName(context.selected, context.model) || messageFor(props.translate, 'defaultEffort'),
        onClick: function () { props.openPane({ key: 'dsh-model-info-effort', title: label }) },
      })
    }

    function EffortMenuPane(props) {
      const state = useDirectoryState(props.directory)
      const context = modelEffortContext(state)
      const selected = context.selected
      const [savingLevel, setSavingLevel] = React.useState(null)
      const saving = savingLevel !== null
      const mounted = React.useRef(true)
      React.useLayoutEffect(function () {
        mounted.current = true
        return function () { mounted.current = false }
      }, [])
      const choose = function (level) {
        if (props.locked || saving || !context.selection) return
        const useDefault = level === ''
        if (useDefault ? !context.selection.reasoningEffort : level === selected) {
          props.dismiss()
          return
        }
        if (!props.directoryController || typeof props.directoryController.select !== 'function') {
          props.reportFailure(messageFor(props.translate, 'noDirectory'))
          return
        }
        setSavingLevel(level)
        const selection = useDefault ? withoutReasoningEffort(context.selection) : selectionWithId(context.selection, level)
        submitSelection(
          props, mounted, selection,
          function (error) {
            return unsupportedEffort(error)
              ? messageFor(props.translate, 'unconfigured') + ': ' + levelName(level, context.model)
              : errorTextOf(error, messageFor(props.translate, 'saveFailed'))
          },
          function () { if (mounted.current) setSavingLevel(null) }
        )
      }
      const provider = context.selection && context.selection.provider
      const levels = menuEffortIds(provider, context.model)
      if (!levels.length) levels.push('')
      else if (!context.defaultEffort && levels.every(effortIsOff)) levels.unshift('')
      const focused = levels.includes(selected) ? selected : levels[0]
      const disabled = !!(props.locked || saving || !context.selection)
      const rows = levels.map(function (level) {
        // Keep the pending row focusable so a failed save can be retried by keyboard.
        const pending = savingLevel === level
        return React.createElement('button', {
          key: level || 'provider-default', type: 'button', role: 'menuitemradio',
          'aria-checked': level ? selected === level : !context.selection || !context.selection.reasoningEffort,
          disabled: disabled && !pending,
          'aria-disabled': pending || undefined,
          autoFocus: !disabled && level === focused,
          className: 'dsh-model-info-effort-option', onClick: function () { choose(level) },
          onKeyDown: function (event) {
            if (event.key !== 'Tab' || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey
              || event.defaultPrevented || (event.nativeEvent && event.nativeEvent.isComposing)) return
            // The host closes custom detail panes on Tab unless the row handles it.
            event.preventDefault()
            event.stopPropagation()
            if (!event.repeat) choose(level)
          },
        }, level ? levelName(level, context.model) : messageFor(props.translate, 'defaultEffort'))
      })
      return React.createElement('div', { 'data-dsh-model-info-effort-pane': '' }, rows)
    }

    function displayModelName(model) {
      if (!model || typeof model !== 'object') return ''
      return text(model.name) || text(model.display_name) || text(model.displayName) || text(model.id)
    }

    function displayModelNameForProvider(model, provider) {
      const name = displayModelName(model)
      const prefix = displayProviderName(provider) + SEPARATOR
      if (prefix !== SEPARATOR && name.slice(0, prefix.length).toLocaleLowerCase() === prefix.toLocaleLowerCase()) {
        return text(name.slice(prefix.length)) || name
      }
      return name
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
      if (typeof badge.text === 'string') return text(badge.text)
      return badge.text && typeof badge.text === 'object' ? text(badge.text.en) : ''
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
        model: displayModelNameForProvider(model, provider),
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

    function menuLabel(model) { return displayModelName(model) }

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
      const name = text(props && props.displayName) || displayModelName(model)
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
      return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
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
      const lookup = function (map, key) {
        return map && typeof map === 'object' && key !== undefined && key !== null
          && Object.prototype.hasOwnProperty.call(map, key) ? map[key] : undefined
      }
      let entry = lookup(byId, sessionId)
      if (!entry || entry.origin !== 'subagent') return addressedChild ? null : undefined
      const seen = new Set()
      while (entry && entry.origin === 'subagent') {
        if (seen.has(sessionId) || !entry.parentSessionId) return null
        seen.add(sessionId)
        sessionId = entry.parentSessionId
        entry = lookup(byId, sessionId)
      }
      if (!entry) return null
      const projection = lookup(state.projectionsBySession, sessionId)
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
        && matchesId(state.current.provider, providerId)
        && matchesId(state.current.model, modelId)
      )
      const chosenLevel = stateMatches ? modelEffortContext(state).selected : ''
      if (chosenLevel) {
        info.parts.reasoning = levelName(chosenLevel, props.model)
      } else if (stateMatches) {
        info.parts.reasoning = messageFor(props.translate, 'defaultEffort')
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
    // Newer hosts open the native model pane directly when no model is selected.
    // Mount the same picker there, where the root options slot is never rendered.
    function NativePickerContent(props) {
      const [errorMessage, setErrorMessage] = React.useState('')
      const close = function () {
        const menu = props.menu
        if (!menu || !menu.id) return
        const doc = menu.ownerDocument || (typeof document !== 'undefined' ? document : null)
        if (!doc || typeof doc.querySelectorAll !== 'function') return
        const trigger = Array.from(doc.querySelectorAll('button[aria-controls][aria-expanded="true"]'))
          .find(function (button) { return !button.disabled && button.getAttribute('aria-controls') === menu.id })
        if (trigger) trigger.click()
      }
      React.useLayoutEffect(function () {
        const search = props.target.querySelector('[data-picker-global]')
        if (search) search.focus()
      }, [props.target])
      return React.createElement('div', {
        onClick: function (event) { event.stopPropagation() },
        onMouseDown: function (event) {
          event.stopPropagation()
          const target = event.target
          if (target && typeof target.closest === 'function'
            && (target.closest('button')
              || !target.closest('a[href], input:not([type="checkbox"]), select, textarea, [role="button"], [contenteditable], [tabindex]'))) {
            event.preventDefault()
          }
        },
        onKeyDown: function (event) {
          event.stopPropagation()
          if (event.key === 'Escape' && !event.defaultPrevented) { event.preventDefault(); close() }
        },
      }, React.createElement(ModelPickerPane, Object.assign({}, props, {
        dismiss: close, reportFailure: function (error) { setErrorMessage(text(error) || messageFor(props.translate, 'selectFailed')) },
      })), errorMessage ? React.createElement('div', { className: 'dsh-mi-status', role: 'alert' }, errorMessage) : null)
    }

    const nativePickerMenus = new WeakMap()
    const nativePickerObservers = new WeakMap()

    function observeNativePickerAnchor(doc, refresh) {
      if (!doc || !doc.documentElement || typeof MutationObserver !== 'function') return function () {}
      let entry = nativePickerObservers.get(doc)
      if (!entry) {
        const listeners = new Set()
        const relevant = '[data-dsh-mi-native-anchor], [data-dsh-model-info-native-host]'
        const containsPicker = function (node) {
          if (!node || node.nodeType !== 1) return false
          if (typeof node.matches === 'function' && node.matches(relevant)) return true
          if (node.childElementCount === 0 || typeof node.querySelector !== 'function') return false
          return !!node.querySelector(relevant)
        }
        const observer = new MutationObserver(function (records) {
          if (listeners.size === 0) return
          const changed = records.some(function (record) {
            if (record.type === 'attributes') return containsPicker(record.target)
            return Array.from(record.addedNodes).some(containsPicker) || Array.from(record.removedNodes).some(containsPicker)
          })
          if (!changed) return
          listeners.forEach(function (listener) { listener() })
        })
        observer.observe(doc.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-model-menu'] })
        entry = { observer: observer, listeners: listeners }
        nativePickerObservers.set(doc, entry)
      }
      entry.listeners.add(refresh)
      return function () {
        entry.listeners.delete(refresh)
        if (entry.listeners.size === 0) {
          entry.observer.disconnect()
          nativePickerObservers.delete(doc)
        }
      }
    }

    const MAX_HOST_RESTORES = 5

    // Keep exactly one portal host per native menu. The first registered anchor
    // owns it, and another mounted anchor takes over if the catalog removes it.
    function registerNativePicker(menu, setTarget) {
      if (!menu || !menu.ownerDocument || typeof menu.ownerDocument.createElement !== 'function') return function () {}
      let entry = nativePickerMenus.get(menu)
      if (!entry) {
        const element = menu.ownerDocument.createElement('div')
        element.setAttribute('data-dsh-model-info-native-host', '')
        menu.appendChild(element)
        entry = { target: { element: element, menu: menu }, anchors: new Set(), owner: null, restores: 0 }
        nativePickerMenus.set(menu, entry)
      }
      entry.anchors.add(setTarget)
      if (!entry.owner) {
        entry.owner = setTarget
        setTarget(entry.target)
      }
      return function () {
        entry.anchors.delete(setTarget)
        if (entry.owner !== setTarget) return
        entry.owner = entry.anchors.values().next().value || null
        if (entry.owner) {
          entry.owner(entry.target)
        } else {
          const element = entry.target.element
          if (element.parentNode === menu) menu.removeChild(element)
          nativePickerMenus.delete(menu)
        }
      }
    }

    function restoreNativePickerHost(menu) {
      const entry = nativePickerMenus.get(menu)
      if (!entry || isDetached(menu)) return
      if (entry.target.element.parentNode === menu) return
      if (entry.restores >= MAX_HOST_RESTORES) return
      entry.restores++
      menu.appendChild(entry.target.element)
    }

    function NativePickerBridge(props) {
      const anchor = React.useRef(null)
      const [target, setTarget] = React.useState(null)
      React.useLayoutEffect(function () {
        if (!createPortal || !props.directory || !props.directoryController) return
        let currentMenu = null
        let unregister = null
        function refreshMenu() {
          const node = anchor.current
          const menu = node && node.isConnected ? node.closest('[data-model-menu]') : null
          if (menu === currentMenu) {
            if (menu) restoreNativePickerHost(menu)
            return
          }
          if (unregister) {
            const release = unregister
            unregister = null
            setTarget(null)
            release()
          }
          currentMenu = menu
          unregister = menu ? registerNativePicker(menu, setTarget) : null
          if (!menu) setTarget(null)
        }
        refreshMenu()
        const doc = anchor.current ? anchor.current.ownerDocument : typeof document !== 'undefined' ? document : null
        const stopObserving = observeNativePickerAnchor(doc, refreshMenu)
        return function () {
          stopObserving()
          if (unregister) unregister()
        }
      }, [props.directory, props.directoryController])
      return React.createElement(React.Fragment, null,
        React.createElement('span', { ref: anchor, hidden: true, 'data-dsh-mi-native-anchor': '' }),
        target ? createPortal(React.createElement(NativePickerContent, Object.assign({}, props, {
          target: target.element, menu: target.menu,
        })), target.element) : null)
    }

    function ModelInfoLabel(props) {
      if (props && props.placement === 'option' && createPortal) {
        return React.createElement(React.Fragment, null,
          React.createElement(ModelCatalogLabel, props), React.createElement(NativePickerBridge, props))
      }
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
      const modelLocale = function (key) {
        try {
          if (ctx.locale && typeof ctx.locale.bind === 'function') return text(ctx.locale.bind('model')(key))
        } catch (_) {}
        return ''
      }
      const nativeEffortMenuLabel = function () { return modelLocale('menu.effort') }
      const nativeModelMenuLabel = function () { return modelLocale('menu.model') }
      function sessionFace(sessionId) {
        const face = {
          translate: function (key) { return translateMessage(ctx.locale, key) },
          resolveBadgeText: resolveBadgeText,
          accountProviderName: modelLocale('provider.account'),
          getAccountProviderName: function () { return modelLocale('provider.account') },
        }
        try {
          const directory = ctx.modelDirectories.directoryFor(sessionId)
          effortSwitcher.attach(directory)
          face.getEffortRevision = function () { return effortSwitcher.revision(directory) }
          face.directory = directory.store
          face.directoryController = directory
        } catch (error) {
          warn('无法读取会话模型目录：', error)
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
            warn('推理菜单入口注册失败：', error)
          }
          let removePickerPane
          let removePickerItem
          try {
            removePickerPane = ctx.slots.register({
              name: 'conversation.input.model.pane', key: PICKER_KEY, inject: sessionFace,
            }, ModelPickerPane)
            removePickerItem = ctx.slots.inject('conversation.input.model.options', function () {
              return ctx.slots.register({
                name: 'conversation.input.model.options', id: 'dsh-model-info.picker', order: -101,
                inject: function (sessionId) {
                  return Object.assign(sessionFace(sessionId), { nativeModelMenuLabel: nativeModelMenuLabel })
                },
              }, ModelPickerItem)
            })
          } catch (error) {
            if (typeof removePickerPane === 'function') removePickerPane()
            removePickerPane = null
            warn('模型选择器注册失败：', error)
          }
          return function () {
            const disposers = [removePickerItem, removePickerPane, removeItem, removePane]
            for (let i = 0; i < disposers.length; i++) {
              if (typeof disposers[i] !== 'function') continue
              try { disposers[i]() } catch (error) { warn('清理菜单注册失败：', error) }
            }
          }
        })
      } catch (error) {
        warn('推理菜单注册失败：', error)
      }
      try {
        ctx.slots.inject(SLOT_NAME, function () {
          try {
            return ctx.slots.register({
              name: SLOT_NAME, id: PLUGIN_ID, inject: sessionFace,
            }, ModelInfoLabel)
          } catch (error) {
            // A label conflict must never block the native model selector.
            warn('label registration failed:', error)
            return function () {}
          }
        })
      } catch (error) {
        warn('slot injection failed:', error)
      }
    }

    // Exported for the offline test harness only; not part of the public API.
    if (typeof window !== 'undefined' && window.__DSH_MODEL_INFO_TEST__ === true) exports.__test = {
      PLUGIN_ID: PLUGIN_ID,
      SLOT_NAME: SLOT_NAME,
      STYLE_TEXT: STYLE_TEXT,
      translateMessage: translateMessage,
      errorTextOf: errorTextOf,
      formatDirectoryError: formatDirectoryError,
      matchesId: matchesId,
      catalogModel: catalogModel,
      hideNativeEffortRow: hideNativeEffortRow,
      pickerGroups: pickerGroups,
      isCliGroup: isCliGroup,
      registerNativePicker: registerNativePicker,
      restoreNativePickerHost: restoreNativePickerHost,
      observeNativePickerAnchor: observeNativePickerAnchor,
      NativePickerContent: NativePickerContent,
      pickerMatches: pickerMatches,
      pickerModels: pickerModels,
      ModelPickerItem: ModelPickerItem,
      ModelPickerPane: ModelPickerPane,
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
