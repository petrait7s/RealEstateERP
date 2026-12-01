import { useEffect, useState, type ReactNode } from 'react'
import { makeStyles, tokens, Text } from '@fluentui/react-components'
import { Subtract16Regular, Square16Regular, SquareMultiple16Regular, Dismiss16Regular } from '@fluentui/react-icons'
import { APP_CONFIG } from '@shared/app-config'
import { onEvent } from '../lib/api'
import { appIcon } from '../components/brand'

const useStyles = makeStyles({
  bar: { height: '36px', display: 'flex', alignItems: 'center', gap: '8px', paddingLeft: '12px', background: tokens.colorNeutralBackground3, borderBottom: `1px solid ${tokens.colorNeutralStroke3}`, flexShrink: 0 },
  title: { fontSize: '12px', color: tokens.colorNeutralForeground2, whiteSpace: 'nowrap' },
  center: { flex: 1, display: 'flex', justifyContent: 'center', minWidth: 0 },
  btns: { display: 'flex', height: '100%' },
  btn: { width: '46px', height: '100%', border: 'none', background: 'transparent', color: tokens.colorNeutralForeground1, display: 'grid', placeItems: 'center', cursor: 'default', ':hover': { background: tokens.colorSubtleBackgroundHover } },
  close: { ':hover': { background: '#c42b1c', color: 'white' } }
})

export function TitleBar({ children, right }: { children?: ReactNode; right?: ReactNode }) {
  const s = useStyles()
  const [max, setMax] = useState(false)
  useEffect(() => {
    window.api.isMaximized().then(setMax)
    return onEvent<{ maximized: boolean }>('window:maximized', (p) => setMax(p.maximized))
  }, [])
  const mac = window.api.platform === 'darwin'
  return (
    <div className={`${s.bar} drag`} onDoubleClick={() => window.api.window('maximize')} style={mac ? { paddingLeft: 80 } : undefined}>
      <img src={appIcon} alt="" style={{ width: 18, height: 18, borderRadius: 4 }} draggable={false} />
      <Text className={s.title} style={{ fontWeight: 600 }}>{APP_CONFIG.name}</Text>
      <div className={s.center}>{children}</div>
      {right}
      {!mac && (
        <div className={`${s.btns} nodrag`}>
          <button className={s.btn} aria-label="Minimize" onClick={() => window.api.window('minimize')}>
            <Subtract16Regular />
          </button>
          <button className={s.btn} aria-label="Maximize" onClick={() => window.api.window('maximize')}>
            {max ? <SquareMultiple16Regular /> : <Square16Regular />}
          </button>
          <button className={`${s.btn} ${s.close}`} aria-label="Close" onClick={() => window.api.window('close')}>
            <Dismiss16Regular />
          </button>
        </div>
      )}
    </div>
  )
}
