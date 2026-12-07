import { ViewIcon } from "@chakra-ui/icons";
import {
  Avatar, IconButton, Modal, ModalBody, ModalCloseButton, ModalContent, ModalHeader,
  ModalOverlay, Text, useDisclosure,
} from "@chakra-ui/react";

export default function ProfileModal({ user, disclosure }) {
  const local = useDisclosure();
  const { isOpen, onOpen, onClose } = disclosure || local;
  return (
    <>
      {!disclosure && <IconButton aria-label="View profile" icon={<ViewIcon />} onClick={onOpen} variant="ghost" />}
      <Modal isOpen={isOpen} onClose={onClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{user.name}</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <Avatar name={user.name} src={user.pic} size="xl" />
            {user.email && <Text mt={3} overflowWrap="anywhere">{user.email}</Text>}
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
}
