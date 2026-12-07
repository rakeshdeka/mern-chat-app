import { useState } from "react";
import { ChatIcon, ChevronDownIcon, SearchIcon } from "@chakra-ui/icons";
import {
  Avatar, Button, Drawer, DrawerBody, DrawerCloseButton, DrawerContent, DrawerHeader, DrawerOverlay,
  Menu, MenuButton, MenuItem, MenuList, Spinner, useDisclosure, useToast,
} from "@chakra-ui/react";
import axios from "axios";
import { ChatState } from "../../context/ChatProvider";
import ProfileModal from "./ProfileModal";
import UserSearch from "./UserSearch";

export default function SideDrawer() {
  const { user, setUser, setSelectedChat, setChats } = ChatState();
  const search = useDisclosure();
  const profile = useDisclosure();
  const toast = useToast();
  const [pending, setPending] = useState(false);

  async function accessChat(member) {
    if (pending) return;
    setPending(true);
    try {
      const { data } = await axios.post("/api/chat", { userId: member._id }, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setChats((chats) => chats.some((chat) => chat._id === data._id) ? chats : [data, ...chats]);
      setSelectedChat(data);
      search.onClose();
    } catch (error) {
      toast({ title: "Could not open conversation", description: error.response?.data?.message,
        status: "error", isClosable: true });
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <header className="chat-toolbar">
        <div className="brand"><ChatIcon /> Chat Room</div>
        <div className="toolbar-actions">
          <Button leftIcon={<SearchIcon />} onClick={search.onOpen} variant="outline" size="sm">Find people</Button>
          <Menu>
            <MenuButton as={Button} variant="ghost" size="sm" rightIcon={<ChevronDownIcon />} aria-label="Account menu">
              <Avatar size="xs" name={user.name} src={user.pic} />
            </MenuButton>
            <MenuList>
              <MenuItem onClick={profile.onOpen}>My profile</MenuItem>
              <MenuItem onClick={() => setUser(null)}>Sign out</MenuItem>
            </MenuList>
          </Menu>
        </div>
      </header>
      <ProfileModal user={user} disclosure={profile} />
      <Drawer placement="left" onClose={search.onClose} isOpen={search.isOpen}>
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerHeader>Find people</DrawerHeader>
          <DrawerBody>
            {search.isOpen && <UserSearch onSelect={accessChat} disabled={pending} />}
            {pending && <Spinner label="Opening conversation" />}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}
