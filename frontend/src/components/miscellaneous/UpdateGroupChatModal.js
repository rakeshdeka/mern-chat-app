import { useState } from "react";
import { SettingsIcon } from "@chakra-ui/icons";
import {
  Button, FormControl, FormLabel, Heading, IconButton, Input, Modal, ModalBody, ModalCloseButton,
  ModalContent, ModalFooter, ModalHeader, ModalOverlay, Tag, TagCloseButton, TagLabel, Wrap,
  useDisclosure, useToast,
} from "@chakra-ui/react";
import axios from "axios";
import { ChatState } from "../../context/ChatProvider";
import UserSearch from "./UserSearch";

export default function UpdateGroupChatModal({ refreshChats }) {
  const modal = useDisclosure();
  const { selectedChat: chat, setSelectedChat, setChats, user } = ChatState();
  const [name, setName] = useState("");
  const [pending, setPending] = useState("");
  const toast = useToast();
  const isAdmin = chat.groupAdmin?._id === user._id;

  async function update(action, fields) {
    if (pending) return;
    setPending(action);
    try {
      const { data } = await axios.put(`/api/chat/${action}`, { chatId: chat._id, ...fields }, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const left = action === "groupremove" && fields.userId === user._id;
      setSelectedChat((current) => current?._id === chat._id ? (left ? null : data) : current);
      setChats((current) => left ? current.filter((item) => item._id !== chat._id) :
        current.map((item) => item._id === chat._id ? data : item));
      refreshChats();
      if (left) modal.onClose();
    } catch (error) {
      toast({ title: "Could not update group", description: error.response?.data?.message,
        status: "error", isClosable: true });
    } finally {
      setPending("");
    }
  }

  return (
    <>
      <IconButton variant="ghost" aria-label="Group settings" icon={<SettingsIcon />}
        onClick={() => { setName(chat.chatName); modal.onOpen(); }} />
      <Modal isOpen={modal.isOpen} onClose={modal.onClose} isCentered scrollBehavior="inside">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Group settings</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <form onSubmit={(event) => { event.preventDefault(); if (name.trim()) update("rename", { chatName: name }); }}>
              <FormControl id="edit-group-name" isRequired mb={4}>
                <FormLabel>Group name</FormLabel>
                <div className="password-field">
                  <Input value={name} onChange={(event) => setName(event.target.value)} />
                  <Button type="submit" isDisabled={!!pending || !name.trim() || name.trim() === chat.chatName}>Save</Button>
                </div>
              </FormControl>
            </form>
            <Heading size="xs" mb={2}>Members</Heading>
            <Wrap mb={4}>
              {chat.users.map((member) => <Tag key={member._id}>
                <TagLabel>{member.name}{chat.groupAdmin?._id === member._id ? " (admin)" : ""}</TagLabel>
                {isAdmin && member._id !== user._id && <TagCloseButton isDisabled={!!pending}
                  aria-label={`Remove ${member.name}`} onClick={() => update("groupremove", { userId: member._id })} />}
              </Tag>)}
            </Wrap>
            {isAdmin && <>
              <Heading size="xs" mb={2}>Add members</Heading>
              <UserSearch excluded={chat.users.map((member) => member._id)} disabled={!!pending}
                onSelect={(member) => update("groupadd", { userId: member._id })} />
            </>}
          </ModalBody>
          <ModalFooter>
            <Button variant="outline" colorScheme="red" isDisabled={!!pending}
              onClick={() => update("groupremove", { userId: user._id })}>Leave group</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
