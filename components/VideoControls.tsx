'use client';

import { Video, VideoOff, Mic, MicOff, MessageSquare, Phone, Settings } from 'lucide-react';

interface VideoControlsProps {
  isVideoEnabled: boolean;
  isAudioEnabled: boolean;
  isChatOpen: boolean;
  onToggleVideo: () => void;
  onToggleAudio: () => void;
  onToggleChat: () => void;
}

export function VideoControls({
  isVideoEnabled,
  isAudioEnabled,
  isChatOpen,
  onToggleVideo,
  onToggleAudio,
  onToggleChat,
}: VideoControlsProps) {
  return (
    <div className="bg-gray-800 p-4 flex items-center justify-center">
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleAudio}
          className={`p-3 rounded-full transition-all ${
            isAudioEnabled
              ? 'bg-gray-700 hover:bg-gray-600 text-white'
              : 'bg-red-600 hover:bg-red-700 text-white'
          }`}
          title={isAudioEnabled ? 'Mute microphone' : 'Unmute microphone'}
        >
          {isAudioEnabled ? <Mic size={20} /> : <MicOff size={20} />}
        </button>

        <button
          onClick={onToggleVideo}
          className={`p-3 rounded-full transition-all ${
            isVideoEnabled
              ? 'bg-gray-700 hover:bg-gray-600 text-white'
              : 'bg-red-600 hover:bg-red-700 text-white'
          }`}
          title={isVideoEnabled ? 'Turn off camera' : 'Turn on camera'}
        >
          {isVideoEnabled ? <Video size={20} /> : <VideoOff size={20} />}
        </button>

        <button
          onClick={onToggleChat}
          className={`p-3 rounded-full transition-all ${
            isChatOpen
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-gray-700 hover:bg-gray-600 text-white'
          }`}
          title={isChatOpen ? 'Close chat' : 'Open chat'}
        >
          <MessageSquare size={20} />
        </button>

        <div className="w-px h-8 bg-gray-600 mx-2" />

        <button
          className="p-3 rounded-full bg-gray-700 hover:bg-gray-600 text-white transition-all"
          title="Settings"
        >
          <Settings size={20} />
        </button>

        <button
          className="p-3 rounded-full bg-red-600 hover:bg-red-700 text-white transition-all ml-2"
          title="End call"
          onClick={() => window.location.reload()}
        >
          <Phone size={20} className="rotate-[135deg]" />
        </button>
      </div>
    </div>
  );
}