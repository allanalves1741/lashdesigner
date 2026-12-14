import { useEffect, useState } from 'react'
import Layout from './components/Layout'
import AgendaPage from './pages/Agenda'
import ClientesPage from './pages/Clientes'
import ServicosPage from './pages/Servicos'
import FinanceiroPage from './pages/Financeiro'
import RelatoriosPage from './pages/Relatorios'
import MaisPage from './pages/Mais'
import AgendarPublico from './pages/AgendarPublico'

function useHashRoute() {
  const read = () => window.location.hash.replace(/^#/, '') || '/'
  const [route, setRoute] = useState(read)

  useEffect(() => {
    const onHash = () => setRoute(read())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  return route
}

export default function App() {
  const route = useHashRoute()

  if (route.startsWith('/agendar')) return <AgendarPublico />

  let page = <AgendaPage />
  if (route.startsWith('/clientes')) page = <ClientesPage />
  else if (route.startsWith('/servicos')) page = <ServicosPage />
  else if (route.startsWith('/financeiro')) page = <FinanceiroPage />
  else if (route.startsWith('/relatorios')) page = <RelatoriosPage />
  else if (route.startsWith('/mais')) page = <MaisPage />

  return <Layout route={route}>{page}</Layout>
}
