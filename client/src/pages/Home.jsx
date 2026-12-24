import {useUser} from '@clerk/react'
import {Link, Navigate} from 'react-router-dom'

const Home = () => {
  const {isLoaded, isSignedIn} = useUser()

  if(isLoaded && isSignedIn){
     return <Navigate to="/dashboard" replace/>
  }

  return (
    <div className="min-h-screen w-full bg-[url('/login_bg.png')] bg-cover bg-center bg-no-repeat text-slate-800 p-4 md:p-6 lg:p-8 flex items-center justify-center font-sans">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-10 text-center space-y-5">
        <h1 className="text-2xl font-semibold">Welcome to NexMeetup</h1>
        <p className="text-slate-500">High quality video calls, built for everyone.</p>
        <Link to="/login" className="block w-full bg-primary hover:bg-primary-hover text-white font-medium py-3 rounded-lg">
          Sign in
        </Link>
        <Link to="/register" className="block w-full border border-slate-200 hover:bg-slate-50 font-medium py-3 rounded-lg">
          Create an account
        </Link>
      </div>
    </div>
  )
}

export default Home