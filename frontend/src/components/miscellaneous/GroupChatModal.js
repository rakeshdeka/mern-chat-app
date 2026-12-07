import { cloneElement, useState } from "react";
import {
  Button, FormControl, FormLabel, Input, Modal, ModalBody, ModalCloseButton, ModalContent,
  ModalFooter, ModalHeader, ModalOverlay, Tag, TagCloseButton, TagLabel, Wrap, useDisclosure, useToast,
} from "@chakra-ui/react";
import axios from "axios";
import { ChatState } from "../../context/ChatProvider";
import UserSearch from "./UserSearch";

export default function GroupChatModal({ children }) {
  const modal = useDisclosure();
  const [name, setName] = useState("");
  const [members, setMembers] = useState([]);
  const [pending, setPending] = useState(false);
  const { user, setChats, setSelectedChat } = ChatState();
  const toast = useToast();

  async function submit(event) {
    event.preventDefault();
    if (pending || !name.trim() || members.length < 2) return;
    setPending(true);
    try {
      const { data } = await axios.post("/api/chat/group", {
        name, users: members.map((member) => member._id),
      }, { headers: { Authorization: `Bearer ${user.token}` } });
      setChats((chats) => [data, ...chats]);
      setSelectedChat(data);
      setName("");
      setMembers([]);
      modal.onClose();
    } catch (error) {
      toast({ title: "Could not create group", description: error.response?.data?.message,
        status: "error", isClosable: true });
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      {cloneElement(children, { onClick: modal.onOpen })}
      <Modal isOpen={modal.isOpen} onClose={modal.onClose} isCentered scrollBehavior="inside">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>New group</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <form id="new-group" onSubmit={submit}>
              <FormControl id="new-group-name" isRequired mb={4}>
                <FormLabel>Group name</FormLabel>
                <Input value={name} onChange={(event) => setName(event.target.value)} />
              </FormControl>
            </form>
            <FormLabel as="p">Choose at least two people</FormLabel>
            <Wrap mb={3}>
              {members.map((member) => <Tag key={member._id} colorScheme="teal">
                <TagLabel>{member.name}</TagLabel>
                <TagCloseButton aria-label={`Remove ${member.name}`}
                  onClick={() => setMembers((current) => current.filter((item) => item._id !== member._id))} />
              </Tag>)}
            </Wrap>
            <UserSearch excluded={members.map((member) => member._id)} disabled={pending}
              onSelect={(member) => setMembers((current) => [...current, member])} />
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="teal" type="submit" form="new-group" isLoading={pending}
              isDisabled={!name.trim() || members.length < 2}>Create group</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
