import React, { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import HomePage from "./screens/Home/HomePage";
import TestPage from "./screens/Test/TestPage";
import IconsPage from "./screens/Icons/IconsPage";
import ElementsPage from "./screens/Element/ElementsPage";
import ProjectsPage from "./screens/Projects/ProjectsPage";
import ProjectDetailPage from "./screens/Projects/ProjectDetailPage";
import UsersPage from "./screens/Users/UsersPage";
import FailsPage from "./screens/Fails/FailsPage";
import SettingsPage from "./screens/Settings/SettingsPage";
import LoginPage from "./screens/Auth/LoginPage";
import ToastContainer from "./components/elements/ToastContainer";
import Storage from "./core/Storage";
import Http from "./core/Http";

function PrivateRoute({ children }: { children: React.ReactNode }) {

  const token = Storage.get('token')

  const [ verified, setVerified ] = useState(Boolean(token))

  useEffect(() => {

    if (!token) return

    async function checkSession() {

      try {

        const { success, data } = await Http.get('api/auth/me')

        if (!success || !data) {

          Storage.remove('token')

          Storage.remove('user')

          setVerified(false)

          return

        }

        Storage.set('user', data)

        setVerified(true)

      } catch {

        // Keep current state on transient network failure; 401 is handled in fetchAdapter

      }

    }

    checkSession()

  }, [ token ])

  if (!token || !verified) return <Navigate to="/login" replace/>

  return <>{children}</>

}

export default function App() {

  return (

    <BrowserRouter>

      <ToastContainer/>

      <Routes>

        <Route path="/login" element={<LoginPage/>} />

        <Route path="/" element={<PrivateRoute><HomePage/></PrivateRoute>} />

        <Route path="/test" element={<PrivateRoute><TestPage/></PrivateRoute>} />

        <Route path="/icons" element={<PrivateRoute><IconsPage/></PrivateRoute>} />

        <Route path="/elements" element={<PrivateRoute><ElementsPage/></PrivateRoute>} />

        <Route path="/components" element={<PrivateRoute><ElementsPage/></PrivateRoute>} />

        <Route path="/projects" element={<PrivateRoute><ProjectsPage/></PrivateRoute>} />

        <Route path="/projects/:id" element={<PrivateRoute><ProjectDetailPage/></PrivateRoute>} />

        <Route path="/users" element={<PrivateRoute><UsersPage/></PrivateRoute>} />

        <Route path="/fails" element={<PrivateRoute><FailsPage/></PrivateRoute>} />

        <Route path="/settings" element={<PrivateRoute><SettingsPage/></PrivateRoute>} />

        <Route path="*" element={<Navigate to="/" replace/>} />

      </Routes>

    </BrowserRouter>

  )

}
