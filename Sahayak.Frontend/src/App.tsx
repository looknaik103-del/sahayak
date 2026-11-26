import { useEffect, useState } from 'react'
import Navigation from './components/Navigation'
import HomePage from './pages/HomePage'
import AboutPage from './pages/AboutPage'
import ServicesPage from './pages/ServicesPage'
import RegisterPage from './pages/RegisterPage'
import ConfirmationPage from './pages/ConfirmationPage'
import AdminPage from './pages/AdminPage'
import Footer from './components/Footer'
import Onboarding from './components/Onboarding'

function App() {
  const [currentPage, setCurrentPage] = useState('home')
  const [confirmationData, setConfirmationData] = useState<any>(null)
  const [showOnboarding, setShowOnboarding] = useState(() => !localStorage.getItem('sahayak.profile'))

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [currentPage])

  if (showOnboarding) {
    return <Onboarding onComplete={() => setShowOnboarding(false)} />
  }

  return (
    <div className="app">
      <Navigation currentPage={currentPage} onPageChange={setCurrentPage} />
      <main>
        {currentPage === 'home' && <HomePage onNavigate={setCurrentPage} />}
        {currentPage === 'about' && <AboutPage />}
        {currentPage === 'services' && <ServicesPage onNavigate={setCurrentPage} />}
        {currentPage === 'register' && <RegisterPage onNavigate={setCurrentPage} onConfirm={setConfirmationData} />}
        {currentPage === 'confirm' && <ConfirmationPage data={confirmationData} onNavigate={setCurrentPage} />}
        {currentPage === 'admin' && <AdminPage onNavigate={setCurrentPage} />}
      </main>
      <Footer />
    </div>
  )
}

export default App
