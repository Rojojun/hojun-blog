import './App.css'

function App() {

  return (
    <>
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

      <main>
        <h1>기록과 탐구</h1>
        <p>개발하며 배운 내용을 기록합니다.</p>
      </main>
    </>
  )
}

export default App
