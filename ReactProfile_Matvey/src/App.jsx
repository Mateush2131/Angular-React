import { useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { initialProfile } from './data'
import ProfileView from './components/ProfileView'
import ProfileEdit from './components/ProfileEdit'

export default function App() {
  const [profile, setProfile] = useState(initialProfile)
  const [darkTheme, setDarkTheme] = useState(false)

  return (
    <div className={darkTheme ? 'app dark' : 'app'}>
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">Мой профиль</span>
          <button
            className="theme-button"
            type="button"
            onClick={() => setDarkTheme(!darkTheme)}
          >
            {darkTheme ? 'Светлая тема' : 'Тёмная тема'}
          </button>
        </div>
      </header>

      <main className="main-content">
        <Routes>
          <Route
            path="/profile"
            element={<ProfileView profile={profile} />}
          />
          <Route
            path="/profile/edit"
            element={
              <ProfileEdit
                profile={profile}
                onSave={setProfile}
              />
            }
          />
          <Route path="*" element={<Navigate to="/profile" replace />} />
        </Routes>
      </main>
    </div>
  )
}
