import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import RootLayout from './layouts/RootLayout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Portfolio from './pages/Portfolio.jsx'
import Simulator from './pages/Simulator.jsx'
import Upload from './pages/Upload.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="upload" element={<Upload />} />
          <Route path="portfolio" element={<Portfolio />} />
          <Route path="simulator" element={<Simulator />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
