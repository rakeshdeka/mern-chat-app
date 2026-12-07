import { useEffect, useState } from "react";
import { Input, Spinner, Text } from "@chakra-ui/react";
import axios from "axios";
import { ChatState } from "../../context/ChatProvider";
import UserListItem from "../userAvatar/UserListItem";

export default function UserSearch({ onSelect, excluded = [], disabled = false }) {
  const { user } = ChatState();
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const query = input.trim();
  const token = user.token;

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const { data } = await axios.get("/api/user", {
          params: { search: query }, headers: { Authorization: `Bearer ${token}` }, signal: controller.signal,
        });
        if (!controller.signal.aborted) setResult({ query, users: data });
      } catch {
        if (!controller.signal.aborted) setResult({ query, failed: true });
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, token]);

  const users = result?.query === query && result.users?.filter((member) => !excluded.includes(member._id));

  return (
    <>
      <Input aria-label="Search by name or email" placeholder="Search by name or email" value={input}
        maxLength={100} onChange={(event) => { if (event.target.value.trim() !== query) setResult(null); setInput(event.target.value); }} mb={3} />
      {query && result?.query !== query && <Spinner label="Searching users" />}
      {query && result?.query === query && result.failed && <Text role="alert">Search failed. Edit the query to try again.</Text>}
      {users && !users.length && <Text color="gray.600">No matching users.</Text>}
      <div className="search-results">
        {users && users.map((member) => <UserListItem key={member._id} user={member}
          disabled={disabled} handleFunction={() => onSelect(member)} />)}
      </div>
    </>
  );
}
