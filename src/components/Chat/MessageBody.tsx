import { Box, Avatar, ImageList, ImageListItem } from "@mui/material";
import { Message } from "../../interface/Chat";
import { compareAsc } from "date-fns";

interface IData {
  messages: Message[];
  uId: string;
  userProfile?: string;
  imageUrls: string[];
}

export default function MessageBody(props: IData) {
  const userInfo = JSON.parse(localStorage.getItem("user") || "null");
  const chatMessages = props.messages.filter((message) => message.participants.includes(props.uId));
  return (
    <div>
      {chatMessages.sort((a, b) =>
        compareAsc(new Date(a.timestamp), new Date(b.timestamp))
      )
        .map((mess, index) => (
          <Box
            key={index}
          >
            {mess.content.map((chat, index) => (
              <Box
                key={index}
                sx={{
                  display: "flex",
                  justifyContent: chat.senderId === userInfo.uid ? "end" : "start",
                  mt: 1,
                  ml: chat.senderId === userInfo.uid ? 0 : 1,
                  mr: chat.senderId === userInfo.uid ? 1 : 0,
                }}
              >
                <Box sx={{ flexDirection: "column" }}>
                  {chat.message && (
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      {chat.senderId !== userInfo.uid && (
                        <Avatar
                          src={props.userProfile}
                          sx={{ width: "25px", height: "25px", mr: 1 }}
                        />
                      )}

                      <Box
                        sx={{
                          px: 1.5,
                          py: 1,
                          borderRadius: "18px",
                          fontSize: 15,
                          maxWidth: 220,
                          whiteSpace: "pre-wrap",
                          wordWrap: "break-word",
                          bgcolor: chat.senderId === userInfo.uid ? "primary.main" : "var(--app-surface-strong)",
                          color: chat.senderId === userInfo.uid ? "primary.contrastText" : "text.primary",
                        }}
                      >
                        {chat.message}
                      </Box>
                    </Box>
                  )}

                  {chat.emoji && (
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      {chat.senderId !== userInfo.uid && (
                        <Avatar
                          src={props.userProfile}
                          sx={{ width: "25px", height: "25px", mr: 1 }}
                        />
                      )}
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          color: "var(--app-text-secondary)",
                        }}
                      >
                        <Box sx={{ fontSize: 32, lineHeight: 1.2 }} role="img">
                        {String.fromCodePoint(parseInt(chat.emoji, 16))}
                      </Box>
                      </Box>
                    </Box>
                  )}

                  {chat.photoMessage.length !== 0 && (
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        color: "var(--app-text-secondary)",
                      }}
                    >
                      <Box sx={{ display: "flex", mb: -1.5 }}>
                        {chat.senderId !== userInfo.uid && (
                          <Avatar
                            src={props.userProfile}
                            sx={{ width: "25px", height: "25px", mr: 1 }}
                          />
                        )}
                      </Box>
                      <Box
                        sx={{
                          color: "var(--app-text)",
                          display: "flex",
                          justifyContent:
                            chat.senderId === userInfo.uid ? "end" : "start",
                        }}
                      >
                        <ImageList
                          sx={{
                            width: "50%",
                            height: "auto",
                          }}
                          cols={1}
                        >
                          {chat.photoMessage.map((image, index) => (
                            <ImageListItem key={index}>
                              <img
                                src={props.imageUrls.find((item) => item.includes(image))}
                                alt={`Photo ${index + 1}`}
                                loading="lazy"
                                style={{ borderRadius: "10px" }}
                              />
                            </ImageListItem>
                          ))}
                        </ImageList>
                      </Box>
                    </Box>
                  )}
                </Box>
              </Box>
            ))}

          </Box>
        ))}
    </div>
  );
}
