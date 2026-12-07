import { useState } from "react";
import { Button, FormControl, FormLabel, Input, VStack, useToast } from "@chakra-ui/react";
import axios from "axios";
import { ChatState } from "../../context/ChatProvider";

export default function AuthForm({ register = false }) {
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const { setUser } = ChatState();
  const toast = useToast();

  async function submit(event) {
    event.preventDefault();
    const { email, password, name, confirmation, avatar } = Object.fromEntries(new FormData(event.currentTarget));
    setPending(true);
    try {
      if (register && password !== confirmation) throw new Error("The passwords do not match");
      let pic;
      if (register && avatar.size) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(avatar.type) || avatar.size > 64 * 1024) {
          throw new Error("Choose a JPEG, PNG, or WebP image up to 64 KB");
        }
        pic = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error("Could not read the selected image"));
          reader.readAsDataURL(avatar);
        });
      }
      const { data } = await axios.post(register ? "/api/user" : "/api/user/login",
        register ? { name, email, password, pic } : { email, password });
      setUser(data);
    } catch (error) {
      toast({ title: register ? "Could not create account" : "Could not sign in",
        description: error.response?.data?.message || error.message, status: "error", isClosable: true });
    } finally {
      setPending(false);
    }
  }

  return (
    <VStack as="form" align="stretch" spacing={4} onSubmit={submit}>
      {register && <FormControl id="register-name" isRequired>
        <FormLabel>Name</FormLabel><Input name="name" autoComplete="name" />
      </FormControl>}
      <FormControl id={register ? "register-email" : "login-email"} isRequired>
        <FormLabel>Email</FormLabel><Input name="email" type="email" autoComplete="email" />
      </FormControl>
      <FormControl id={register ? "register-password" : "login-password"} isRequired>
        <FormLabel>Password</FormLabel>
        <div className="password-field">
          <Input name="password" type={showPassword ? "text" : "password"}
            autoComplete={register ? "new-password" : "current-password"} />
          <Button type="button" variant="ghost" onClick={() => setShowPassword((visible) => !visible)}>
            {showPassword ? "Hide" : "Show"}
          </Button>
        </div>
      </FormControl>
      {register && <>
        <FormControl id="register-confirmation" isRequired>
          <FormLabel>Confirm password</FormLabel>
          <Input name="confirmation" type={showPassword ? "text" : "password"} autoComplete="new-password" />
        </FormControl>
        <FormControl id="register-avatar">
          <FormLabel>Profile photo (optional, up to 64 KB)</FormLabel>
          <Input name="avatar" type="file" accept="image/jpeg,image/png,image/webp" p={1} />
        </FormControl>
      </>}
      <Button type="submit" colorScheme="teal" isLoading={pending}>{register ? "Create account" : "Sign in"}</Button>
    </VStack>
  );
}
