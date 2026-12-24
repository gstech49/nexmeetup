import React, { lazy, Suspense } from 'react'                  // changed
import {Toaster} from 'react-hot-toast'
import { Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import ProtectedRoute from './components/ProtectedRoute'
import ProtectedLayout from './components/ProtectedLayout'
import Dashboard from './pages/Dashboard'
import Sessions from './pages/Sessions'
import Pricing from './pages/Pricing'
import Loader from './components/Loader'                       // added
import Home from './pages/Home'

const MeetingRoom = lazy(() => import('./pages/MeetingRoom'))  // replaces old import

const App = () => {
  return (
    <>
      <Toaster/>
      <Routes>
        {/*Public Routes */}
        <Route path='/' element={<Home/>}/>   
        <Route path='/login/*' element={<Login mode="login"/>}/>
        <Route path='/register/*' element={<Login mode="register"/>}/>

        {/*Private Routes */}
        <Route element={<ProtectedRoute/>}>
          <Route element={<ProtectedLayout/>}>
            <Route path='/dashboard' element={<Dashboard/>}/>
            <Route path='/sessions' element={<Sessions/>}/>
            <Route path='/pricing' element={<Pricing/>}/>
          </Route>
          <Route path='/meeting/:meetingId' element={
            <Suspense fallback={<Loader text="Loading meeting"/>}>
              <MeetingRoom/>
            </Suspense>
          }/>
        </Route>

        {/*Other Routes */}
        <Route path='*' element={<Navigate to='/dashboard' replace/>}/>
      </Routes>
    </>
  )
}

export default App