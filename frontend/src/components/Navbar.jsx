
function Navbar({ currentPage, onNavigate }) {
  return (
    <header className="navbar">
      <a
        href="#home"
        className="navbar-logo"
        onClick={() => onNavigate('home')}
      >
        Book<span>Haven.</span>
      </a>

      <nav className="navbar-links">
        <a
          href="#home"
          className={currentPage === 'home' ? 'active' : ''}
          aria-current={currentPage === 'home' ? 'page' : undefined}
          onClick={() => onNavigate('home')}
        >
          Home
        </a>

        <a
          href="#discover"
          onClick={() => {
            onNavigate('home')
            setTimeout(() => {
              document.getElementById('discover')?.scrollIntoView({
                behavior: 'smooth'
              })
            }, 0)
          }}
        >
          Discover
        </a>

        <a
          href="#saved-books"
          className={currentPage === 'saved' ? 'active' : ''}
          aria-current={currentPage === 'saved' ? 'page' : undefined}
          onClick={() => onNavigate('saved')}
        >
          My Books
        </a>
      </nav>

      <button
        type="button"
        className="navbar-button"
        onClick={() => onNavigate('home')}
      >
        Explore Books
      </button>
    </header>
  )
}

export default Navbar
