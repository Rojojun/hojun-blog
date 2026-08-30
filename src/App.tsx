import './App.css'
import AppLayout from './components/layout/AppLayout'
import { HomePage } from './pages/HomePage';

export const App = () => (
  <AppLayout>
    <HomePage />
  </AppLayout >
);
// function App() {
//
//   return (
//     <>
//       <header className="site-header">
//         <a className="site-logo" href="/">
//           <span>R/</span>
//           rojojun.dev
//         </a>
//
//         <nav aria-label="주요 메뉴">
//           <a href="/">Posts</a>
//           <a href="/about">About</a>
//           <a href="https://github.com/rojojun" target="_blank" rel="noreferrer">GitHub</a>
//         </nav>
//       </header>
//
//       <main className="home">
//         <section className="intro">
//           <h1>기록과 탐구</h1>
//           <p className="intro-description">
//             개발하며 마주친 문제와 배운 내용을 기록합니다.
//             Java, Spring 그리고 기술에 관해 씁니다.
//           </p>
//         </section>
//       </main>
//     </>
//   )
// }

export default App
