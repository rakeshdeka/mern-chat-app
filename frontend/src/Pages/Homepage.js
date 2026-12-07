import { ChatIcon } from "@chakra-ui/icons";
import { Box, Heading, Tab, TabList, TabPanel, TabPanels, Tabs, Text } from "@chakra-ui/react";
import Login from "../components/Authentication/Login";
import SignUp from "../components/Authentication/SignUp";

export default function Homepage() {
  return (
    <div className="auth-layout">
      <section className="auth-intro">
        <div className="brand"><ChatIcon /> Chat Room</div>
        <Heading as="h1" size="2xl" lineHeight="1.1">Keep the conversation going.</Heading>
        <Text color="green.100" fontSize="lg">Send a direct message or get everyone together in a group chat.</Text>
      </section>
      <section className="auth-panel">
        <Box maxW="420px" width="100%">
          <Tabs colorScheme="teal" isLazy>
            <TabList mb={5}><Tab>Sign in</Tab><Tab>Create account</Tab></TabList>
            <TabPanels>
              <TabPanel p={0}><Login /></TabPanel>
              <TabPanel p={0}><SignUp /></TabPanel>
            </TabPanels>
          </Tabs>
        </Box>
      </section>
    </div>
  );
}
