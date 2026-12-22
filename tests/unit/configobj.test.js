import ConfigObj, { regexEscape } from '../../src/editor/ConfigObj.js'

describe('ConfigObj', () => {
  const stubEditor = () => ({
    storage: {
      map: new Map(),
      getItem (k) { return this.map.get(k) },
      setItem (k, v) { this.map.set(k, v) }
    },
    loadFromDataURI: () => { stubEditor.loaded = 'data' },
    loadFromString: () => { stubEditor.loaded = 'string' },
    loadFromURL: () => { stubEditor.loaded = 'url' }
  })

  it('escapes regex characters', () => {
    expect(regexEscape('a+b?')).toBe('a\\+b\\?')
  })

  it('merges defaults and respects allowInitialUserOverride', () => {
    const editor = stubEditor()
    const cfg = new ConfigObj(editor)
    cfg.setConfig({ gridSnapping: true, userExtensions: ['custom'] })
    cfg.setupCurConfig()

    expect(cfg.curConfig.gridSnapping).toBe(true)
    expect(cfg.curConfig.extensions).toContain('ext-grid')
    expect(cfg.curConfig.extensions.includes('custom') || cfg.curConfig.userExtensions.includes('custom')).toBe(true)

    cfg.setConfig({ lang: 'fr' }, { allowInitialUserOverride: true })
    expect(cfg.defaultPrefs.lang).toBe('fr')
  })

  it('sets preferences with empty or false defaults and permits clearing them', () => {
    const cfg = new ConfigObj(stubEditor())
    cfg.setConfig({ bkgd_url: 'paper.png', save_notice_done: true })
    expect(cfg.pref('bkgd_url')).toBe('paper.png')
    expect(cfg.pref('save_notice_done')).toBe(true)

    cfg.setConfig({ bkgd_url: '', save_notice_done: false })
    cfg.setConfig({ bkgd_url: 'other.png', save_notice_done: true }, { overwrite: false })
    expect(cfg.pref('bkgd_url')).toBe('')
    expect(cfg.pref('save_notice_done')).toBe(false)
  })

  it('keeps explicit extensions after defaults without loading duplicates', () => {
    const cfg = new ConfigObj(stubEditor())
    cfg.setConfig({ extensions: ['ext-helloworld', 'ext-grid'] })
    cfg.setupCurConfig()
    cfg.setupCurConfig()
    expect(cfg.curConfig.extensions).toEqual([...cfg.defaultExtensions, 'ext-helloworld'])
  })

  it('loads only the requested extensions when defaults are disabled', () => {
    const cfg = new ConfigObj(stubEditor())
    cfg.setConfig({ noDefaultExtensions: true, extensions: ['ext-helloworld'] })
    cfg.setupCurConfig()
    expect(cfg.curConfig.extensions).toEqual(['ext-helloworld'])
  })

  it('respects the extension lock for URL overrides', () => {
    const cfg = new ConfigObj(stubEditor())
    cfg.setConfig({ lockExtensions: true, extensions: ['ext-helloworld'] })
    cfg.setConfig({ extensions: ['ext-overview_window'] }, { overwrite: false })
    cfg.setupCurConfig()
    expect(cfg.curConfig.extensions).toEqual([...cfg.defaultExtensions, 'ext-helloworld'])
  })

  it('prefers existing values when overwrite is false', () => {
    const editor = stubEditor()
    const cfg = new ConfigObj(editor)
    cfg.curConfig.preventAllURLConfig = true
    cfg.curPrefs.lang = 'es'

    cfg.setConfig({ lang: 'de', gridColor: '#fff', extensions: ['x'] }, { overwrite: false })
    expect(cfg.curPrefs.lang).toBe('es')
    expect(cfg.curConfig.gridColor).toBeUndefined()
    expect(cfg.curConfig.extensions).toEqual([])
  })
})
