import { useState, useEffect } from "react";  //useEffect:Runs once when page loads
import axios from "axios";


function Chat() {
const [message, setMessage] = useState("");
const [messages, setMessages] = useState([]);

useEffect(()=>{
  axios.get("http://localhost:5000/chat_history")
  .then((res)=>{
    const history = [];

    res.data.forEach(chat =>{
       history.push({ sender: "user", text: chat.user_message }); //history.push:Converts DB rows into chat format
       history.push({ sender: "bot", text: chat.bot_response });
    });
    setMessages(history);
  })
  .catch(err => console.log(err));
},[]);

  const sendMessage =  async () => {
    if (message.trim() === "") return;

      // show user message immediately
  setMessages((prev) => [...prev, { sender: "user", text: message }]);
try {
    // call ai
    const aiRes =  await axios.post(
      "http://localhost:5000/api/ai/chat",
      {message}
    );
    console.log("AI RESPONSE:", aiRes.data);

    const botReply = aiRes.data?.reply || "AI failed to respond";

    // show bot message
    setMessages((prev) => [ ...prev, { sender: "bot", text: botReply }]);

   await axios.post("http://localhost:5000/save_chat",
    {
      user_message:message,
      bot_response:botReply
    }
   );

  } catch (error) {
    console.error(error);
    alert("Error communicating with server");
  }

    setMessage("");
  };



  return (
    <div style={{ width: "400px", margin: "50px auto" }}>
      <h2>AI Chatbot</h2>

      <div
        style={{
          border: "1px solid #ccc",
          height: "300px",
          padding: "10px",
          overflowY: "auto",
        }}
      >
        {messages.map((msg, index) => (
          <div key={index}>
            <b>{msg.sender}:</b>
            {msg.text}
          </div>
        ))}
      </div>
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type Message....."
        style={{ width: "70%" }}
      ></input>

      <button onClick={sendMessage}>Send</button>
    </div>
  );
}

export default Chat;
