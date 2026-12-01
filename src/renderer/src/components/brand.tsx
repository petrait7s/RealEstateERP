import { tokens } from '@fluentui/react-components'
import { APP_CONFIG } from '@shared/app-config'
import mark from '../assets/petra-mark.png'
import markWhite from '../assets/petra-mark-white.png'
import appIcon from '../assets/app-icon.png'

export { mark, markWhite, appIcon }

/** PETRA developer mark. */
export function PetraMark({ size = 28, light = false }: { size?: number; light?: boolean }) {
  return <img src={light ? markWhite : mark} alt="PETRA" style={{ height: size, width: 'auto', display: 'block' }} draggable={false} />
}

/** Product wordmark: EstateOS with a gold underline. */
export function Wordmark({ size = 20, light = false }: { size?: number; light?: boolean }) {
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', lineHeight: 1 }}>
      <span style={{ fontFamily: 'Montserrat', fontWeight: 700, fontSize: size, letterSpacing: '-0.3px', color: light ? '#fff' : tokens.colorNeutralForeground1 }}>
        Estate<span style={{ color: APP_CONFIG.brand.gold }}>OS</span>
      </span>
    </span>
  )
}

/** "Developed by PETRA" credit line. */
export function DevelopedBy({ light = false, size = 11 }: { light?: boolean; size?: number }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: size, letterSpacing: '0.6px', textTransform: 'uppercase', color: light ? 'rgba(255,255,255,0.75)' : tokens.colorNeutralForeground3 }}>
      Developed by {light ? <PetraMark size={size + 5} light /> : <img src={appIcon} alt="" style={{ width: size + 7, height: size + 7, borderRadius: 3 }} />} <b style={{ letterSpacing: '1.5px' }}>{APP_CONFIG.vendor}</b>
    </span>
  )
}
