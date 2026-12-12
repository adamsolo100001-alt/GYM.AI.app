import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter, Route, Routes } from 'react-router'
import { AppState } from './state/AppState.tsx'
import { Shell } from './components/Shell.tsx'
import { NotFound } from './components/ui.tsx'
import { Home } from './pages/Home.tsx'
import { Library } from './pages/Library.tsx'
import { ExerciseDetails } from './pages/ExerciseDetails.tsx'
import { WorkoutDetails, Workouts } from './pages/Workouts.tsx'
import { Builder } from './pages/Builder.tsx'
import { ActiveWorkout, WorkoutComplete } from './pages/Session.tsx'
import { Progress, LogDetails } from './pages/Progress.tsx'
import { Achievements } from './pages/Achievements.tsx'
import { Welcome } from './pages/Welcome.tsx'
import { Profile } from './pages/Profile.tsx'
import './styles/base.css'
import './styles/shell.css'
import './styles/home.css'
import './styles/training.css'
import './styles/session.css'
import './styles/progress.css'
import './styles/profile.css'

// Pages has no server-side routing fallback for links or reloads.
const Router = import.meta.env.MODE === 'pages' ? HashRouter : BrowserRouter

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router useTransitions={false}>
      <AppState>
        <Routes>
          <Route path="welcome" element={<Welcome />} />
          <Route path="session" element={<ActiveWorkout />} />
          <Route path="completed/:entryId" element={<WorkoutComplete />} />
          <Route element={<Shell />}>
            <Route index element={<Home />} />
            <Route path="exercises" element={<Library />} />
            <Route path="exercises/:exerciseId" element={<ExerciseDetails />} />
            <Route path="workouts" element={<Workouts />} />
            <Route path="workouts/new" element={<Builder />} />
            <Route path="workouts/:workoutId" element={<WorkoutDetails />} />
            <Route path="workouts/:workoutId/edit" element={<Builder />} />
            <Route path="progress" element={<Progress />} />
            <Route path="progress/:entryId" element={<LogDetails />} />
            <Route path="achievements" element={<Achievements />} />
            <Route path="profile" element={<Profile />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </AppState>
    </Router>
  </StrictMode>,
)

const splash = document.getElementById('splash')
splash?.classList.add('ready')
window.setTimeout(() => splash?.remove(), 900)
