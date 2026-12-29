import { Studio } from './Studio'
import { en } from './copy'
import { NavLink, Link, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { Featured, Templates, Language, Guide, Saved, How } from './Pages'
import { Recipient, ShortGift } from './Gift'
import { Modal, Icon } from './UI'
import Builder, { Tour } from './Builder'
import { use } from './model'
import './atelier.css'
import { CircleHelp, Menu, Music2, Flower2, BookOpen } from 'lucide-react'
import { BouquetHero, BowMark } from './Hero'
import { nav, routes } from './copy'
function Logo() {
  return (
    <Link to="/" className="logo">
      <BowMark size={43} />
      {en.maisonFleur}
    </Link>
  )
}
function Header() {
  const [mode, display] = useState(''),
    [playing, toggle] = useState(false)
  const music = useRef<() => void>(null)
  function sound() {
    if (playing) {
      music.current?.()
      toggle(false)
      return
    }
    const ctx = new AudioContext()
    let beat = 0
    function note() {
      const chord = [
        [53, 60, 64, 69, 72],
        [50, 57, 60, 65, 69],
        [46, 53, 60, 62, 65],
        [48, 55, 59, 62, 67],
      ][Math.floor(beat / 8) % 4]
      const pitch = chord[beat % 8 === 0 ? 0 : 1 + Math.floor(Math.random() * 4)]
      const node = ctx.createOscillator(),
        gain = ctx.createGain(),
        now = ctx.currentTime
      node.frequency.value = 440 * 2 ** ((pitch - 69) / 12)
      gain.gain.setValueAtTime(0, now)
      gain.gain.linearRampToValueAtTime(0.045, now + 0.05)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.3)
      node.connect(gain).connect(ctx.destination)
      node.start()
      node.stop(now + 2.4)
      beat++
    }
    note()
    const t = setInterval(note, 515)
    music.current = () => {
      clearInterval(t)
      ctx.close()
    }
    toggle(true)
  }
  useEffect(() => () => music.current?.(), [])
  const links = nav.map((n, i) => (
    <NavLink key={n} onClick={() => display('')} to={routes[i]}>
      {n}
    </NavLink>
  ))
  return (
    <header>
      <div className="headrow">
        <Logo />
        <nav>{links}</nav>
        <div className="head-actions">
          <Icon label={playing ? en.pauseMusic : en.playMusic} active={playing} onClick={sound}>
            <Music2 />
          </Icon>
          <Icon label={en.help} onClick={() => display(en.help)}>
            <CircleHelp />
          </Icon>
          <button className="icon hamburger" aria-label={en.menu} onClick={() => display(en.menu)}>
            <Menu />
          </button>
        </div>
      </div>
      {mode && (
        <Modal title={mode} close={() => display('')}>
          {mode === en.menu ? (
            <div className="mobile-menu">
              {links}
              <button onClick={sound}>{playing ? en.pauseMusic : en.playMusic}</button>
              <button onClick={() => display(en.help)}>{en.help}</button>
            </div>
          ) : (
            <>
              <button
                className="btn"
                onClick={() => {
                  display('')
                  use.setState({ tip: 0 })
                }}
              >
                {en.replayTips}
              </button>
              <Link className="btn outline" to="/guide" onClick={() => display('')}>
                {en.guideFrequentlyAskedQuestions}
              </Link>
            </>
          )}
        </Modal>
      )}
    </header>
  )
}
function Home() {
  return (
    <main>
      <section className="hero">
        <div className="petals" aria-hidden>
          {[
            [6, 18, 37, 24],
            [12, 74, -45, 19],
            [37, 11, -28, 15],
            [48, 81, 27, 29],
            [52, 34, 63, 17],
            [91, 21, 36, 23],
            [88, 66, -40, 29],
            [78, 88, 48, 16],
            [95, 88, 41, 15],
            [4, 49, -21, 14],
            [63, 76, -28, 20],
          ].map(([x, y, r, s], i) => (
            <i
              key={i}
              style={{
                left: x + '%',
                top: y + '%',
                width: s,
                height: s * 0.62,
                rotate: r + 'deg',
                animationDelay: -2 * i + 's',
              }}
            />
          ))}
        </div>
        <div className="hero-in">
          <div className="pitch">
            <div className="signature">
              <span />
              {en.maisonFleur}
              <span />
            </div>
            <h1>
              {en.sendFlowers}
              <br />
              {en.thatNeverWilt}
            </h1>
            <p>
              {en.arrangeADigitalBouquetAddA}
              <br className="wide" /> {en.andSendItWithLove}
            </p>
            <div className="actions">
              <Link to="/create" className="btn">
                <Flower2 />
                {en.createABouquet}
              </Link>
              <Link to="/templates" className="btn outline">
                <BookOpen />
                {en.browseTemplates}
              </Link>
            </div>
          </div>
          <BouquetHero />
        </div>
        <div className="hem" />
      </section>
      <How />
      <Featured />
    </main>
  )
}
export default function App() {
  const { pathname } = useLocation(),
    creating = pathname === '/create',
    toast = use((s) => s.toast)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <div className={creating ? 'creating' : ''}>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create" element={<Builder />} />
        <Route path="/templates" element={<Templates />} />
        <Route path="/saved" element={<Saved />} />
        <Route path="/flowers" element={<Language />} />
        <Route path="/studio" element={<Studio />} />
        <Route path="/guide" element={<Guide />} />
        <Route path="/gift/:code?" element={<Recipient />} />
        <Route path="/g/:code?" element={<ShortGift key={pathname} />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      {!creating && (
        <footer>
          <Logo />
          <div>
            {nav.map((s, i) => (
              <Link key={s} to={routes[i]}>
                {s}
              </Link>
            ))}
          </div>
        </footer>
      )}
      <Tour />
      {toast && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
    </div>
  )
}
