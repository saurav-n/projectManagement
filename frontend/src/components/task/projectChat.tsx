"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Send,
  Paperclip,
  MoreVertical,
  Clock,
  CheckCircle2,
  Loader,
  Trash2,
} from "lucide-react";
import { useParams } from "next/navigation";
import {
  useGetProjectQuery,
  useGetProjectMembersQuery,
} from "@/redux/services/project/project-api";
import { useAuth } from "@/context/AuthContext";
import { useGetProjectMessagesQuery } from "@/redux/services/message/message-api";
import { useInView } from "react-intersection-observer";
import { Skeleton } from "../ui/skeleton";
import { Message as ApiMessage } from "@/redux/services/message/message-model";
import { CustomTooltip } from "../common/CustomTooltip";
import { toast } from "sonner";
import { getSocket } from "@/lib/socket";
import { useDeleteMessageMutation } from "@/redux/services/message/message-api";
import DeleteAlert from "../common/DeleteAlert";
import {Dialog} from "../ui/dialog";

interface Message {
  id: string;
  author: string;
  avatar: string;
  authorId: string;
  content: string;
  timestamp: string;
  isOwn?: boolean;
}

interface MessageBatch {
  messages: Message[];
}

export function ProjectChat() {
  const { projectId } = useParams();
  const { user } = useAuth();
  const { ref, inView } = useInView();
  const {
    data: projectData,
    isLoading: isProjectLoading,
    isError: isProjectError,
  } = useGetProjectQuery({
    projectId: projectId?.toString() ?? "",
  });
  const {
    data: projectMembers,
    isLoading: isProjectMembersLoading,
    isError: isProjectMembersError,
  } = useGetProjectMembersQuery({
    projectId: projectId?.toString() ?? "",
  });
  const [page, setPage] = useState(1);
  const {
    data: messagesData,
    isLoading: isMessagesLoading,
    isError: isMessagesError,
  } = useGetProjectMessagesQuery({
    projectId: projectId?.toString() ?? "",
    page,
  });
  const [messages, setMessages] = useState<MessageBatch[]>([]);

  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (messagesData?.data?.messages) {
      setMessages((prevMessages) => {
        // Create a Set of existing message IDs for quick lookup
        const existingIds = new Set(
          prevMessages.flatMap((batch) => batch.messages.map((m) => m.id))
        );

        // Filter out messages that already exist
        const newMessages = messagesData.data.messages.filter(
          (msg) => !existingIds.has(msg._id)
        );

        if (newMessages.length === 0) {
          return prevMessages; // No new messages, return previous state
        }

        // Create a copy of previous messages to avoid mutation
        const updatedMessages = prevMessages.map((batch) => ({
          ...batch,
          messages: [...batch.messages],
        }));

        let startIndex = 0;

        // Try to append to the last batch if sender matches
        if (updatedMessages.length > 0 && newMessages.length > 0) {
          const lastBatch = updatedMessages[updatedMessages.length - 1];
          const lastMessage = lastBatch.messages[lastBatch.messages.length - 1];

          // Add consecutive messages from the same sender to the last batch
          while (
            startIndex < newMessages.length &&
            newMessages[startIndex].sender._id === lastMessage.authorId
          ) {
            lastBatch.messages.push({
              id: newMessages[startIndex]._id,
              author: newMessages[startIndex].sender.userName,
              avatar: newMessages[startIndex].sender.email,
              content: newMessages[startIndex].content,
              timestamp: newMessages[startIndex].createdAt,
              authorId: newMessages[startIndex].sender._id,
              isOwn: newMessages[startIndex].sender._id === user?._id,
            });
            startIndex++;
          }
        }

        // Process remaining messages into new batches
        const newBatches = newMessages
          .slice(startIndex)
          .reduce((accMsgBatch: MessageBatch[], currMsg, index, msgArr) => {
            const transformedMsg = {
              id: currMsg._id,
              author: currMsg.sender.userName,
              avatar: currMsg.sender.email,
              content: currMsg.content,
              timestamp: currMsg.createdAt,
              authorId: currMsg.sender._id,
              isOwn: currMsg.sender._id === user?._id,
            };

            // Check if we can add to the previous batch
            if (
              accMsgBatch.length > 0 &&
              index > 0 &&
              msgArr[index - 1].sender._id === currMsg.sender._id
            ) {
              accMsgBatch[accMsgBatch.length - 1].messages.push(transformedMsg);
              return accMsgBatch;
            }

            // Create a new batch
            return [
              ...accMsgBatch,
              {
                messages: [transformedMsg],
              },
            ];
          }, []);

        return [...updatedMessages, ...newBatches];
      });
    }
  }, [messagesData, user?._id]); // Added proper dependencies

  useEffect(() => {
    if (inView) {
      setPage((prev) => prev + 1);
    }
  }, [inView]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !projectId) return;
    console.log("joining chat room");
    socket.emit(
      "chat-room:join",
      projectId,
      (response: { ok: boolean; error?: string }) => {
        if (!response.ok) {
          toast.error(response.error, {
            description: new Date().toLocaleString(),
          });
        } else {
          toast.success("You joined the chat room", {
            description: new Date().toLocaleString(),
          });
        }
      }
    );

    const handleReceiveMessage = ({
      message,
      senderId,
      timestamp,
      messageId,
      senderName,
    }: {
      message: string;
      senderId: string;
      senderName: string;
      timestamp: string;
      messageId: string;
    }) => {
      setMessages((prev) => {
        if (prev.length === 0) {
          return [
            {
              messages: [
                {
                  id: messageId,
                  author: senderName,
                  avatar: "/placeholder.svg",
                  content: message,
                  timestamp,
                  authorId: senderId,
                  isOwn: senderId === user?._id,
                },
              ],
            },
          ];
        }

        const firstBatch = prev[0];

        if (firstBatch.messages[0].authorId === senderId) {
          return [
            {
              messages: [
                {
                  id: messageId,
                  author: senderName,
                  avatar: "/placeholder.svg",
                  content: message,
                  timestamp,
                  authorId: senderId,
                  isOwn: senderId === user?._id,
                },
                ...firstBatch.messages,
              ],
            },
            ...prev.slice(1),
          ];
        }

        return [
          {
            messages: [
              {
                id: messageId,
                author: senderName,
                avatar: "/placeholder.svg",
                content: message,
                timestamp,
                authorId: senderId,
                isOwn: senderId === user?._id,
              },
            ],
          },
          ...prev,
        ];
      });
    };
    socket.on("room-message:receive", handleReceiveMessage);

    return () => {
      if (socket && projectId) {
        socket.emit("chat-room:leave", projectId);
        socket.off("room-message:receive", handleReceiveMessage);
      }
    };
  }, [projectId]);

  const handleSendMessage = () => {
    const socket = getSocket();
    if (socket && projectId) {
      setIsSending(true);
      socket.emit(
        "room-message:send",
        JSON.stringify({
          roomId: projectId,
          message: inputValue,
        }),
        (response: { ok: boolean; error?: string,data?:any }) => {
          setIsSending(false);
          if (!response.ok) {
            toast.error(response.error, {
              description: new Date().toLocaleString(),
            });
          } else {
            setMessages((prev) => {
              if (prev.length === 0) {
                return [
                  {
                    messages: [
                      {
                        id: response.data._id,
                        author: user?.userName || "Unknown",
                        avatar: "/placeholder.svg",
                        content: inputValue,
                        timestamp: new Date().toISOString(),
                        authorId: user?._id || "",
                        isOwn: true,
                      },
                    ],
                  },
                ];
              }

              const firstBatch = prev[0];

              if (firstBatch.messages[0].authorId === user?._id) {
                return [
                  {
                    messages: [
                      {
                        id: response.data._id,
                        author: user?.userName || "Unknown",
                        avatar: "/placeholder.svg",
                        content: inputValue,
                        timestamp: new Date().toISOString(),
                        authorId: user?._id || "",
                        isOwn: true,
                      },
                      ...firstBatch.messages,
                    ],
                  },
                  ...prev.slice(1),
                ];
              }

              return [
                {
                  messages: [
                    {
                      id: response.data._id,
                      author: user?.userName || "Unknown",
                      avatar: "/placeholder.svg",
                      content: inputValue,
                      timestamp: new Date().toISOString(),
                      authorId: user?._id || "",
                      isOwn: true,
                    },
                  ],
                },
                ...prev,
              ];
            });
            setInputValue("");
          }
        }
      );
    }
  };

  const setMsgsAfterDelete=(msgId:string)=>{
    setMessages((prev) => {
      return prev.map((msgBatch) => {
        return {
          ...msgBatch,
          messages: msgBatch.messages.filter((msg) => msg.id !== msgId),
        };
      });
    });
  }

  return (
    <>
      {!isProjectError && isProjectLoading && (
        <div className="flex h-full items-center justify-center">
          <Loader className="h-4 w-4 animate-spin" />
        </div>
      )}
      {!isProjectError && !isProjectLoading && projectData && (
        <div className="flex h-full bg-background border-r border-border rounded-lg">
          {/* Task Details Sidebar */}
          <aside className="w-80 border-r border-border bg-card flex flex-col">
            <div className="p-6 border-b border-border">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-foreground mb-1">
                    {projectData.data?.project.name}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {`PROJ-${projectData.data?.project._id}`}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div>
                <h3 className="text-sm font-medium text-foreground mb-3">
                  Member
                </h3>
                {!isProjectMembersError &&
                  !isProjectMembersLoading &&
                  projectMembers && (
                    <div className="space-y-2">
                      {[
                        { ...projectData.data?.project.owner, isOwner: true },
                        ...projectMembers.data.members.map((m) => {
                          return {
                            ...m,
                            isOwner: false,
                          };
                        }),
                      ].map((member) => (
                        <div
                          key={member?._id}
                          className="flex items-center gap-3"
                        >
                          <Avatar className="h-8 w-8">
                            <AvatarImage alt={member?.userName} />
                            <AvatarFallback>
                              {member?.userName
                                ?.split(" ")
                                ?.map((n) => n[0])
                                ?.join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-foreground">
                              {`${member?.userName} ${
                                member?._id === user?._id ? "(You)" : ""
                              }`}
                            </p>
                            {member?.isOwner && (
                              <Badge className="text-xs!">Owner</Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
              </div>

              <div>
                <h3 className="text-sm font-medium text-foreground mb-2">
                  Description
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {projectData.data?.project.description}
                </p>
              </div>
            </div>
          </aside>

          {/* Chat Area */}
          <main className="flex-1 flex flex-col">
            {/* Chat Header */}
            <header className="border-b border-border bg-card px-6 py-3">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-base font-semibold text-foreground">
                    Project Discussion
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    {projectMembers?.data.members.length} team members
                  </p>
                </div>
              </div>
            </header>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 flex flex-col-reverse">
              {messages.map((msgBatch) => (
                <div
                  className={`flex flex-col ${
                    msgBatch.messages[0].isOwn ? "items-end" : ""
                  }`}
                  key={crypto.randomUUID()}
                >
                  <div
                    className={`flex items-baseline gap-1.5 mb-0.5 ${
                      msgBatch.messages[0].isOwn ? "flex-row-reverse" : ""
                    }`}
                  >
                    <Avatar className="h-7 w-7 shrink-0">
                      <AvatarImage
                        src={msgBatch.messages[0].avatar || "/placeholder.svg"}
                        alt={msgBatch.messages[0].author}
                      />
                      <AvatarFallback>
                        {msgBatch.messages[0].author
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs font-medium text-foreground">
                      {msgBatch.messages[0].author}
                    </span>
                  </div>
                  <div
                    className={`flex flex-col-reverse ${
                      msgBatch.messages[0].isOwn ? "items-end" : ""
                    }`}
                  >
                    {msgBatch.messages.map((message, index) => (
                      <CustomTooltip
                        position={message.isOwn ? "left" : "right"}
                        content={formatMessageTimeline(message.timestamp)}
                        key={message.id}
                      >
                        <Message message={message} setMsgsAfterDelete={setMsgsAfterDelete}/>
                      </CustomTooltip>
                    ))}
                  </div>
                </div>
              ))}
              {messagesData?.data.paginateData.hasNextPage && (
                <div ref={ref} className={`flex flex-col w-full`}>
                  <Skeleton className="rounded-lg w-full max-w-xl h-8 mt-2" />
                  <Skeleton className="rounded-lg w-full max-w-xl h-8 mt-0.5 self-end" />
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="border-t border-border bg-card p-3">
              <div className="flex gap-2 items-center">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 flex-shrink-0"
                >
                  <Paperclip className="h-4 w-4" />
                </Button>
                <Input
                  placeholder="Type your message..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && e.shiftKey) {
                      e.preventDefault();
                      setInputValue((prev) => `${prev}\n`);
                    } else if (e.key === "Enter") {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  className="h-9"
                />
                <Button
                  onClick={() => handleSendMessage()}
                  size="icon"
                  className="h-8 w-8 flex-shrink-0"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </main>
        </div>
      )}
    </>
  );
}

function formatMessageTimeline(timestamp: string | number | Date): string {
  const msgDate = new Date(timestamp);
  const now = new Date();

  const pad = (num: number) => num.toString().padStart(2, "0");

  // get time in hh:mm
  const hhmm = `${pad(msgDate.getHours())}:${pad(msgDate.getMinutes())}`;

  // start of today
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const startOfMsgDay = new Date(
    msgDate.getFullYear(),
    msgDate.getMonth(),
    msgDate.getDate()
  );

  // difference in days
  const diffTime = startOfToday.getTime() - startOfMsgDay.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    // today
    return `Today, ${hhmm}`;
  } else if (diffDays > 0 && diffDays <= 7) {
    // within the last week
    const weekday = msgDate.toLocaleDateString("en-US", { weekday: "long" });
    return `${weekday}, ${hhmm}`;
  } else {
    // older than a week
    const day = pad(msgDate.getDate());
    const month = msgDate.toLocaleDateString("en-US", { month: "short" });
    return `${day} ${month}, ${hhmm}`;
  }
}

function Message({
  message,
  setMsgsAfterDelete,
}: {
  message: Message;
  setMsgsAfterDelete?: (msgId:string) => void;
}) {
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef(0);
  const messageRef = useRef<HTMLDivElement>(null);
  const [deleteMsg,{isLoading:isDeleting}]=useDeleteMessageMutation();
  const [isOpen,setIsOpen]=useState(false);

  const handleStart = (clientX: number) => {
    if (!message.isOwn) return; // Only allow dragging own messages
    setIsDragging(true);
    startX.current = clientX;
  };

  const handleMove = (clientX: number) => {
    if (!isDragging || !message.isOwn) return;

    const offset = clientX - startX.current;

    // Calculate threshold based on message width (30% of width, min 60px, max 100px)
    const messageWidth = messageRef.current?.offsetWidth || 0;
    const dynamicThreshold = Math.max(Math.min(messageWidth * 0.3, 100), 60);

    // Only allow dragging left (negative offset) to reveal delete
    const clampedOffset = Math.max(-dynamicThreshold - 20, Math.min(0, offset));
    setDragOffset(clampedOffset);
  };

  const handleEnd = () => {
    if (!isDragging || !message.isOwn) return;
    setIsDragging(false);

    // Calculate threshold based on message width
    const messageWidth = messageRef.current?.offsetWidth || 0;
    const dynamicThreshold = Math.max(Math.min(messageWidth * 0.3, 100), 60);

    // Swipe left to delete
    if (dragOffset < -dynamicThreshold) {
      setIsOpen(true);
    }

    // Reset position
    setDragOffset(0);
  };

  const getBackgroundColor = () => {
    if (!message.isOwn) return "bg-transparent";
    
    const absOffset = Math.abs(dragOffset);
    const messageWidth = messageRef.current?.offsetWidth || 0;
    const dynamicThreshold = Math.max(Math.min(messageWidth * 0.3, 100), 60);

    if (absOffset > dynamicThreshold) return "bg-red-500";
    if (absOffset > 10) return "bg-red-100 dark:bg-red-900";
    return "bg-transparent";
  };

  // Only show cursor-grab for own messages
  const cursorClass = message.isOwn
    ? isDragging
      ? "cursor-grabbing"
      : "cursor-grab"
    : "";

  return (
    <div
      ref={messageRef}
      className="rounded-lg overflow-hidden mb-0.5 relative max-w-xl inline-block min-w-[80px]"
    >
      <Dialog
        open={isOpen}
        onOpenChange={setIsOpen}
      >
        <DeleteAlert
          onDelete={async() => {
            try {
              await deleteMsg(message.id);
              setMsgsAfterDelete?.(message.id);
              setIsOpen(false);
            } catch (error) {
              const errMsg = (error as Error).message;
              toast.error(errMsg, {
                description: new Date().toLocaleString(),
              });
            }
          }}
          onCancel={() => setIsOpen(false)}
          isDeleting={isDeleting}
        />
      </Dialog>
      {/* Background with delete icon - only for own messages */}
      {message.isOwn && (
        <div
          className={`absolute inset-0 ${getBackgroundColor()} transition-colors flex items-center justify-end pr-6`}
        >
          {Math.abs(dragOffset) > 10 && (
            <Trash2
              className={`${
                Math.abs(dragOffset) >
                Math.max(Math.min((messageRef.current?.offsetWidth || 0) * 0.3, 100), 60)
                  ? "text-white"
                  : "text-red-500"
              } transition-colors`}
              size={20}
            />
          )}
        </div>
      )}

      {/* Message content */}
      <div
        className={`relative px-3 py-2 select-none ${
          message.isOwn
            ? "bg-primary text-primary-foreground"
            : "bg-secondary text-secondary-foreground"
        } ${cursorClass} ${
          isDragging
            ? "transition-none"
            : "transition-transform duration-200 ease-out"
        }`}
        style={{
          transform: `translateX(${dragOffset}px)`,
        }}
        onMouseDown={(e) => {
          handleStart(e.clientX);
        }}
        onMouseMove={(e) => {
          if (isDragging) {
            handleMove(e.clientX);
          }
        }}
        onMouseUp={handleEnd}
        onMouseLeave={() => {
          if (isDragging) {
            handleEnd();
          }
        }}
        onTouchStart={(e) => {
          handleStart(e.touches[0].clientX);
        }}
        onTouchMove={(e) => {
          if (isDragging) {
            handleMove(e.touches[0].clientX);
          }
        }}
        onTouchEnd={handleEnd}
      >
        <p className="text-sm whitespace-pre-wrap break-words pointer-events-none">
          {message.content}
        </p>
      </div>
    </div>
  );
}