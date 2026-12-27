import React from 'react'
import VideoTile from './VideoTile';

const VideoGrid = ({localStream, localUser, remoteUsers, audioEnabled, videoEnabled}) => {
    const totalParticipants = 1 + remoteUsers.length
    //Determine grid columsn dynamically
    const getGridClass = () => {
        if (totalParticipants === 1) return "grid-cols-1 max-w-4xl";
        if (totalParticipants === 2) return "grid-cols-1 md:grid-cols-2 max-w-5xl";
        if (totalParticipants <= 4) return "grid-cols-1 sm:grid-cols-2 max-w-5xl";
        if (totalParticipants <= 6) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-7xl";
        return "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 max-w-7xl"

    }
  return (
    <div className="flex-1 min-w-0 min-h-0 flex justify-center p-2 sm:p-4 overflow-y-auto">
        <div className={`w-full my-auto grid gap-2 sm:gap-4 ${getGridClass()} h-full auto-rows-[minmax(10rem,1fr)] md:h-auto md:aspect-video md:max-h-full transition-all duration-300`}>
            {/* Local User Tile */}
            <VideoTile stream={localStream}
            name={localUser?.name || "You"}
            isLocal = {true}
            audioEnabled = {audioEnabled}
            videoEnabled = {videoEnabled}
            />
            {/* Remote Users Tiles */}
            {remoteUsers.map((remote)=>(
                <VideoTile
                    key={remote.socketId}
                    stream={remote.stream}
                    name={remote.userName}
                    isLocal={false}
                    audioEnabled={remote.audioEnabled}
                    videoEnabled={remote.videoEnabled}
                />
            ))}
        </div>
    </div>
  )
}

export default VideoGrid