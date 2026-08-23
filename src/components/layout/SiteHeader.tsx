const SiteHeader = () => (
  <header className="site-header">
    <a className="site-logo" href="/">
      <span>R/</span>
      rojojun.dev
    </a>

    <nav aria-label="주요 메뉴">
      <a href="/">Posts</a>
      <a href="/about">About</a>
      <a href="https://github.com/rojojun" target="_blank" rel="noreferrer">GitHub</a>
    </nav>
  </header>
)

export { SiteHeader }
