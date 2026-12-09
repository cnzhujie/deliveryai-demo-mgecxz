import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, ChevronRight, MapPin, QrCode, Sparkles, Users } from 'lucide-react'
import hotpot from '@/assets/hotpot.jpg'
import { recommendedProducts } from '@/data/menu'
import { Button } from '@/components/ui/button'
import { money } from '@/lib/utils'
import type { Product } from '@/types'

const tableOptions = [
  { code: 'A08', areaKey: 'bind.area.hall', seats: 4 },
  { code: 'B12', areaKey: 'bind.area.booth', seats: 6 },
  { code: 'C06', areaKey: 'bind.area.room', seats: 4 },
  { code: 'D03', areaKey: 'bind.area.window', seats: 6 },
]

interface HomeViewProps {
  table: string | null
  soldOut: string[]
  onBind: (table: string) => void
  onSelectRecommended: (productId: string) => void
}

export function HomeView({ table, soldOut, onBind, onSelectRecommended }: HomeViewProps) {
  const { t } = useTranslation()
  const tableSectionRef = useRef<HTMLElement>(null)
  const [tablePromptVisible, setTablePromptVisible] = useState(false)

  const handleRecommendedClick = (product: Product) => {
    if (soldOut.includes(product.id)) return
    if (!table) {
      // 未绑桌台：停留首页提示选桌，并把选桌区滚动到可视范围。
      setTablePromptVisible(true)
      const reduceMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      tableSectionRef.current?.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' })
    }
    onSelectRecommended(product.id)
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-rice-100 paper-noise">
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-chili-100 blur-3xl" />
      <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-amber-100 blur-3xl" />
      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-4 px-5 py-5 lg:px-10 lg:py-7">
        <div className="grid items-center gap-5 lg:grid-cols-2 lg:gap-8">
          <section className="animate-rise">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-chili-500/20 bg-white/80 px-3 py-2 text-xs font-bold text-chili-600 shadow-sm">
              <Sparkles size={14} /> {t('common.concept_badge')}
            </div>
            <p className="mb-2 text-sm font-bold tracking-widest text-chili-500">{t('common.concept_en')}</p>
            <h1 className="max-w-xl text-3xl font-extrabold leading-tight text-charcoal-900 sm:text-4xl lg:text-5xl">
              {t('bind.title_l1')}<br /><span className="text-chili-500">{t('bind.title_l2')}</span>
            </h1>
            <p className="mt-3 max-w-lg text-base leading-7 text-charcoal-500">{t('bind.desc')}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-sm text-charcoal-700">
              {[t('bind.feature1'), t('bind.feature2'), t('bind.feature3')].map((item) => (
                <span key={item} className="flex items-center gap-2 rounded-full bg-white px-3 py-2 shadow-sm"><Check size={15} className="text-chili-500" />{item}</span>
              ))}
            </div>
          </section>

          <section ref={tableSectionRef} id="home-table-select" className="animate-rise rounded-3xl border border-white/80 bg-white/90 p-4 shadow-float backdrop-blur sm:p-5">
            <div className="relative mb-4 h-32 overflow-hidden rounded-2xl sm:h-36">
              <img src={hotpot} alt={t('bind.img_alt')} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/70 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
                <div><p className="text-xs opacity-80">{t('common.simulated_store')}</p><h2 className="text-xl font-bold">{t('common.store_name')}</h2></div>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs backdrop-blur">{t('common.open')}</span>
              </div>
            </div>
            <div className="mb-3 flex items-center gap-3 rounded-2xl bg-rice-100 p-2.5">
              <span className="rounded-xl bg-white p-2.5 text-chili-500 shadow-sm"><QrCode size={20} /></span>
              <div className="min-w-0 flex-1"><p className="font-bold text-charcoal-900">{t('bind.qr_title')}</p><p className="text-sm text-charcoal-500">{t('bind.qr_desc')}</p></div>
            </div>
            {tablePromptVisible && (
              <p role="status" aria-live="polite" className="mb-3 rounded-xl bg-amber-100/70 px-3 py-2 text-xs font-bold text-charcoal-700">
                {t('home.recommend_select_table')}
              </p>
            )}
            <div className={`grid grid-cols-2 gap-2.5 rounded-2xl transition ${tablePromptVisible ? 'ring-2 ring-chili-500/40' : ''}`}>
              {tableOptions.map(({ code, areaKey, seats }, index) => (
                <button key={code} onClick={() => onBind(code)} className="group rounded-2xl border border-charcoal-900/10 bg-white p-2.5 text-left transition hover:-translate-y-1 hover:border-chili-500 hover:shadow-card">
                  <span className="mb-2 flex h-7 w-7 items-center justify-center rounded-lg bg-rice-100 text-sm font-extrabold text-chili-500">{index + 1}</span>
                  <p className="font-bold text-charcoal-900">{code} · {t(areaKey)}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-charcoal-500"><Users size={13} /> {t('bind.seats', { count: seats })}</p>
                  <ChevronRight size={17} className="ml-auto mt-2 text-charcoal-500 transition group-hover:translate-x-1 group-hover:text-chili-500" />
                </button>
              ))}
            </div>
            <Button onClick={() => onBind('A08')} className="mt-3 w-full"><MapPin size={17} />{t('bind.quick_enter')}</Button>
          </section>
        </div>

        <section aria-labelledby="home-recommend-title" className="order-first animate-rise lg:order-none">
          <div className="mb-2.5 flex items-end justify-between gap-3">
            <h2 id="home-recommend-title" className="flex items-center gap-2 text-lg font-extrabold text-charcoal-900 sm:text-xl">
              <Sparkles size={18} className="text-chili-500" /> {t('home.recommend_title')}
            </h2>
            <p className="hidden text-xs font-medium text-charcoal-500 sm:block">{t('home.recommend_hint')}</p>
          </div>
          <div role="list" aria-label={t('home.recommend_title')} className="scrollbar-none flex snap-x gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 sm:gap-3 sm:overflow-visible lg:grid-cols-4">
            {recommendedProducts.map((product) => {
              const unavailable = soldOut.includes(product.id)
              const label = [t(product.name), money(product.price), product.badge ? t(product.badge) : ''].filter(Boolean).join(' ')
              return (
                <div key={product.id} role="listitem" className="w-[calc(50%-0.375rem)] shrink-0 snap-start sm:w-auto">
                  <button
                    type="button"
                    disabled={unavailable}
                    onClick={() => handleRecommendedClick(product)}
                    aria-label={label}
                    className="group h-full w-full overflow-hidden rounded-2xl border border-charcoal-900/5 bg-white text-left shadow-card transition hover:-translate-y-1 hover:border-chili-500/30 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                  >
                    <span className="relative block h-24 overflow-hidden sm:h-28">
                      <img src={product.image} alt={t(product.name)} className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${unavailable ? 'grayscale' : ''}`} />
                      <span className="absolute inset-0 bg-gradient-to-t from-charcoal-900/45 to-transparent" />
                      {product.badge && <span className="absolute left-2 top-2 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-charcoal-900 sm:text-xs">{t(product.badge)}</span>}
                      {unavailable && <span className="absolute inset-0 flex items-center justify-center bg-white/60 text-sm font-extrabold text-charcoal-900 backdrop-blur-sm">{t('menu.sold_out')}</span>}
                    </span>
                    <span className="block p-3">
                      <span className="block truncate text-sm font-extrabold text-charcoal-900">{t(product.name)}</span>
                      <span className="mt-0.5 block truncate text-xs text-charcoal-500">{t(product.description)}</span>
                      <span className="mt-2 block text-base font-extrabold text-chili-500">{money(product.price)} <small className="text-xs font-medium text-charcoal-500">{t('menu.from')}</small></span>
                    </span>
                  </button>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </main>
  )
}
