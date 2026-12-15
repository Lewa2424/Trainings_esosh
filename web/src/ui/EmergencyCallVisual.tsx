import { t } from '../content/i18n'

/** Static informational illustration for module 03 — no real telephony. */
export function EmergencyCallVisual() {
  return (
    <div className="info-emergency">
      <div className="info-emergency__stage">
        <div className="info-emergency__row">
          <div className="info-emergency__phone" aria-hidden={false}>
            <div className="info-emergency__bezel">
              <div className="info-emergency__notch" aria-hidden />
              <div className="info-emergency__screen">
                <p className="info-emergency__screen-title">
                  {t('m03.phone.title')}
                </p>

                <div className="info-emergency__number-block">
                  <span className="info-emergency__icon" aria-hidden>
                    <AmbulanceIcon />
                  </span>
                  <p className="info-emergency__number">
                    <span className="info-emergency__digits">103</span>
                    <span className="info-emergency__number-label">
                      {t('m03.phone.103')}
                    </span>
                  </p>
                </div>

                <div className="info-emergency__divider" aria-hidden />

                <div className="info-emergency__number-block">
                  <span className="info-emergency__icon" aria-hidden>
                    <ShieldIcon />
                  </span>
                  <p className="info-emergency__number">
                    <span className="info-emergency__digits">112</span>
                    <span className="info-emergency__number-label">
                      {t('m03.phone.112')}
                    </span>
                  </p>
                </div>
              </div>
            </div>
            <p className="info-emergency__sim-note">{t('m03.phone.simNote')}</p>
          </div>

          <aside className="info-emergency__memo" aria-labelledby="m03-memo-title">
            <h2 id="m03-memo-title" className="info-emergency__memo-title">
              {t('m03.memo.title')}
            </h2>
            <ul className="info-emergency__memo-list">
              <li>
                <PinIcon />
                <span>{t('m03.memo.where')}</span>
              </li>
              <li>
                <AlertIcon />
                <span>{t('m03.memo.what')}</span>
              </li>
              <li>
                <PeopleIcon />
                <span>{t('m03.memo.count')}</span>
              </li>
              <li>
                <HeartIcon />
                <span>{t('m03.memo.state')}</span>
              </li>
              <li>
                <HazardIcon />
                <span>{t('m03.memo.hazards')}</span>
              </li>
              <li>
                <PhoneIcon />
                <span>{t('m03.memo.contact')}</span>
              </li>
            </ul>
          </aside>
        </div>

        <section
          className="info-emergency__dialog"
          aria-labelledby="m03-dialog-title"
        >
          <h2 id="m03-dialog-title" className="info-emergency__dialog-title">
            {t('m03.dialog.title')}
          </h2>
          <ol className="info-emergency__dialog-list">
            <li>
              <span className="info-emergency__role">
                {t('m03.dialog.role.dispatcher')}
              </span>
              <p>{t('m03.dialog.t1')}</p>
            </li>
            <li>
              <span className="info-emergency__role info-emergency__role--caller">
                {t('m03.dialog.role.caller')}
              </span>
              <p>{t('m03.dialog.t2')}</p>
            </li>
            <li>
              <span className="info-emergency__role">
                {t('m03.dialog.role.dispatcher')}
              </span>
              <p>{t('m03.dialog.t3')}</p>
            </li>
            <li>
              <span className="info-emergency__role info-emergency__role--caller">
                {t('m03.dialog.role.caller')}
              </span>
              <p>{t('m03.dialog.t4')}</p>
            </li>
            <li>
              <span className="info-emergency__role">
                {t('m03.dialog.role.dispatcher')}
              </span>
              <p>{t('m03.dialog.t5')}</p>
            </li>
          </ol>
        </section>

        <p className="info-emergency__stay">
          <HeadsetIcon />
          <span>{t('m03.stay.banner')}</span>
        </p>
      </div>
    </div>
  )
}

function AmbulanceIcon() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" aria-hidden>
      <rect x="3" y="9" width="14" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M17 12h3l1 3v2h-4v-5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="7.5" cy="18" r="1.6" fill="currentColor" />
      <circle cx="17.5" cy="18" r="1.6" fill="currentColor" />
      <path d="M8 12v3M6.5 13.5h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" aria-hidden>
      <path
        d="M12 3 5 6v5c0 4.5 3 7.8 7 9 4-1.2 7-4.5 7-9V6l-7-3Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M12 9v4M12 15.5h.01" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden>
      <path
        d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="12" cy="11" r="2" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden>
      <path d="M12 4 3 19h18L12 4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12 10v4M12 16.5h.01" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function PeopleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden>
      <circle cx="9" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="16" cy="9" r="2" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M4 18c0-2.5 2.2-4 5-4s5 1.5 5 4M14 18c.3-1.8 1.8-3 4-3 1.5 0 2.7.5 3.3 1.3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden>
      <path
        d="M12 19s-6.5-4.1-8.5-7.2C1.8 9.5 3 6.5 6 6c1.7-.3 3.2.5 4 1.7C10.8 6.5 12.3 5.7 14 6c3 .5 4.2 3.5 2.5 5.8C14.5 14.9 12 19 12 19Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function HazardIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden>
      <path
        d="M4 19h16L12 4 4 19Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M12 10v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="12" cy="16.2" r="0.9" fill="currentColor" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden>
      <path
        d="M8 3h3l1.2 3.2-1.8 1.2a12 12 0 0 0 5.2 5.2l1.2-1.8L20 12v3a2 2 0 0 1-2.2 2A15 15 0 0 1 5 7.2 2 2 0 0 1 7 5h1Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function HeadsetIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden>
      <path
        d="M4 13v-1a8 8 0 0 1 16 0v1"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <rect x="3" y="12" width="4" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <rect x="17" y="12" width="4" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M21 17h1a1 1 0 0 1 1 1v0a2 2 0 0 1-2 2h-2" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}
