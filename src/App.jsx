import { useState } from 'react';
import reactLogo from './assets/react.svg';
import './App.css';
import '@chatscope/chat-ui-kit-styles/dist/default/styles.min.css';
import { MainContainer, ChatContainer, MessageList, Message, MessageInput, TypingIndicator } from '@chatscope/chat-ui-kit-react';

const API_key = import.meta.env.VITE_OPENAI_API_KEY;
function Title() {
  return(
    <h1 style={{ fontSize: "32px", textAlign: "left", color: "#1aabed"}}>
        CourseKata Chatbot
    </h1>  
    
  );
}

function App() {


//creates an array that is called messages and once updated, it becomes setmessages
  const [messages, setMessages] = useState([
    {
      message: "Welcome to the Edpsych 215 helper tool, please ask me any questions you have!",
      sender: "Chatbot",
      direction: "incoming"
      
    }

  ]);
  const [isTyping, setIsTyping] = useState(false);

  //constant that represents what message inputed by user
  const handleSend = async (message) => {
    const newMessage = {
      message: message,
      sender: "user",
      direction: "outgoing"
    };
  
    const newMessages = [...messages, newMessage]; // all the old messages + the new message

    //update the message state
    setMessages(newMessages);

    //typing indicator
    setIsTyping(true);
    //process messages to chatgpt
    await processMessageToChatGpt(newMessages);

  };

   //fake chat message that if the server is unavailable
  /*const processMessageToChatGpt = async (chatMessages) => {
    setMessages((prevMessages) => [
      ...prevMessages,
      {
        message: "Sorry, the server is currently unavailable. Please try again later.",
        sender: "Chatbot",
        direction: "incoming",
        position: "single",
        avatar: "https://cdn-icons-png.flaticon.com/512/4712/4712107.png"
      }
    ]);
  
    setIsTyping(false);
  };*/
 

  async function processMessageToChatGpt(chatMessages) {

    let apiMessages = chatMessages.map((messageObject) => {
      let role = "";
      if (messageObject.sender === "Chatgpt") {
        role = "assistant"
      } else {
        role = "user"
      } 
      return { role: role, content: messageObject.message }
    });

    const systemMessages ={
      role: "system",
      content: "Before responding, if the question is unclear, prompt the user to  clarify the question"
    }

    const apiRequestBody = {
      "model": "gpt-3.5-turbo",
      "messages": [
        systemMessages,
        ...apiMessages
      ]
    }

    await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_key}`, 
        "Content-Type": "application/json"
      },
      body: JSON.stringify(apiRequestBody)

    }).then((data) => {
      return data.json();
    }).then((data) => {
      console.log(data);
      console.log(data.choices[0].message.content);
      setMessages(
        [...chatMessages, {
          message: data.choices[0].message.content,
          sender: "ChatGPT",
          direction: "incoming"
        }]
      );
      setIsTyping(false);
    });
  }
  
  //translate chatgpt array to accept current array

 
  //typingIndicator=[typing ? <TypingIndicator content="chatbot is typing" /> : null]


  return (
    
    <div className="App" style={{ backgroundColor: "#f0f0f0", minHeight: "85vh", minWidth:"150", padding: "20px",border: "10px",overflow: "hidden",width: "100%"}}>
      <Title />
      <div style={{position:"relative", height: "600px", width: "1200px" }}>
        <MainContainer>
          <ChatContainer>
            <MessageList
              typingIndicator={isTyping ? <TypingIndicator content="ChatGPT is typing" /> : null}
            >
              {messages.map((message, i) => {
                 return <Message key={i} model={message} />
              })}
            </MessageList>
            <MessageInput style={{ height: "80px", fontSize: "16px" }}
              placeholder="Type message here" onSend={handleSend}
            />
          </ChatContainer>
        </MainContainer>
      </div>
    </div>
  );
}

export default App;
