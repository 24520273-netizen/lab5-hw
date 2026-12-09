import EvidenceLoader from './components/EvidenceLoader.jsx'
import EvidenceBrowser from './components/EvidenceBrowser.jsx'
import './styles/Reels.css'

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <EvidenceLoader />
      <EvidenceBrowser />
    </>
  )
}
