import { useState } from 'react'
import { Button, Field, Input, makeStyles, tokens, Title2, Text, MessageBar, MessageBarBody, Dropdown, Option, Caption1 } from '@fluentui/react-components'
import { Person20Regular, LockClosed20Regular, Globe20Regular, ShieldCheckmark16Regular, CloudOff16Regular, Translate16Regular } from '@fluentui/react-icons'
import { useTranslation } from 'react-i18next'
import type { AppInfo, SessionInfo } from '@shared/ipc'
import { APP_CONFIG } from '@shared/app-config'
import { api } from '../lib/api'
import { useUi } from '../store/ui'
import { TitleBar } from '../shell/TitleBar'
import { Wordmark, DevelopedBy, PetraMark } from '../components/brand'

const B = APP_CONFIG.brand
const useStyles = makeStyles({
  root: { height: '100%', display: 'flex', flexDirection: 'column' },
  body: { flex: 1, display: 'grid', gridTemplateColumns: 'minmax(420px, 1.15fr) minmax(380px, 1fr)', minHeight: 0 },
  hero: {
    position: 'relative',
    overflow: 'hidden',
    background: `radial-gradient(900px 520px at 85% 0%, rgba(198,161,91,0.22), transparent 60%), linear-gradient(155deg, ${B.teal} 0%, #04393d 55%, ${B.charcoal} 100%)`,
    color: 'white',
    padding: '56px 64px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between'
  },
  watermark: { position: 'absolute', right: '-80px', bottom: '-60px', opacity: 0.06, pointerEvents: 'none' },
  eyebrow: { fontSize: '12px', letterSpacing: '3px', textTransform: 'uppercase', color: B.gold, fontWeight: 600 },
  heroTitle: { fontSize: '44px', fontWeight: 700, lineHeight: 1.08, letterSpacing: '-1px', marginTop: '18px', maxWidth: '520px' },
  heroSub: { fontSize: '15px', opacity: 0.85, maxWidth: '480px', marginTop: '18px', lineHeight: 1.6 },
  rule: { width: '72px', height: '3px', background: B.gold, borderRadius: '2px', marginTop: '28px' },
  pills: { display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '28px' },
  pill: { display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '999px', fontSize: '12px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)' },
  formWrap: { display: 'grid', placeItems: 'center', padding: '32px', background: tokens.colorNeutralBackground1 },
  form: { width: '360px', display: 'grid', gap: '18px' }
})

export function Login({ info, onLogin }: { info: AppInfo | null; onLogin: (s: SessionInfo) => void }) {
  const s = useStyles()
  const { t } = useTranslation()
  const { lang, setLang } = useUi()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const submit = async () => {
    setBusy(true)
    setErr('')
    try {
      onLogin(await api('auth.login', { username, password }))
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className={s.root}>
      <TitleBar />
      <div className={s.body}>
        <div className={s.hero}>
          <div className={s.watermark}><PetraMark size={520} light /></div>
          <div>
            <Wordmark size={26} light />
            <div style={{ marginTop: 48 }} className={s.eyebrow}>{APP_CONFIG.tagline}</div>
            <div className={s.heroTitle}>{lang === 'bn' ? 'আপনার প্রকল্প, বিক্রয় ও হিসাব — এক জায়গায়' : 'Every project, sale and taka — in one place.'}</div>
            <div className={s.heroSub}>{t('setup.welcome')}</div>
            <div className={s.rule} />
            <div className={s.pills}>
              <span className={s.pill}><CloudOff16Regular /> {lang === 'bn' ? 'অফলাইনে কাজ করে' : 'Works offline'}</span>
              <span className={s.pill}><Translate16Regular /> বাংলা · English</span>
              <span className={s.pill}><ShieldCheckmark16Regular /> {lang === 'bn' ? 'অডিট ট্রেইল ও ব্যাকআপ' : 'Audit trail & backups'}</span>
            </div>
          </div>
          <DevelopedBy light size={11} />
        </div>
        <div className={s.formWrap}>
          <form className={s.form} onSubmit={(e) => (e.preventDefault(), submit())}>
            <div>
              <Title2 style={{ fontWeight: 700 }}>{t('login.welcome')}</Title2>
              <Text block style={{ color: tokens.colorNeutralForeground3, marginTop: 6 }}>{lang === 'bn' ? 'চালিয়ে যেতে সাইন ইন করুন' : 'Sign in to continue'}</Text>
            </div>
            {err && (
              <MessageBar intent="error">
                <MessageBarBody>{err}</MessageBarBody>
              </MessageBar>
            )}
            <Field label={t('login.username')}>
              <Input autoFocus value={username} onChange={(_, d) => setUsername(d.value)} contentBefore={<Person20Regular />} size="large" />
            </Field>
            <Field label={t('login.password')}>
              <Input type="password" value={password} onChange={(_, d) => setPassword(d.value)} contentBefore={<LockClosed20Regular />} size="large" />
            </Field>
            <Button appearance="primary" size="large" type="submit" disabled={busy || !username || !password}>
              {busy ? t('common.loading') : t('login.submit')}
            </Button>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `1px solid ${tokens.colorNeutralStroke3}`, paddingTop: 14 }}>
              <Dropdown aria-label={t('shell.language')} value={lang === 'bn' ? 'বাংলা' : 'English'} selectedOptions={[lang]} onOptionSelect={(_, d) => setLang(d.optionValue as 'en' | 'bn')} style={{ minWidth: 130 }} expandIcon={<Globe20Regular />}>
                <Option value="en">English</Option>
                <Option value="bn">বাংলা</Option>
              </Dropdown>
              <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>v{info?.version} · {info?.dbEngine?.toUpperCase()}</Caption1>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
