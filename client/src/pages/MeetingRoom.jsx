import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {useNavigate, useParams} from 'react-router-dom'
import {dummyUser, dummyMeetingDetails} from '../assets/asset'
import VideoGrid from '../components/meeting/VideoGrid'
import {useWebRTC} from '../hooks/useWebRTC'
import ChatPanel from '../components/meeting/ChatPanel'
import { useChat } from '../hooks/useChat'
import ParticipantList from '../components/meeting/ParticipantList'
import ControlBar from '../components/meeting/ControlBar'
import toast from 'react-hot-toast'
import {useAuth, useUser} from '@clerk/react'
import Loader from '../components/Loader'
import api from '../config/api.js'

const MeetingRoom = () => {
  const {meetingId} = useParams()
  const navigate = useNavigate()
  const {user} = useUser()
  const {getToken} = useAuth()
  

  const userdata = useMemo(()=>{
    if(!user) return null
    return {
      id: user.id,
      name: user.fullName || user.firstName || user.primaryEmailAddress?.emailAddress?.split("@")[0] || "User",
      email: user.primaryEmailAddress?.emailAddress || "",
      image: user.imageUrl || "",
    }
  }, [user?.id, user?.fullName, user?.firstName, 
      user?.primaryEmailAddress?.emailAddress, user?.imageUrl])

  const [meeting, setMeeting] = useState(null)
  const [loadingMeeting, setLoadingMeeting] = useState(true)
  const [isParticipantsOpen, setIsParticipantsOpen] = useState(false)
  //Fetch meeting details to verfiy validity BEFORE enabling WebRTC camera access
  useEffect(()=>{
    const fetchMeeting = async()=> {
      try{
        const token = await getToken()
        const res = await api.get(`api/meetings/${meetingId}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        if(res.data.meeting.status === "ended"){
          toast.error("This meeting has ended")
          navigate("/dashboard")
          return
        }
        setMeeting(res.data.meeting)
      }catch(error){
        const errorMsg = error.response?.data?.error || "Meeting not found or has ended"
        toast.error(errorMsg)
        navigate("/dashboard")
      }finally{
        setLoadingMeeting(false)
      }
    }
    fetchMeeting()
  },[meetingId, navigate])



  const handleMeetingEnded = useCallback(() => {
    navigate('/dashboard')
  },[navigate])

    //Initialize WebRTC
    const {localStream, remoteUsers, audioEnabled, 
      videoEnabled, toggleAudio, toggleVideo, endMeeting} = useWebRTC(meetingId, userdata, 
        handleMeetingEnded)

    //Initialize Chat
    const {messages, sendMessage, unreadCount, isChatOpen, toggleChat} = useChat(meetingId, userdata)
  
    const hostId = meeting?.host?.id || meeting?.host
    const isHost = Boolean(userdata?.id && hostId && hostId.toString() === userdata.id.toString())
    if(loadingMeeting){
      return <Loader text="Joining meeting room"/>
    }  
    const handleLeave = () => {
    toast("You left the meeting")
    navigate("/dashboard")
  } 
  const handleEndMeeting = () => {
    endMeeting()
    toast("Meeting ended for all participants.")
    navigate("/dashboard")
  }


  return (
    <div className='h-dvh w-full bg-slate-100 text-slate-900 flex flex-col overflow-hidden relative font-sans'>
      {/*Top Bar*/}
      <header className="w-full bg-white/90 backdrop-blur-md px-4 sm:px-6 py-3 border-b border-slate-200 flex items-center justify-between z-30 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
            <h2 className="text-base font-semibold text-slate-900 tracking-tight truncate">
              {meeting?.title} ({meetingId || dummyMeetingDetails.meetingId})
            </h2>
            <span className="size-1.5 shrink-0 rounded-full bg-emerald-500 animate-pulse"/>
        </div>
        <button
          onClick={() => {
            navigator.clipboard.writeText(window.location.href)
            toast.success("Meeting link copied!")
          }}
          className="lg:hidden shrink-0 ml-3 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-300 text-xs font-medium cursor-pointer">
          Copy Link
        </button>
      </header>
        {/* Main Content Area (Video Grid + Side Panels) */}
        <div className="flex-1 min-h-0 flex overflow-hidden relative">
            {/* Video Grid Center */}
           <VideoGrid
             localStream={localStream}
             localUser={userdata}
             remoteUsers={remoteUsers}
             audioEnabled={audioEnabled}
             videoEnabled={videoEnabled}
           />
            {/* In-Meeting Chat Drawer */}
            <ChatPanel isOpen={isChatOpen}
            onClose={toggleChat}
            messages={messages}
            onSendMessage={sendMessage}
            currentUser={userdata}
            />

            {/* Participants Drawer */}
            <ParticipantList
               isOpen={isParticipantsOpen}
               onClose={()=> setIsParticipantsOpen(false)}
               localUser={userdata}
               localAudio={audioEnabled}
               localVideo={videoEnabled}
               remoteUsers={remoteUsers}
               meetingHostId={hostId}
            />

       
        </div>

             {/* Bottom Floating Control Bar */}
            <ControlBar
                roomId={meetingId || dummyMeetingDetails.meetingId}
                audioEnabled={audioEnabled}
                videoEnabled={videoEnabled}
                onToggleAudio={toggleAudio}
                onToggleVideo={toggleVideo}
                onToggleChat={() => {
                  setIsParticipantsOpen(false)
                  toggleChat()
                }}
                onToggleParticipants={() => {
                  if (isChatOpen) toggleChat()
                  setIsParticipantsOpen((prev) => !prev)
                }}
                isChatOpen={isChatOpen}
                isParticipantsOpen={isParticipantsOpen}
                unreadCount={unreadCount}
                participantCount={1 + remoteUsers.length}
                isHost={isHost}
                onLeave={handleLeave}
                onEndMeeting={handleEndMeeting}
                />


    </div>
  )
}

export default MeetingRoom