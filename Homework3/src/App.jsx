import AppProvider from './context/AppProvider.jsx'
import ChatWorkspace from './components/ChatWorkspace.jsx'
import './styles/ChatWorkspace.css'

export default function App() {
  return (
    <AppProvider>
      <ChatWorkspace />
    </AppProvider>
  )
}
