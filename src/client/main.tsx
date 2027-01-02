import 'bootstrap/dist/css/bootstrap.min.css';
import 'react-toastify/ReactToastify.css';
import './estilo.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router';
import { AREAS } from './areas.ts';
import { Moldura } from './components/Moldura.tsx';
import { ProvedorDaConta } from './conta.tsx';
import { Classificacao } from './pages/Classificacao.tsx';
import { Clube } from './pages/Clube.tsx';
import { Clubes } from './pages/Clubes.tsx';
import { EmConstrucao } from './pages/EmConstrucao.tsx';
import { Entrar } from './pages/Entrar.tsx';
import { Inicio } from './pages/Inicio.tsx';
import { Jogos } from './pages/Jogos.tsx';
import { MinhaConta } from './pages/MinhaConta.tsx';
import { NaoEncontrada } from './pages/NaoEncontrada.tsx';
import { Privacidade } from './pages/Privacidade.tsx';
import { Ranking } from './pages/Ranking.tsx';
import { Simulacoes } from './pages/Simulacoes.tsx';
import { Simulador } from './pages/Simulador.tsx';

const PRONTAS = ['/', '/jogos', '/classificacao', '/simulador', '/clubes', '/ranking'];
const EM_CONSTRUCAO = AREAS.filter((area) => !PRONTAS.includes(area.caminho));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ProvedorDaConta>
        <Routes>
          <Route element={<Moldura />}>
            <Route path="/" element={<Inicio />} />
            <Route path="/jogos" element={<Jogos />} />
            <Route path="/classificacao" element={<Classificacao />} />
            <Route path="/simulador" element={<Simulador />} />
            <Route path="/simulacoes" element={<Simulacoes />} />
            <Route path="/clubes" element={<Clubes />} />
            <Route path="/clubes/:id" element={<Clube />} />
            <Route path="/ranking" element={<Ranking />} />
            <Route path="/entrar" element={<Entrar />} />
            <Route path="/conta" element={<MinhaConta />} />
            <Route path="/privacidade" element={<Privacidade />} />
            {EM_CONSTRUCAO.map(({ caminho, nome }) => (
              <Route key={caminho} path={`${caminho}/*`} element={<EmConstrucao titulo={nome} />} />
            ))}
            <Route path="*" element={<NaoEncontrada />} />
          </Route>
        </Routes>
      </ProvedorDaConta>
    </BrowserRouter>
  </StrictMode>,
);
