import { resolveAssetSrc } from '../../assets/characterKit'
import { t } from '../../content/i18n'

export type AedDeviceScreen =
  | 'off'
  | 'attach-pads'
  | 'analyzing'
  | 'shock-advised'
  | 'no-shock'
  | 'shock-delivered'
  | 'resume-cpr'
  | 'stand-clear'

interface Props {
  screen: AedDeviceScreen
  powered: boolean
  shockArmed: boolean
  /** Shock button only works when armed and enabled */
  shockEnabled: boolean
  powerEnabled: boolean
  onPower: () => void
  onShock: () => void
  /** Attempt to press inactive shock — recorded by parent */
  onShockBlocked?: () => void
  className?: string
}

const SCREEN_KEYS: Record<AedDeviceScreen, string> = {
  off: 'm10.device.screen.off',
  'attach-pads': 'm10.device.screen.attach',
  analyzing: 'm10.device.screen.analyzing',
  'shock-advised': 'm10.device.screen.shockAdvised',
  'no-shock': 'm10.device.screen.noShock',
  'shock-delivered': 'm10.device.screen.shockDone',
  'resume-cpr': 'm10.device.screen.resumeCpr',
  'stand-clear': 'm10.device.screen.standClear',
}

/**
 * Conditional semi-automatic AED face: power + shock overlays on device art.
 * Commands are always shown as Ukrainian text (sound optional / not required).
 */
export function AedDevicePanel({
  screen,
  powered,
  shockArmed,
  shockEnabled,
  powerEnabled,
  onPower,
  onShock,
  onShockBlocked,
  className,
}: Props) {
  function handleShock() {
    if (shockEnabled && shockArmed) {
      onShock()
      return
    }
    onShockBlocked?.()
  }

  return (
    <div className={['aed-device', className].filter(Boolean).join(' ')}>
      <div className="aed-device__frame">
        <img
          className="aed-device__img"
          src={resolveAssetSrc('aed-device-front')}
          alt=""
          draggable={false}
        />
        <div
          className={[
            'aed-device__lcd',
            powered ? 'is-on' : 'is-off',
          ].join(' ')}
          role="status"
          aria-live="polite"
        >
          <p className="aed-device__lcd-text">{t(SCREEN_KEYS[screen])}</p>
        </div>
        <button
          type="button"
          className={[
            'aed-device__btn',
            'aed-device__btn--power',
            powered ? 'is-on' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          disabled={!powerEnabled}
          aria-label={t('m10.device.powerAria')}
          onClick={onPower}
        />
        <button
          type="button"
          className={[
            'aed-device__btn',
            'aed-device__btn--shock',
            shockArmed && shockEnabled ? 'is-armed' : 'is-inactive',
          ].join(' ')}
          aria-disabled={!shockEnabled || !shockArmed}
          aria-label={t('m10.device.shockAria')}
          onClick={handleShock}
        />
      </div>
      <p className="aed-device__caption">{t('m10.device.caption')}</p>
    </div>
  )
}
