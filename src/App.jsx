import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import { BrowserRouter, Routes, Route } from "react-router-dom";

import TermosAdmin from './TermosAdmin';
import AegisLanding from './AegisLanding';
import AegisAdmin from './AegisAdmin';
import LocalizacaoAdm from "./LocalizacaoAdm";
import MapaAdm from "./MapaAdm";
import AlertaAdm from './AlertaAdm';
import RedeApoioAdm from './RedeApoioAdm';
import MateriasExclusivasAdm from './MateriasExclusivasAdm';
import AdminMaterias from './AdminMaterias';
import AdminDashboard from './AdminDashboard';
import Materias from './Materias';
import MateriasExclusivas from './MateriasExclusivas';
import MateriaDetalhe from './MateriaDetalhe';
import RelatosFeedbacks from './RelatosFeedbacks';
import DeixeComentario from './DeixeComentario';
import MapaInterativo from "./MapaInterativo";
import AlertaEmergencia from "./AlertaEmergencia";
import RedeApoio from "./RedeApoio";
import Localizacao from "./Localizacao";
import Login from "./Login";
import Cadastro from "./Cadastro";
import TermosCondicoes from './TermosCondicoes';

export default function App() {
  const [page, setPage] = useState('inicio');
  const [materiaDados, setMateriaDados] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  function navegarPara(novaPagina, dados = null) {
    setMateriaDados(dados);
    setPage(novaPagina);
  }

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

 return (
  <BrowserRouter>
    <div style={{ width: '100vw', minHeight: '100vh' }}>
      <Routes>

        <Route
          path="/"
          element={
            <AegisLanding
              user={user}
              setUser={setUser}
            />
          }
        />

         <Route
          path="/termoscondicoes"
          element={
            <TermosCondicoes
              user={user}
              setUser={setUser}
            />
          }
        />

        <Route
          path="/termosadmin"
          element={
            <TermosAdmin
              user={user}
              setUser={setUser}
            />
          }
        />


        <Route
          path="/cadastro"
          element={
            <Cadastro
              user={user}
              setUser={setUser}
            />
          }
        />

        <Route
          path="/login"
          element={
            <Login
              user={user}
              setUser={setUser}
            />
          }
        />

        <Route
          path="/admin"
          element={
            <AegisAdmin
              user={user}
              setUser={setUser}
            />
          }
        />

        <Route
          path="/materiasadmin"
          element={
            <AdminMaterias
              user={user}
              setUser={setUser}
            />
          }
        />

        <Route
          path="/dashboard"
          element={
            <AdminDashboard
              user={user}
              setUser={setUser}
            />
          }
        />

        <Route
          path="/relatosefeedbacks"
          element={
            <RelatosFeedbacks
              user={user}
              setUser={setUser}
            />
          }
        />

        <Route
          path="/materias"
          element={
            <Materias
              user={user}
              setUser={setUser}
            />
          }
        />

       

        <Route path="/materia/:id" element={<MateriaDetalhe />} />

        <Route
          path="/deixecomentario"
          element={
            <DeixeComentario
              user={user}
              setUser={setUser}
            />
          }
        />

        <Route
          path="/exclusivas"
          element={
            <MateriasExclusivas
              user={user}
              setUser={setUser}
            />
          }
        />

        <Route
          path="/mapa"
          element={
            <MapaInterativo
              user={user}
              setUser={setUser}
            />
          }
        />

        <Route
          path="/localizacao"
          element={
            <Localizacao
              user={user}
              setUser={setUser}
            />
          }
        />

        <Route
          path="/apoio"
          element={
            <RedeApoio
              user={user}
              setUser={setUser}
            />
          }
        />

        <Route
          path="/alerta"
          element={
            <AlertaEmergencia
              user={user}
              setUser={setUser}
            />
          }
        />


        <Route
          path="/localizacaoadm"
          element={
            <LocalizacaoAdm
              user={user}
              setUser={setUser}
            />
          }
        />

        <Route
          path="/mapaadm"
          element={
            <MapaAdm
              user={user}
              setUser={setUser}
            />
          }
        />

        <Route
          path="/alertaadm"
          element={
            <AlertaAdm
              user={user}
              setUser={setUser}
            />
          }
        />

        <Route
          path="/exclusivasadm"
          element={
            <MateriasExclusivasAdm
              user={user}
              setUser={setUser}
            />
          }
        />

         <Route
          path="/apoioadm"
          element={
            <RedeApoioAdm
              user={user}
              setUser={setUser}
            />
          }
        />

      </Routes>
    </div>
  </BrowserRouter>
);
}