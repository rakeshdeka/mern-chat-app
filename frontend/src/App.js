import { Redirect, Route, Switch } from "react-router-dom";
import { ChatState } from "./context/ChatProvider";
import Homepage from "./Pages/Homepage";
import ChatPage from "./Pages/ChatPage";
import "./App.css";

export default function App() {
  const { user } = ChatState();
  return (
    <main className="App">
      <Switch>
        <Route exact path="/">{user ? <Redirect to="/chats" /> : <Homepage />}</Route>
        <Route path="/chats">{user ? <ChatPage key={user._id} /> : <Redirect to="/" />}</Route>
        <Redirect to="/" />
      </Switch>
    </main>
  );
}
