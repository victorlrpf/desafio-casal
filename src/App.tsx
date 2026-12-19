import { Route, Routes } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import { RedirectIfAuthed, RequireAuth } from '@/components/RequireAuth'
import Entrar from '@/pages/Entrar'
import Cadastro from '@/pages/Cadastro'
import Inicio from '@/pages/Inicio'
import Convite from '@/pages/Convite'
import Historico from '@/pages/Historico'
import Perfil from '@/pages/Perfil'
import NaoEncontrada from '@/pages/NaoEncontrada'

export default function App() {
  return (
    <Routes>
      <Route
        path="/entrar"
        element={
          <RedirectIfAuthed>
            <Entrar />
          </RedirectIfAuthed>
        }
      />
      <Route
        path="/cadastro"
        element={
          <RedirectIfAuthed>
            <Cadastro />
          </RedirectIfAuthed>
        }
      />
      {/* o convite abre mesmo sem conta, para mostrar quem chamou */}
      <Route path="/convite/:codigo" element={<Convite />} />
      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route index element={<Inicio />} />
          <Route path="/historico" element={<Historico />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Route>
    </Routes>
  )
}
