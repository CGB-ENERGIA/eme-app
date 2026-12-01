import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Lista from './pages/Lista'
import Formulario from './pages/Formulario'
import Acionamento from './pages/Acionamento'
import Solicitacoes from './pages/Solicitacoes'
import Analytics from './pages/Analytics'
import Login from './pages/Login'
import { AuthProvider } from './contexts/AuthContext'
import RequireAuth from './components/routing/RequireAuth'
import { ThemeProvider } from './contexts/ThemeContext'
import { SidebarProvider } from './contexts/SidebarContext'
import { RoleProvider } from './contexts/RoleContext'
import InstallPrompt from './components/ui/InstallPrompt'
import AutoSync from './components/AutoSync'
import HomeRedirect from './components/routing/HomeRedirect'
import SolicitanteOnly from './components/routing/SolicitanteOnly'

export default function App() {
  return (
    <ThemeProvider>
      <SidebarProvider>
      <RoleProvider>
      <AuthProvider>
      <BrowserRouter>
        <AutoSync />
        <Routes>
          <Route path="/" element={<HomeRedirect />} />

          {/* Formulários: solicitante e equipe de campo */}
          <Route path="/formularios" element={<Lista />} />
          <Route path="/lista" element={<Lista />} />

          {/* Analytics dashboard */}
          <Route path="/analytics" element={<RequireAuth><Analytics /></RequireAuth>} />

          <Route path="/login" element={<Login />} />

          {/* Só quem solicita — equipe de campo (link) não acessa */}
          <Route path="/solicitacoes" element={<SolicitanteOnly><Solicitacoes /></SolicitanteOnly>} />
          <Route path="/formulario/:id" element={<Formulario />} />

          <Route path="/acionamento" element={<Acionamento />} />
        </Routes>
        <InstallPrompt />
      </BrowserRouter>
      </AuthProvider>
      </RoleProvider>
      </SidebarProvider>
    </ThemeProvider>
  )
}
