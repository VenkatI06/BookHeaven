
import { useState } from 'react'
import Home from './pages/Home.jsx'
import SavedBooks from './pages/SavedBooks.jsx'
import Navbar from './components/Navbar.jsx'
import './App.css'

function App() {
  const [currentPage, setCurrentPage] = useState('home')

  return (
    <div className="app-shell">
      <Navbar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
      />

      <main>
        {currentPage === 'home' ? (
          <Home />
        ) : (
          <SavedBooks onNavigate={setCurrentPage} />
        )}
      </main>
    </div>
  )
}

export default App
