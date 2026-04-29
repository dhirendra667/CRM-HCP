import { Route, Routes } from 'react-router-dom'
import Layout from './components/HCP/Layout'
import LogInteraction from './pages/HCP/LogInteraction'
import InteractionList from './pages/HCP/InteractionList'
import Dashboard from './pages/HCP/Dashboard'
import NotFound from './pages/NotFound'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path='/' element={<Dashboard />} />
        <Route path='/hcp/log' element={<LogInteraction />} />
        <Route path='/hcp/interactions' element={<InteractionList />} />
      </Route>
      <Route path='*' element={<NotFound />} />
    </Routes>
  )
}

export default App
