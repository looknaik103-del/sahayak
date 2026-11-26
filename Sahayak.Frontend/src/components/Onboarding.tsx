import { useMemo, useRef, useState } from 'react'
import { RecaptchaVerifier, signInWithPhoneNumber, type ConfirmationResult } from 'firebase/auth'
import { auth } from '../firebase'

type Module = 'everyday' | 'property'
type ServiceRole = 'customer' | 'provider' | 'agency'
type PropertyRole = 'buyer' | 'seller' | 'agent'

const copy = {
  en: {
    tagline: 'Everyday help. Property made simpler.',
    welcomeTitle: 'Good things start with a helping hand.',
    welcomeText: 'Book trusted everyday services and discover property opportunities — all in one place.',
    getStarted: 'Get started', signIn: 'Already have an account? Sign in',
    phoneTitle: 'Your number, your Saha-yak',
    phoneText: 'Enter your Indian mobile number. We’ll use it to set up your account.',
    continue: 'Continue', phonePlaceholder: '10-digit mobile number',
    otpTitle: 'Verify your mobile number', otpText: 'Enter the 6-digit code to continue.',
    otpPreview: 'A 6-digit verification code has been sent to your mobile number.',
    verify: 'Verify & continue', changeNumber: 'Change number',
    profileTitle: 'Let’s create your profile', profileText: 'A few details help us make Saha-yak more useful.',
    fullName: 'Full name', city: 'Your city', chooseCity: 'Choose your city',
    language: 'Preferred language', email: 'Email (optional)', saveContinue: 'Save & continue',
    modulesTitle: 'What brings you to Saha-yak?', modulesText: 'Choose one or both. You can switch between them anytime.',
    everyday: 'Everyday Services', everydayDesc: 'Book help or offer your skills and services.',
    property: 'Property Buy & Sell', propertyDesc: 'Discover, buy, sell or list properties.',
    chooseAtLeast: 'Choose at least one module to continue.',
    serviceRolesTitle: 'How will you use Everyday Services?', serviceRolesText: 'Select all that apply. You can add more roles later.',
    customer: 'Customer', customerDesc: 'Book services for your home or personal needs.',
    provider: 'Service Provider', providerDesc: 'Offer your skills and earn from your work.',
    agency: 'Business / Agency', agencyDesc: 'Manage a team of service professionals.',
    propertyRolesTitle: 'How will you use Property?', propertyRolesText: 'Select all that apply.',
    buyer: 'Buyer', buyerDesc: 'Find a property to purchase.',
    seller: 'Seller / Property Owner', sellerDesc: 'List a property you own.',
    agent: 'Agent / Broker', agentDesc: 'Help people discover the right property.',
    finish: 'Finish setup', selectRole: 'Choose at least one role to continue.',
    allSet: 'You’re all set!', allSetText: 'Your Saha-yak profile is ready to explore. You can update your choices later.',
    openApp: 'Explore Saha-yak', back: 'Back', step: 'STEP',
    switchLanguage: 'ಕನ್ನಡ', secure: 'Your details stay protected',
  },
  kn: {
    tagline: 'ದೈನಂದಿನ ಸಹಾಯ. ಆಸ್ತಿ ವ್ಯವಹಾರ ಇನ್ನಷ್ಟು ಸುಲಭ.',
    welcomeTitle: 'ಸಹಾಯದೊಂದಿಗೆ ಒಳ್ಳೆಯ ಆರಂಭ.',
    welcomeText: 'ದೈನಂದಿನ ಸೇವೆಗಳನ್ನು ಬುಕ್ ಮಾಡಿ, ಆಸ್ತಿ ಅವಕಾಶಗಳನ್ನು ಅನ್ವೇಷಿಸಿ — ಒಂದೇ ಅಪ್ಲಿಕೇಶನ್‌ನಲ್ಲಿ.',
    getStarted: 'ಪ್ರಾರಂಭಿಸಿ', signIn: 'ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ? ಲಾಗಿನ್ ಮಾಡಿ',
    phoneTitle: 'ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ', phoneText: 'ನಿಮ್ಮ ಭಾರತೀಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.',
    continue: 'ಮುಂದುವರಿಸಿ', phonePlaceholder: '10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
    otpTitle: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ಪರಿಶೀಲಿಸಿ', otpText: 'ಮುಂದುವರಿಸಲು 6 ಅಂಕಿಗಳ ಕೋಡ್ ನಮೂದಿಸಿ.',
    otpPreview: 'ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ 6 ಅಂಕಿಗಳ ಪರಿಶೀಲನಾ ಕೋಡ್ ಕಳುಹಿಸಲಾಗಿದೆ.',
    verify: 'ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಮುಂದುವರಿಸಿ', changeNumber: 'ಸಂಖ್ಯೆ ಬದಲಾಯಿಸಿ',
    profileTitle: 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ರಚಿಸೋಣ', profileText: 'ಕೆಲವು ವಿವರಗಳು Saha-yak ಅನ್ನು ನಿಮಗೆ ಉಪಯುಕ್ತವಾಗಿಸುತ್ತವೆ.',
    fullName: 'ಪೂರ್ಣ ಹೆಸರು', city: 'ನಿಮ್ಮ ನಗರ', chooseCity: 'ನಗರ ಆಯ್ಕೆಮಾಡಿ',
    language: 'ಆದ್ಯತೆಯ ಭಾಷೆ', email: 'ಇಮೇಲ್ (ಐಚ್ಛಿಕ)', saveContinue: 'ಉಳಿಸಿ ಮತ್ತು ಮುಂದುವರಿಸಿ',
    modulesTitle: 'ನೀವು Saha-yak ಗೆ ಏಕೆ ಬಂದಿದ್ದೀರಿ?', modulesText: 'ಒಂದು ಅಥವಾ ಎರಡನ್ನೂ ಆಯ್ಕೆಮಾಡಿ. ನಂತರ ಬದಲಾಯಿಸಬಹುದು.',
    everyday: 'ದೈನಂದಿನ ಸೇವೆಗಳು', everydayDesc: 'ಸೇವೆಗಳನ್ನು ಬುಕ್ ಮಾಡಿ ಅಥವಾ ನಿಮ್ಮ ಕೌಶಲ್ಯಗಳನ್ನು ನೀಡಿ.',
    property: 'ಆಸ್ತಿ ಖರೀದಿ ಮತ್ತು ಮಾರಾಟ', propertyDesc: 'ಆಸ್ತಿಗಳನ್ನು ಹುಡುಕಿ, ಖರೀದಿಸಿ, ಮಾರಾಟ ಮಾಡಿ ಅಥವಾ ಪಟ್ಟಿ ಮಾಡಿ.',
    chooseAtLeast: 'ಮುಂದುವರಿಸಲು ಕನಿಷ್ಠ ಒಂದು ವಿಭಾಗ ಆಯ್ಕೆಮಾಡಿ.',
    serviceRolesTitle: 'ದೈನಂದಿನ ಸೇವೆಗಳನ್ನು ಹೇಗೆ ಬಳಸುತ್ತೀರಿ?', serviceRolesText: 'ಅನ್ವಯಿಸುವ ಎಲ್ಲವನ್ನೂ ಆಯ್ಕೆಮಾಡಿ.',
    customer: 'ಗ್ರಾಹಕ', customerDesc: 'ಮನೆ ಅಥವಾ ವೈಯಕ್ತಿಕ ಅಗತ್ಯಗಳಿಗೆ ಸೇವೆ ಬುಕ್ ಮಾಡಿ.',
    provider: 'ಸೇವಾ ಪೂರೈಕೆದಾರ', providerDesc: 'ನಿಮ್ಮ ಕೌಶಲ್ಯಗಳನ್ನು ನೀಡಿ ಆದಾಯ ಗಳಿಸಿ.',
    agency: 'ವ್ಯವಹಾರ / ಏಜೆನ್ಸಿ', agencyDesc: 'ಸೇವಾ ವೃತ್ತಿಪರರ ತಂಡವನ್ನು ನಿರ್ವಹಿಸಿ.',
    propertyRolesTitle: 'ಆಸ್ತಿ ವಿಭಾಗವನ್ನು ಹೇಗೆ ಬಳಸುತ್ತೀರಿ?', propertyRolesText: 'ಅನ್ವಯಿಸುವ ಎಲ್ಲವನ್ನೂ ಆಯ್ಕೆಮಾಡಿ.',
    buyer: 'ಖರೀದಿದಾರ', buyerDesc: 'ಖರೀದಿಸಲು ಆಸ್ತಿಯನ್ನು ಹುಡುಕಿ.',
    seller: 'ಮಾರಾಟಗಾರ / ಮಾಲೀಕ', sellerDesc: 'ನಿಮ್ಮ ಸ್ವಂತ ಆಸ್ತಿಯನ್ನು ಪಟ್ಟಿ ಮಾಡಿ.',
    agent: 'ಏಜೆಂಟ್ / ಬ್ರೋಕರ್', agentDesc: 'ಗ್ರಾಹಕರಿಗೆ ಸೂಕ್ತ ಆಸ್ತಿ ಹುಡುಕಲು ಸಹಾಯ ಮಾಡಿ.',
    finish: 'ಸೆಟಪ್ ಪೂರ್ಣಗೊಳಿಸಿ', selectRole: 'ಮುಂದುವರಿಸಲು ಕನಿಷ್ಠ ಒಂದು ಪಾತ್ರ ಆಯ್ಕೆಮಾಡಿ.',
    allSet: 'ಎಲ್ಲವೂ ಸಿದ್ಧವಾಗಿದೆ!', allSetText: 'ನಿಮ್ಮ Saha-yak ಪ್ರೊಫೈಲ್ ಸಿದ್ಧವಾಗಿದೆ. ನಿಮ್ಮ ಆಯ್ಕೆಗಳನ್ನು ನಂತರ ಬದಲಾಯಿಸಬಹುದು.',
    openApp: 'Saha-yak ಬಳಸಿ', back: 'ಹಿಂದೆ', step: 'ಹಂತ',
    switchLanguage: 'English', secure: 'ನಿಮ್ಮ ವಿವರಗಳು ಸುರಕ್ಷಿತವಾಗಿರುತ್ತವೆ',
  },
}

const serviceRoles: { id: ServiceRole; icon: string }[] = [
  { id: 'customer', icon: '⌂' }, { id: 'provider', icon: '⚒' }, { id: 'agency', icon: '▦' },
]
const propertyRoles: { id: PropertyRole; icon: string }[] = [
  { id: 'buyer', icon: '⌕' }, { id: 'seller', icon: '⌂' }, { id: 'agent', icon: '◇' },
]

export default function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0)
  const [language, setLanguage] = useState<'en' | 'kn'>('en')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null)
  const [firebaseUid, setFirebaseUid] = useState('')
  const [isSendingOtp, setIsSendingOtp] = useState(false)
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false)
  const recaptchaVerifier = useRef<RecaptchaVerifier | null>(null)
  const [name, setName] = useState('')
  const [city, setCity] = useState('')
  const [email, setEmail] = useState('')
  const [modules, setModules] = useState<Module[]>([])
  const [serviceSelected, setServiceSelected] = useState<ServiceRole[]>([])
  const [propertySelected, setPropertySelected] = useState<PropertyRole[]>([])
  const [error, setError] = useState('')
  const t = copy[language]
  const labels: Record<string, string> = t
  const propertyLabels: Record<PropertyRole, string> = { buyer: t.buyer, seller: t.seller, agent: t.agent }
  const propertyDescriptions: Record<PropertyRole, string> = { buyer: t.buyerDesc, seller: t.sellerDesc, agent: t.agentDesc }
  const totalSteps = useMemo(() => 4 + (modules.includes('everyday') ? 1 : 0) + (modules.includes('property') ? 1 : 0), [modules])

  const toggle = <T extends string,>(value: T, values: T[], setter: (next: T[]) => void) => {
    setter(values.includes(value) ? values.filter(x => x !== value) : [...values, value])
  }
  const sendOtp = async () => {
    if (phone.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.')
      return
    }
    setError('')
    setIsSendingOtp(true)
    try {
      if (!recaptchaVerifier.current) {
        recaptchaVerifier.current = new RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' })
      }
      const result = await signInWithPhoneNumber(auth, '+91' + phone, recaptchaVerifier.current)
      setConfirmationResult(result)
      setOtp('')
      setStep(2)
    } catch (err) {
      console.error('Firebase phone authentication error:', err)
      recaptchaVerifier.current?.clear()
      recaptchaVerifier.current = null
      setError(err instanceof Error ? err.message : 'Unable to send OTP. Please try again.')
    } finally {
      setIsSendingOtp(false)
    }
  }

  const verifyOtp = async () => {
    if (otp.length !== 6) {
      setError('Enter the 6-digit verification code.')
      return
    }
    if (!confirmationResult) {
      setError('Please request a new verification code.')
      return
    }
    setError('')
    setIsVerifyingOtp(true)
    try {
      const credential = await confirmationResult.confirm(otp)
      setFirebaseUid(credential.user.uid)
      setStep(3)
    } catch (err) {
      console.error('Firebase OTP verification error:', err)
      setError(err instanceof Error ? err.message : 'Invalid verification code. Please try again.')
    } finally {
      setIsVerifyingOtp(false)
    }
  }

  const nextFromModules = () => {
    if (!modules.length) { setError(t.chooseAtLeast); return }
    setError('')
    setStep(modules.includes('everyday') ? 4 : 5)
  }
  const finish = () => {
    const profile = {
      phone: '+91' + phone, firebaseUid, phoneVerified: true, name, city, email, language, modules,
      roles: { everyday: serviceSelected, property: propertySelected },
      setupComplete: true,
    }
    localStorage.setItem('sahayak.profile', JSON.stringify(profile))
    onComplete()
  }

  const progress = step <= 1 ? 0 : Math.min(100, ((step - 1) / Math.max(1, totalSteps - 1)) * 100)

  return (
    <div className="onboarding">
      <header className="ob-nav">
        <button className="ob-brand" onClick={() => setStep(0)} aria-label="Saha-yak home">
          <span className="ob-brand-mark">s.</span><span>Saha-yak</span>
        </button>
        <div className="ob-nav-right">
          <span className="ob-secure">✦ {t.secure}</span>
          <button className="ob-language" onClick={() => setLanguage(language === 'en' ? 'kn' : 'en')}>{t.switchLanguage}</button>
        </div>
      </header>

      <main className="ob-main">
        <div className="ob-shell">
          {step > 0 && step < 7 && <div className="ob-progress-wrap"><div className="ob-progress-label"><span>{t.step} {step} / {totalSteps}</span><span>{Math.round(progress)}%</span></div><div className="ob-progress"><i style={{ width: progress + '%' }} /></div></div>}

          {step === 0 && <section className="ob-welcome">
            <div className="ob-welcome-copy">
              <span className="ob-kicker"><i /> ONE APP. MANY POSSIBILITIES.</span>
              <h1>{t.welcomeTitle}</h1>
              <p>{t.welcomeText}</p>
              <div className="ob-actions"><button className="ob-btn ob-btn-primary" onClick={() => setStep(1)}>{t.getStarted} <span>→</span></button><button className="ob-text-btn" onClick={() => setStep(1)}>{t.signIn}</button></div>
              <div className="ob-trust"><span>✓</span> {t.secure}</div>
            </div>
            <div className="ob-hero-art" aria-label="Saha-yak services and property illustration">
              <div className="ob-orbit ob-orbit-one" /><div className="ob-orbit ob-orbit-two" />
              <div className="ob-art-sun" />
              <div className="ob-house"><div className="ob-roof" /><div className="ob-house-body"><div className="ob-window" /><div className="ob-door" /><div className="ob-house-base" /></div></div>
              <div className="ob-art-card ob-card-service"><span>⚒</span><b>Everyday help</b><small>Right when you need it</small></div>
              <div className="ob-art-card ob-card-property"><span>⌂</span><b>Property solutions</b><small>Find your next place</small></div>
              <div className="ob-art-leaf">✦</div>
            </div>
          </section>}

          {step === 1 && <section className="ob-form-card">
            <span className="ob-step-icon">↗</span><span className="ob-kicker">WELCOME TO SAHA-YAK</span>
            <h1>{t.phoneTitle}</h1><p>{t.phoneText}</p>
            <label className="ob-label">Mobile number</label>
            <div className="ob-phone-field"><span>🇮🇳 +91</span><input value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="numeric" placeholder={t.phonePlaceholder} /></div>
            <div id="recaptcha-container" />
            {error && <div className="ob-error">{error}</div>}
            <button className="ob-btn ob-btn-primary ob-full" onClick={sendOtp} disabled={isSendingOtp}>{isSendingOtp ? 'Sending OTP…' : t.continue} <span>→</span></button>
            <button className="ob-back-link" onClick={() => setStep(0)}>← {t.back}</button>
          </section>}

          {step === 2 && <section className="ob-form-card">
            <span className="ob-step-icon">✉</span><span className="ob-kicker">MOBILE VERIFICATION</span>
            <h1>{t.otpTitle}</h1><p>{t.otpText} <b>+91 {phone}</b></p>
            <div className="ob-otp-field"><input aria-label="Six digit OTP" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" maxLength={6} placeholder="• • • • • •" /></div>
            <div className="ob-preview-note">ⓘ {t.otpPreview}</div>
            {error && <div className="ob-error">{error}</div>}
            <button className="ob-btn ob-btn-primary ob-full" onClick={verifyOtp} disabled={isVerifyingOtp}>{isVerifyingOtp ? 'Verifying…' : t.verify} <span>→</span></button>
            <button className="ob-back-link" onClick={() => { setConfirmationResult(null); setOtp(''); setError(''); setStep(1) }}>← {t.changeNumber}</button>
          </section>}

          {step === 3 && <section className="ob-form-card ob-profile-card">
            <span className="ob-step-icon">☺</span><span className="ob-kicker">YOUR SAHA-YAK PROFILE</span>
            <h1>{t.profileTitle}</h1><p>{t.profileText}</p>
            <label className="ob-label">{t.fullName}</label><input className="ob-input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Lokesh Naik" />
            <label className="ob-label">{t.city}</label><select className="ob-input" value={city} onChange={e => setCity(e.target.value)}><option value="">{t.chooseCity}</option><option>Bengaluru</option><option>Kumta</option><option>Honnavar</option><option>Bhatkal</option><option>Other</option></select>
            <label className="ob-label">{t.email}</label><input className="ob-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
            <label className="ob-label">{t.language}</label><div className="ob-choice-row"><button className={language === 'en' ? 'selected' : ''} onClick={() => setLanguage('en')}>English</button><button className={language === 'kn' ? 'selected' : ''} onClick={() => setLanguage('kn')}>ಕನ್ನಡ</button></div>
            {error && <div className="ob-error">{error}</div>}
            <button className="ob-btn ob-btn-primary ob-full" onClick={() => { if (!name.trim() || !city) { setError('Please enter your name and choose a city.'); return } setError(''); setStep(3.5) }}>{t.saveContinue} <span>→</span></button>
          </section>}

          {step === 3.5 && <section className="ob-form-card ob-select-card">
            <span className="ob-kicker">PERSONALISE YOUR EXPERIENCE</span><h1>{t.modulesTitle}</h1><p>{t.modulesText}</p>
            <button className={'ob-module-card ' + (modules.includes('everyday') ? 'is-selected' : '')} onClick={() => toggle('everyday', modules, setModules)}>
              <span className="ob-module-icon service-icon">⚒</span><span className="ob-module-copy"><b>{t.everyday}</b><small>{t.everydayDesc}</small></span><span className="ob-check">{modules.includes('everyday') ? '✓' : ''}</span>
            </button>
            <button className={'ob-module-card ' + (modules.includes('property') ? 'is-selected' : '')} onClick={() => toggle('property', modules, setModules)}>
              <span className="ob-module-icon property-icon">⌂</span><span className="ob-module-copy"><b>{t.property}</b><small>{t.propertyDesc}</small></span><span className="ob-check">{modules.includes('property') ? '✓' : ''}</span>
            </button>
            {error && <div className="ob-error">{error}</div>}
            <button className="ob-btn ob-btn-primary ob-full" onClick={nextFromModules}>{t.continue} <span>→</span></button><button className="ob-back-link" onClick={() => setStep(3)}>← {t.back}</button>
          </section>}

          {step === 4 && modules.includes('everyday') && <section className="ob-form-card ob-select-card">
            <span className="ob-kicker">EVERYDAY SERVICES</span><h1>{t.serviceRolesTitle}</h1><p>{t.serviceRolesText}</p>
            {serviceRoles.map(role => <button key={role.id} className={'ob-role-card ' + (serviceSelected.includes(role.id) ? 'is-selected' : '')} onClick={() => toggle(role.id, serviceSelected, setServiceSelected)}><span className="ob-role-icon">{role.icon}</span><span className="ob-module-copy"><b>{labels[role.id]}</b><small>{labels[role.id + 'Desc']}</small></span><span className="ob-check">{serviceSelected.includes(role.id) ? '✓' : ''}</span></button>)}
            {error && <div className="ob-error">{error}</div>}
            <button className="ob-btn ob-btn-primary ob-full" onClick={() => { if (!serviceSelected.length) { setError(t.selectRole); return } setError(''); setStep(modules.includes('property') ? 5 : 6) }}>{t.continue} <span>→</span></button><button className="ob-back-link" onClick={() => setStep(3.5)}>← {t.back}</button>
          </section>}

          {step === 5 && modules.includes('property') && <section className="ob-form-card ob-select-card">
            <span className="ob-kicker">PROPERTY BUY & SELL</span><h1>{t.propertyRolesTitle}</h1><p>{t.propertyRolesText}</p>
            {propertyRoles.map(role => <button key={role.id} className={'ob-role-card ' + (propertySelected.includes(role.id) ? 'is-selected' : '')} onClick={() => toggle(role.id, propertySelected, setPropertySelected)}><span className="ob-role-icon">{role.icon}</span><span className="ob-module-copy"><b>{propertyLabels[role.id]}</b><small>{propertyDescriptions[role.id]}</small></span><span className="ob-check">{propertySelected.includes(role.id) ? '✓' : ''}</span></button>)}
            {error && <div className="ob-error">{error}</div>}
            <button className="ob-btn ob-btn-primary ob-full" onClick={() => { if (!propertySelected.length) { setError(t.selectRole); return } setError(''); setStep(6) }}>{t.continue} <span>→</span></button><button className="ob-back-link" onClick={() => setStep(modules.includes('everyday') ? 4 : 3.5)}>← {t.back}</button>
          </section>}

          {step === 6 && <section className="ob-form-card ob-success-card">
            <div className="ob-success-mark">✓</div><span className="ob-kicker">SAHA-YAK IS READY</span><h1>{t.allSet}</h1><p>{t.allSetText}</p>
            <div className="ob-summary">{modules.map(m => <span key={m}>{m === 'everyday' ? '⚒ ' + t.everyday : '⌂ ' + t.property}</span>)}</div>
            <button className="ob-btn ob-btn-primary ob-full" onClick={finish}>{t.openApp} <span>→</span></button>
          </section>}
        </div>
      </main>
      <footer className="ob-footer">© {new Date().getFullYear()} Saha-yak <span>•</span> Made to make everyday easier</footer>
    </div>
  )
}
