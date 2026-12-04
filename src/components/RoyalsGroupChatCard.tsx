import { MessageCircle, Sparkles } from 'lucide-react';
import { ROYALS_CHAT_AVATARS } from '../data/week5VisualAssets';
import type { RoyalsChatMessage } from '../types/curriculum';

interface RoyalsGroupChatCardProps {
  title?: string;
  messages: RoyalsChatMessage[];
  pendingReplyText?: string | null;
}

export function RoyalsGroupChatCard({
  title = 'Holiday Squad Chat',
  messages,
  pendingReplyText,
}: RoyalsGroupChatCardProps) {
  const allMessages: RoyalsChatMessage[] = pendingReplyText
    ? [
        ...messages,
        {
          id: 'student-reply-live',
          sender: 'you',
          text: pendingReplyText,
          time: 'Now',
        },
      ]
    : messages;

  return (
    <div className="w-full max-w-md rounded-3xl bg-white border-2 border-[#663399]/20 shadow-sm overflow-hidden text-left">
      {/* Chat header */}
      <div className="bg-[#2A1442] text-white px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex -space-x-2 shrink-0">
            <img
              src={ROYALS_CHAT_AVATARS.mia.src}
              alt="Mia"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover border-2 border-[#2A1442]"
            />
            <img
              src={ROYALS_CHAT_AVATARS.leo.src}
              alt="Leo"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover border-2 border-[#2A1442]"
            />
            <img
              src={ROYALS_CHAT_AVATARS.benny.src}
              alt="Royal Benny"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover border-2 border-[#2A1442]"
            />
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm font-extrabold truncate flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-[#FFD600] shrink-0" aria-hidden="true" />
              <span>{title}</span>
            </p>
            <p className="text-[11px] font-semibold text-white/75 truncate">
              Mia, Leo, Royal Benny &amp; You
            </p>
          </div>
        </div>
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#FFD600] bg-white/10 px-2 py-0.5 rounded-lg shrink-0">
          Live
        </span>
      </div>

      {/* Dynamic chat stream */}
      <div className="p-3.5 bg-[#FAF7FF] space-y-2.5">
        {allMessages.map((msg) => {
          const isYou = msg.sender === 'you';
          const avatarInfo =
            msg.sender === 'mia'
              ? ROYALS_CHAT_AVATARS.mia
              : msg.sender === 'leo'
                ? ROYALS_CHAT_AVATARS.leo
                : msg.sender === 'benny'
                  ? ROYALS_CHAT_AVATARS.benny
                  : null;

          return (
            <div
              key={msg.id}
              className={`flex items-end gap-2 ${isYou ? 'justify-end' : 'justify-start'}`}
            >
              {!isYou && avatarInfo && (
                <img
                  src={avatarInfo.src}
                  alt={avatarInfo.name}
                  referrerPolicy="no-referrer"
                  className={`w-9 h-9 rounded-full object-cover ring-2 ${avatarInfo.accentClass} shrink-0`}
                />
              )}

              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm shadow-2xs ${
                  isYou
                    ? 'bg-[#663399] text-white rounded-br-sm'
                    : msg.sender === 'benny'
                      ? 'bg-[#FFF7CC] text-[#2A1442] border border-[#FFD600] rounded-bl-sm'
                      : 'bg-white text-[#2A1442] border border-[#663399]/15 rounded-bl-sm'
                }`}
              >
                {!isYou && avatarInfo && (
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-[#663399] mb-0.5">
                    {avatarInfo.name}
                  </p>
                )}
                {isYou && (
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-[#FFD600] mb-0.5 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" aria-hidden="true" />
                    <span>Your Reply</span>
                  </p>
                )}
                <p className="font-semibold leading-snug">{msg.text}</p>
                {msg.time && (
                  <p
                    className={`text-[10px] mt-1 text-right ${
                      isYou ? 'text-white/70' : 'text-[#594372]/70'
                    }`}
                  >
                    {msg.time}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
