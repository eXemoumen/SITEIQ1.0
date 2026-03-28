import { checklistData, translations } from '../i18n/translations.js'

const DEFAULT_LANG = 'en'

const UI_COPY = {
  ar: {
    typeCategory: 'أولويات نوع المشروع',
    climateCategory: 'أولويات المناخ',
    customCategory: 'ملاحظات مخصصة',
    addPlaceholder: 'أضف بندا جديدا...',
    addButton: 'إضافة',
    moveUp: 'تحريك للأعلى',
    moveDown: 'تحريك للأسفل',
    remove: 'حذف',
  },
  fr: {
    typeCategory: 'Priorites du type de projet',
    climateCategory: 'Priorites climatiques',
    customCategory: 'Notes personnalisees',
    addPlaceholder: 'Ajouter un nouvel element...',
    addButton: 'Ajouter',
    moveUp: 'Monter',
    moveDown: 'Descendre',
    remove: 'Supprimer',
  },
  en: {
    typeCategory: 'Project Type Priorities',
    climateCategory: 'Climate Priorities',
    customCategory: 'Custom Notes',
    addPlaceholder: 'Add a new checklist item...',
    addButton: 'Add',
    moveUp: 'Move up',
    moveDown: 'Move down',
    remove: 'Remove',
  },
}

const TYPE_EXTRA_ITEMS = {
  ar: {
    0: ['تقييم خصوصية الفتحات باتجاه الجوار', 'تحليل نقاط اللعب والمساحات المفتوحة للعائلات'],
    1: ['تحليل مسارات الزوار والتوزيع أمام الواجهات', 'تقييم وضوح المداخل ومسارات التوريد'],
    2: ['رصد نقاط التجمع والأنشطة العامة حول الموقع', 'تحديد فرص الارتباط بالمشهد الثقافي المحلي'],
    3: ['تقييم أمان حركة الطلاب حول الموقع', 'تحليل جودة المساحات الخارجية للتعلم والانتظار'],
    4: ['تقييم سهولة الوصول للحالات الاستعجالية', 'تحليل تأثير الضوضاء على وظائف العلاج والاستقبال'],
    5: ['تحديد مداخل الخدمات والشاحنات بشكل منفصل', 'تحليل مخاطر الغبار والضجيج الصناعي بالمحيط'],
    6: ['تقييم جودة المشاهد الرئيسية ومسارات الزوار', 'تحديد نقاط التقاط الصور والأنشطة الخارجية'],
    7: ['تحليل سعة الحركة في أوقات الذروة والصلوات', 'تقييم الراحة الحرارية للمساحات الخارجية'],
  },
  fr: {
    0: ['Verifier la confidentialite des ouvertures vers le voisinage', 'Analyser les zones exterieures pour les familles'],
    1: ['Observer les flux visiteurs devant les facades', 'Verifier la lisibilite des entrees et de la logistique'],
    2: ['Identifier les zones de rassemblement public', 'Verifier le lien avec le contexte culturel local'],
    3: ['Evaluer la securite des parcours eleves et parents', 'Analyser les espaces exterieurs d apprentissage'],
    4: ['Verifier l acces des vehicules d urgence', 'Evaluer l impact du bruit sur les espaces de soin'],
    5: ['Separer les acces logistiques et operateurs', 'Mesurer les risques de bruit et poussiere du voisinage'],
    6: ['Identifier les vues majeures pour les visiteurs', 'Reperer les zones d activite exterieure'],
    7: ['Observer les flux aux heures de forte affluence', 'Evaluer le confort thermique des espaces exterieurs'],
  },
  en: {
    0: ['Check facade opening privacy against neighboring lots', 'Map family-oriented outdoor activity areas'],
    1: ['Analyze visitor flow in front of primary frontages', 'Validate entry legibility and service access separation'],
    2: ['Identify gathering hotspots around the site edge', 'Assess opportunities to connect with local cultural context'],
    3: ['Evaluate safe student and parent circulation paths', 'Assess outdoor waiting and learning micro-spaces'],
    4: ['Verify emergency vehicle access and turnaround points', 'Evaluate noise impact on healing and reception zones'],
    5: ['Separate logistics access from staff circulation', 'Assess noise and dust exposure from nearby operations'],
    6: ['Document key viewpoints and visitor approach sequence', 'Identify potential outdoor activity anchors'],
    7: ['Observe crowd intensity at peak prayer/use times', 'Assess outdoor thermal comfort for gatherings'],
  },
}

const CLIMATE_EXTRA_ITEMS = {
  ar: {
    0: ['تحديد استراتيجيات التظليل وتقليل الكسب الحراري', 'تحديد اتجاهات التهوية الطبيعية الفعالة صيفا'],
    1: ['تقييم مخاطر الرطوبة والرياح الموسمية', 'تحديد إمكانات الاستفادة من الشمس شتاء'],
    2: ['تحليل مخاطر التكاثف داخل الكتل المبنية', 'تقييم تهوية الفراغات شبه المغلقة في الصيف'],
    3: ['تقييم حماية المداخل من البرد والرياح', 'تحليل فقدان الحرارة في الواجهات المكشوفة'],
    4: ['تحديد مناطق الغبار والرياح الشديدة حول الموقع', 'تقييم حلول العزل الشمسي والكتلة الحرارية'],
  },
  fr: {
    0: ['Definir des protections solaires contre les surchauffes', 'Identifier les axes de ventilation naturelle estivale'],
    1: ['Verifier les risques d humidite saisonniere', 'Mesurer le potentiel de gains solaires en hiver'],
    2: ['Analyser les risques de condensation dans les volumes', 'Verifier la ventilation des espaces semi-fermes en ete'],
    3: ['Proteger les entrees contre vent froid et pluie', 'Evaluer les pertes thermiques des facades exposees'],
    4: ['Identifier les zones de vents forts et poussiere', 'Verifier les solutions de masse thermique et isolation'],
  },
  en: {
    0: ['Define shading strategies to reduce summer heat gain', 'Identify natural ventilation corridors for hot periods'],
    1: ['Assess seasonal humidity and driving rain exposure', 'Evaluate winter passive solar opportunities'],
    2: ['Evaluate condensation risk in enclosed volumes', 'Assess ventilation of semi-open spaces in warm seasons'],
    3: ['Protect key entrances from cold wind and rain', 'Assess heat-loss risk on exposed facades'],
    4: ['Map high dust and strong-wind exposure zones', 'Evaluate thermal-mass and insulation priorities'],
  },
}

function getSupportedLang(lang) {
  return lang && translations[lang] ? lang : DEFAULT_LANG
}

function clampIndex(value, limit) {
  const parsed = Number.parseInt(value, 10)
  if (Number.isNaN(parsed)) return 0
  if (parsed < 0) return 0
  if (parsed > limit) return limit
  return parsed
}

function findIndexAcrossLanguages(field, value) {
  if (typeof value !== 'string' || !value.trim()) return null
  const trimmed = value.trim()
  const langs = Object.keys(translations)
  for (const lang of langs) {
    const entries = translations[lang]?.[field]
    if (!Array.isArray(entries)) continue
    const idx = entries.findIndex((entry) => entry === trimmed)
    if (idx >= 0) return idx
  }
  return null
}

export function resolveTypeKey(projectLike = {}) {
  const typeCount = (translations.en?.projectTypes?.length || 1) - 1
  if (projectLike.typeKey != null) return clampIndex(projectLike.typeKey, typeCount)
  const inferred = findIndexAcrossLanguages('projectTypes', projectLike.type)
  return inferred == null ? 0 : inferred
}

export function resolveClimateKey(projectLike = {}) {
  const climateCount = (translations.en?.climates?.length || 1) - 1
  if (projectLike.climateKey != null) return clampIndex(projectLike.climateKey, climateCount)
  const inferred = findIndexAcrossLanguages('climates', projectLike.climate)
  return inferred == null ? 0 : inferred
}

export function resolveProjectLanguage(projectLike = {}) {
  if (projectLike.language && translations[projectLike.language]) return projectLike.language
  const langs = Object.keys(translations)
  for (const lang of langs) {
    const typeOptions = translations[lang]?.projectTypes || []
    const climateOptions = translations[lang]?.climates || []
    if (typeOptions.includes(projectLike.type) || climateOptions.includes(projectLike.climate)) {
      return lang
    }
  }
  return DEFAULT_LANG
}

export function getLocalizedProjectType(projectLike = {}, lang = DEFAULT_LANG) {
  const safeLang = getSupportedLang(lang)
  const idx = resolveTypeKey(projectLike)
  const values = translations[safeLang]?.projectTypes || []
  return values[idx] || projectLike.type || ''
}

export function getLocalizedClimate(projectLike = {}, lang = DEFAULT_LANG) {
  const safeLang = getSupportedLang(lang)
  const idx = resolveClimateKey(projectLike)
  const values = translations[safeLang]?.climates || []
  return values[idx] || projectLike.climate || ''
}

function buildBaseItems(lang) {
  const safeLang = getSupportedLang(lang)
  const base = checklistData[safeLang] || checklistData[DEFAULT_LANG] || []
  const items = []
  base.forEach((group, groupIndex) => {
    const category = group?.cat || 'Checklist'
    const values = Array.isArray(group?.items) ? group.items : []
    values.forEach((text, itemIndex) => {
      items.push({
        id: `base-${groupIndex}-${itemIndex}`,
        cat: category,
        text,
        source: 'base',
      })
    })
  })
  return items
}

function buildExtraItems(table, lang, key, category, idPrefix, source) {
  const safeLang = getSupportedLang(lang)
  const rows = table[safeLang]?.[key] || []
  return rows.map((text, index) => ({
    id: `${idPrefix}-${key}-${index}`,
    cat: category,
    text,
    source,
  }))
}

export function generateChecklist({ lang = DEFAULT_LANG, typeKey = 0, climateKey = 0 } = {}) {
  const safeLang = getSupportedLang(lang)
  const copy = UI_COPY[safeLang] || UI_COPY[DEFAULT_LANG]
  const safeTypeKey = clampIndex(typeKey, (translations.en?.projectTypes?.length || 1) - 1)
  const safeClimateKey = clampIndex(climateKey, (translations.en?.climates?.length || 1) - 1)

  return [
    ...buildBaseItems(safeLang),
    ...buildExtraItems(TYPE_EXTRA_ITEMS, safeLang, safeTypeKey, copy.typeCategory, 'type', 'type'),
    ...buildExtraItems(CLIMATE_EXTRA_ITEMS, safeLang, safeClimateKey, copy.climateCategory, 'climate', 'climate'),
  ]
}

function flattenLegacyChecklistShape(items) {
  if (!Array.isArray(items)) return []
  if (!items.length) return []
  if (items[0]?.items && Array.isArray(items[0].items)) {
    const flattened = []
    items.forEach((group, groupIndex) => {
      const category = group?.cat || 'Checklist'
      const values = Array.isArray(group?.items) ? group.items : []
      values.forEach((text, itemIndex) => {
        flattened.push({
          id: `legacy-${groupIndex}-${itemIndex}`,
          cat: category,
          text,
          source: 'legacy',
        })
      })
    })
    return flattened
  }
  return items
}

export function normalizeChecklistItems(items, lang = DEFAULT_LANG) {
  const safeLang = getSupportedLang(lang)
  const fallback = generateChecklist({ lang: safeLang })
  const rows = flattenLegacyChecklistShape(items)
  if (!rows.length) return fallback

  return rows
    .map((item, index) => {
      if (!item) return null
      const text = typeof item.text === 'string' ? item.text.trim() : ''
      if (!text) return null
      const cat = typeof item.cat === 'string' && item.cat.trim() ? item.cat.trim() : fallback[0]?.cat || 'Checklist'
      const id = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `custom-${index}`
      return {
        id,
        cat,
        text,
        source: typeof item.source === 'string' ? item.source : 'custom',
      }
    })
    .filter(Boolean)
}

export function migrateChecklistDone(doneMap, checklistItems) {
  if (!doneMap || typeof doneMap !== 'object') return {}
  const migrated = {}
  checklistItems.forEach((item) => {
    if (!item?.id) return
    if (Object.prototype.hasOwnProperty.call(doneMap, item.id)) {
      migrated[item.id] = Boolean(doneMap[item.id])
      return
    }
    if (item.id.startsWith('base-')) {
      const legacyKey = item.id.replace('base-', '').replaceAll('-', '_')
      if (Object.prototype.hasOwnProperty.call(doneMap, legacyKey)) {
        migrated[item.id] = Boolean(doneMap[legacyKey])
      }
    }
  })
  return migrated
}

export function getChecklistUiCopy(lang = DEFAULT_LANG) {
  const safeLang = getSupportedLang(lang)
  return UI_COPY[safeLang] || UI_COPY[DEFAULT_LANG]
}
