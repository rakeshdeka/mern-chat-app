import { Avatar, Button, Text } from "@chakra-ui/react";

export default function UserListItem({ user, handleFunction, disabled }) {
  return (
    <Button onClick={handleFunction} isDisabled={disabled} variant="ghost" justifyContent="flex-start"
      gap={3} h="auto" py={2} width="100%" minW={0}>
      <Avatar size="sm" name={user.name} src={user.pic} />
      <span className="chat-list-label">
        <strong>{user.name}</strong>
        <Text as="span" fontWeight="normal">{user.email}</Text>
      </span>
    </Button>
  );
}
