import { useState } from 'react'
import { TabList, Tab as FTab, Dropdown, Option, Text, Caption1, tokens, Button, makeStyles, Link } from '@fluentui/react-components'
import { ArrowClockwise20Regular, Warning16Regular, Info16Regular, ErrorCircle16Regular, Wallet24Regular, MoneyHand24Regular, Tag24Regular, ErrorCircle24Regular, CalendarClock24Regular, ReceiptMoney24Regular, Building24Regular, Payment24Regular, People24Regular, PeopleTeam24Regular, Bug24Regular, Timeline24Regular, DocumentOnePage24Regular, ShieldError24Regular, Box24Regular, Cart24Regular, BoxArrowLeft24Regular, BoxArrowUp24Regular, Call24Regular, DocumentSignature20Regular, ReceiptMoney20Regular, PersonAdd20Regular, ClipboardTextLtr20Regular, DocumentOnePage20Regular, Notebook20Regular, ChevronRight16Regular } from '@fluentui/react-icons'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts'
import { hasPerm } from '@shared/permissions'
import { label as lbl, ENTITY_MAP } from '@shared/schema'
import type { DashboardWidget, Row } from '@shared/ipc'
import { formatMoney } from '@shared/money'
import { useUi, type Tab } from '../store/ui'
import { api } from '../lib/api'
import { useFmt } from '../lib/format'
import { Page, PageHeader, PageBody, Card, Skeleton } from '../components/ui'
import { DataGrid } from '../components/DataGrid'
import { CHART_PALETTE } from '../lib/theme'

const useStyles = makeStyles({
  kpis: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px' },
  kpi: { position: 'relative', overflow: 'hidden', display: 'flex', gap: '14px', alignItems: 'flex-start', background: tokens.colorNeutralBackground1, border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: '12px', padding: '16px 18px', cursor: 'pointer', transition: 'box-shadow 140ms, transform 140ms', ':hover': { boxShadow: tokens.shadow16, transform: 'translateY(-2px)' } },
  kpiIcon: { width: '42px', height: '42px', borderRadius: '10px', display: 'grid', placeItems: 'center', flexShrink: 0 },
  value: { fontSize: '22px', fontWeight: 700, fontVariantNumeric: 'tabular-nums lining-nums', marginTop: '4px', letterSpacing: '-0.4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  agenda: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '8px' },
  agItem: { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '10px', background: tokens.colorNeutralBackground2, cursor: 'pointer', border: `1px solid transparent`, ':hover': { border: `1px solid ${tokens.colorBrandStroke2}`, background: tokens.colorNeutralBackground1 } },
  agCount: { minWidth: '34px', height: '34px', borderRadius: '9px', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: '15px' },
  quick: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  charts: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '12px' }
})

export const CHART_COLORS = CHART_PALETTE

const KPI_ICONS: Record<string, React.ReactNode> = { cash: <Wallet24Regular />, collections: <MoneyHand24Regular />, sales: <Tag24Regular />, overdue: <ErrorCircle24Regular />, due_soon: <CalendarClock24Regular />, receivable: <ReceiptMoney24Regular />, unsold: <Building24Regular />, payables: <Payment24Regular />, leads: <People24Regular />, followups: <Call24Regular />, workers: <PeopleTeam24Regular />, wages: <MoneyHand24Regular />, snags: <Bug24Regular />, delayed: <Timeline24Regular />, dpr: <DocumentOnePage24Regular />, incidents: <ShieldError24Regular />, stock: <Box24Regular />, low: <ErrorCircle24Regular />, pos: <Cart24Regular />, received: <BoxArrowLeft24Regular />, issued: <BoxArrowUp24Regular /> }
const HERO_KPIS = new Set(['cash', 'collections', 'stock', 'workers', 'leads'])
const shortMoney = (p: number) => {
  const t = p / 100
  if (Math.abs(t) >= 1e7) return `${(t / 1e7).toFixed(1)} Cr`
  if (Math.abs(t) >= 1e5) return `${(t / 1e5).toFixed(1)} L`
  if (Math.abs(t) >= 1e3) return `${(t / 1e3).toFixed(0)} K`
  return String(Math.round(t))
}

export default function Dashboard(_: { tab: Tab; active: boolean }) {
  const s = useStyles()
  const { t } = useTranslation()
  const ui = useUi()
  const fmt = useFmt()
  const perms = ui.session?.permissions ?? []
  const kinds = (['owner', 'sales', 'accounts', 'site', 'store'] as const).filter((k) => perms.includes('*') || (k === 'owner' ? hasPerm(perms, 'accounts', 'view') && hasPerm(perms, 'sales', 'view') : hasPerm(perms, k === 'site' ? 'site' : k === 'store' ? 'inventory' : k, 'view')))
  const [kind, setKind] = useState<(typeof kinds)[number]>(kinds[0] ?? 'site')
  const [project, setProject] = useState<string | undefined>()
  const projects = useQuery({ queryKey: ['lookup', 'projects', 'all'], queryFn: () => api('entity.lookup', { entity: 'projects', limit: 100 }) })
  const q = useQuery({ queryKey: ['dashboard', kind, project, ui.lang], queryFn: () => api('dashboard.get', { kind, projectId: project, lang: ui.lang }), refetchInterval: 300000 })

  const drill = (d?: DashboardWidget['drill']) => {
    if (!d) return
    if (d.kind === 'report') ui.openTab({ kind: 'report', reportId: d.target, title: d.target.replace(/_/g, ' '), params: d.params })
    else ui.openTab({ kind: 'list', entity: d.target, title: lbl(ENTITY_MAP[d.target]?.plural ?? [d.target, d.target], ui.lang) })
  }
  const full = (w: DashboardWidget) => (w.format === 'money' ? fmt.money(w.value ?? 0) : w.format === 'percent' ? fmt.pct(w.value) : fmt.int(w.value ?? 0))
  const val = (w: DashboardWidget) => {
    if (w.format !== 'money') return full(w)
    const tk = (w.value ?? 0) / 100
    const bn = ui.lang === 'bn'
    if (Math.abs(tk) >= 1e7) return `৳${fmt.num(tk / 1e7, 2)} ${bn ? 'কোটি' : 'Cr'}`
    if (Math.abs(tk) >= 1e5) return `৳${fmt.num(tk / 1e5, 2)} ${bn ? 'লক্ষ' : 'Lakh'}`
    return fmt.money(w.value ?? 0)
  }
  const tone = (x?: string) => (x === 'good' ? tokens.colorPaletteGreenForeground1 : x === 'bad' ? tokens.colorPaletteRedForeground1 : x === 'warn' ? tokens.colorPaletteMarigoldForeground1 : tokens.colorNeutralForeground1)
  const hour = new Date().getHours()
  const greet = ui.lang === 'bn' ? (hour < 12 ? 'শুভ সকাল' : hour < 17 ? 'শুভ অপরাহ্ন' : 'শুভ সন্ধ্যা') : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <Page>
      <PageHeader
        title={`${greet}, ${ui.session?.fullName.split(' ')[0]}`}
        subtitle={`${ui.session?.companyName} · ${fmt.dateLong(new Date().toISOString().slice(0, 10))}`}
        commands={
          <>
            <Dropdown size="small" value={project ? projects.data?.find((p) => p.id === project)?.label : t('dash.allProjects')} onOptionSelect={(_, d) => setProject(d.optionValue === '__all' ? undefined : d.optionValue)} style={{ minWidth: 200 }}>
              <Option value="__all">{t('dash.allProjects')}</Option>
              {(projects.data ?? []).map((p) => <Option key={p.id} value={p.id}>{p.label}</Option>)}
            </Dropdown>
            <Button appearance="subtle" icon={<ArrowClockwise20Regular />} onClick={() => q.refetch()} />
          </>
        }
      />
      <div style={{ padding: '0 12px', borderBottom: `1px solid ${tokens.colorNeutralStroke3}` }}>
        <TabList selectedValue={kind} onTabSelect={(_, d) => setKind(d.value as typeof kind)} size="small">
          {kinds.map((k) => <FTab key={k} value={k}>{t(`dash.${k}`)}</FTab>)}
        </TabList>
      </div>
      <PageBody style={{ background: tokens.colorNeutralBackground2 }}>
        {!q.data ? (
          <Skeleton rows={12} />
        ) : (
          <div style={{ display: 'grid', gap: 14 }} className="fade-in">
            <div className={s.quick}>
              {QUICK_ACTIONS.filter((a) => hasPerm(perms, a.module, 'create')).map((a) => (
                <Button key={a.key} icon={a.icon} onClick={() => (a.page ? ui.openTab({ kind: 'page', page: a.page, title: lbl(a.label, ui.lang) }) : ui.openTab({ kind: 'record', entity: a.entity!, title: lbl(a.label, ui.lang) }))}>{lbl(a.label, ui.lang)}</Button>
              ))}
            </div>
            {q.data.agenda && q.data.agenda.length > 0 && (
              <Card title={ui.lang === 'bn' ? 'আজকের কাজ' : 'Today’s work'}>
                <div className={s.agenda}>
                  {q.data.agenda.map((a) => (
                    <div key={a.id} className={s.agItem} role="button" tabIndex={0} onClick={() => (a.drill?.kind === 'page' ? ui.openTab({ kind: 'page', page: a.drill.target, title: lbl(a.label, ui.lang) }) : a.drill?.kind === 'entity' ? ui.openTab({ kind: 'list', entity: a.drill.target, title: lbl(ENTITY_MAP[a.drill.target].plural, ui.lang), params: a.drill.params }) : a.drill && ui.openTab({ kind: 'report', reportId: a.drill.target, title: lbl(a.label, ui.lang), params: a.drill.params }))}>
                      <div className={s.agCount} style={{ background: a.count === 0 ? tokens.colorNeutralBackground3 : a.tone === 'bad' ? 'rgba(179,38,30,0.12)' : 'var(--eos-gold-soft)', color: a.count === 0 ? tokens.colorNeutralForeground3 : a.tone === 'bad' ? tokens.colorPaletteRedForeground1 : '#8a6d36' }}>{fmt.int(a.count)}</div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <Text size={200} weight="semibold" block style={{ lineHeight: 1.3 }}>{lbl(a.label, ui.lang)}</Text>
                        {a.amount !== undefined && a.count > 0 && <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>{fmt.money(a.amount)}</Caption1>}
                      </div>
                      <ChevronRight16Regular style={{ color: tokens.colorNeutralForeground3 }} />
                    </div>
                  ))}
                </div>
              </Card>
            )}
            <div className={s.kpis}>
              {q.data.kpis.map((w) => (
                <div key={w.id} className={s.kpi} onClick={() => drill(w.drill)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && drill(w.drill)} style={HERO_KPIS.has(w.id) ? { background: 'linear-gradient(140deg, var(--eos-teal), #04393d)', border: 'none', color: 'white' } : undefined}>
                  {HERO_KPIS.has(w.id) && <div style={{ position: 'absolute', left: 0, top: 0, right: 0, height: 3, background: 'var(--eos-gold)' }} />}
                  <div className={s.kpiIcon} style={HERO_KPIS.has(w.id) ? { background: 'rgba(255,255,255,0.12)', color: 'var(--eos-gold)' } : { background: w.tone === 'bad' ? 'rgba(179,38,30,0.10)' : w.tone === 'warn' ? 'var(--eos-gold-soft)' : tokens.colorBrandBackground2, color: w.tone === 'bad' ? tokens.colorPaletteRedForeground1 : w.tone === 'warn' ? '#8a6d36' : tokens.colorBrandForeground1 }}>{KPI_ICONS[w.id]}</div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <Caption1 style={{ color: HERO_KPIS.has(w.id) ? 'rgba(255,255,255,0.78)' : tokens.colorNeutralForeground3, fontWeight: 500 }}>{lbl(w.title, ui.lang)}</Caption1>
                    <div className={s.value} style={{ color: HERO_KPIS.has(w.id) ? 'white' : tone(w.tone) }} title={full(w)}>{val(w)}</div>
                    <Caption1 block className="money" style={{ textAlign: 'left', color: HERO_KPIS.has(w.id) ? 'rgba(255,255,255,0.7)' : tokens.colorNeutralForeground3 }}>{w.format === 'money' && Math.abs(w.value ?? 0) >= 1e7 ? full(w) : ''}</Caption1>
                    {w.sub && <Caption1 style={{ color: HERO_KPIS.has(w.id) ? 'var(--eos-gold)' : tokens.colorNeutralForeground3, fontWeight: 600 }}>{w.sub}</Caption1>}
                  </div>
                </div>
              ))}
            </div>
            {q.data.alerts.length > 0 && (
              <Card title={t('dash.alerts')}>
                <div style={{ display: 'grid', gap: 6 }}>
                  {q.data.alerts.map((a, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      {a.level === 'bad' ? <ErrorCircle16Regular color={tokens.colorPaletteRedForeground1} /> : a.level === 'warn' ? <Warning16Regular color={tokens.colorPaletteMarigoldForeground1} /> : <Info16Regular />}
                      {a.entity && ENTITY_MAP[a.entity] ? <Link onClick={() => (a.id ? ui.openTab({ kind: 'record', entity: a.entity!, recordId: a.id, title: a.text }) : a.entity === 'approval_requests' ? ui.openTab({ kind: 'page', page: 'approvals', title: t('nav.approvals') }) : ui.openTab({ kind: 'list', entity: a.entity!, title: lbl(ENTITY_MAP[a.entity!].plural, ui.lang) }))}>{a.text}</Link> : <Text>{a.text}</Text>}
                    </div>
                  ))}
                </div>
              </Card>
            )}
            <div className={s.charts}>
              {q.data.charts.map((c) => (
                <Card key={c.id} title={lbl(c.title, ui.lang)} actions={c.drill ? <Link onClick={() => drill(c.drill)}>{ui.lang === 'bn' ? 'বিস্তারিত' : 'Details'}</Link> : undefined}>
                  <div style={{ height: 260 }}>
                    <Chart type={c.type} data={c.data} x={c.x} series={c.series.map((x) => ({ key: x.key, label: lbl(x.label, ui.lang) }))} format={c.format} />
                  </div>
                </Card>
              ))}
            </div>
            <div className={s.charts}>
              {q.data.lists.map((l) => (
                <Card key={l.id} title={lbl(l.title, ui.lang)}>
                  <div style={{ height: Math.min(330, 70 + l.rows.length * 32) }}>
                    <DataGrid columns={l.columns.map((c) => ({ key: c.key, label: c.label, type: c.type as any }))} rows={l.rows.map((r, i) => ({ id: r.id ?? String(i), ...r }))} showTotals={false} onOpen={l.drill ? (r) => ui.openTab({ kind: 'record', entity: l.drill!.entity, recordId: r[l.drill!.idField], title: String(r.code ?? r.name ?? '') }) : undefined} />
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </PageBody>
    </Page>
  )
}

export function Chart({ type, data, x, series, format }: { type: string; data: Row[]; x: string; series: { key: string; label: string }[]; format?: string }) {
  const fmt = useFmt()
  const f = (v: number) => (format === 'money' ? shortMoney(v) : format === 'percent' ? `${Math.round(v)}%` : String(v))
  const tip = (v: number) => (format === 'money' ? formatMoney(v) : format === 'percent' ? fmt.pct(v) : fmt.int(v))
  const axis = { tick: { fontSize: 11, fill: tokens.colorNeutralForeground3 }, stroke: tokens.colorNeutralStroke2 }
  const xf = (v: string) => (typeof v === 'string' && /^[a-z_]+$/.test(v) ? fmt.enum(v) : String(v ?? '').slice(0, 18))
  if (!data.length) return <div style={{ height: '100%', display: 'grid', placeItems: 'center', color: tokens.colorNeutralForeground3 }}>No data yet</div>
  if (type === 'pie')
    return (
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey={series[0].key} nameKey={x} innerRadius="55%" outerRadius="85%" paddingAngle={2} label={(e: any) => xf(e[x])} labelLine={false}>
            {data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
          </Pie>
          <Tooltip formatter={(v: number) => tip(v)} labelFormatter={xf} />
        </PieChart>
      </ResponsiveContainer>
    )
  const C: any = type === 'line' ? LineChart : type === 'area' ? AreaChart : BarChart
  return (
    <ResponsiveContainer>
      <C data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={tokens.colorNeutralStroke3} vertical={false} />
        <XAxis dataKey={x} {...axis} tickFormatter={xf} />
        <YAxis {...axis} tickFormatter={f} width={56} />
        <Tooltip formatter={(v: number) => tip(v)} labelFormatter={xf} contentStyle={{ background: tokens.colorNeutralBackground1, border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: 8 }} />
        {series.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
        {series.map((sr, i) =>
          type === 'line' ? <Line key={sr.key} dataKey={sr.key} name={sr.label} stroke={CHART_COLORS[i]} strokeWidth={2} dot={false} /> : type === 'area' ? <Area key={sr.key} dataKey={sr.key} name={sr.label} stroke={CHART_COLORS[i]} fill={CHART_COLORS[i]} fillOpacity={0.18} stackId="a" /> : <Bar key={sr.key} dataKey={sr.key} name={sr.label} fill={CHART_COLORS[i]} radius={[5, 5, 0, 0]} maxBarSize={30} />
        )}
      </C>
    </ResponsiveContainer>
  )
}

const QUICK_ACTIONS: { key: string; module: string; label: [string, string]; icon: React.ReactElement; page?: string; entity?: string }[] = [
  { key: 'sale', module: 'sales', page: 'booking-wizard', label: ['New sale', 'নতুন বিক্রয়'], icon: <DocumentSignature20Regular /> },
  { key: 'receipt', module: 'sales', entity: 'receipts', label: ['Collect money', 'টাকা গ্রহণ'], icon: <ReceiptMoney20Regular /> },
  { key: 'lead', module: 'crm', entity: 'leads', label: ['Add lead', 'লিড যোগ'], icon: <PersonAdd20Regular /> },
  { key: 'pr', module: 'procurement', entity: 'requisitions', label: ['Purchase request', 'ক্রয় চাহিদা'], icon: <ClipboardTextLtr20Regular /> },
  { key: 'dpr', module: 'site', entity: 'dprs', label: ['Daily site report', 'দৈনিক সাইট রিপোর্ট'], icon: <DocumentOnePage20Regular /> },
  { key: 'voucher', module: 'accounts', entity: 'vouchers', label: ['Expense / voucher', 'খরচ / ভাউচার'], icon: <Notebook20Regular /> }
]
