# mern-chat-app

## Run locally

1. Install dependencies with `npm ci` and `npm --prefix frontend ci --legacy-peer-deps`.
2. Start MongoDB locally or set `MONGO_URI` in a root `.env` file to your MongoDB connection string. The default is `mongodb://127.0.0.1:27017/mern-chat-app`.
3. Set `JWT_SECRET` in the same file to a long random secret. Keep the file out of Git.
4. Run `npm start` from the root, then run `npm --prefix frontend start` in another terminal and open http://localhost:3000. The frontend development proxy expects the backend on port 5000.
5. To serve the production frontend from Express, run `npm --prefix frontend run build` and restart the backend, then open http://localhost:5000.

Create an account in the app to start chatting.

# Features

### Authenticaton
![Picture1](https://github.com/rakeshdeka/mern-chat-app/assets/58238022/ab244fe8-7c60-4cdf-9485-f370cd3b7f51)
![Picture2](https://github.com/rakeshdeka/mern-chat-app/assets/58238022/0775f719-ee0d-4491-be9d-de143babbf1f)
### One to One chat
![Picture3](https://github.com/rakeshdeka/mern-chat-app/assets/58238022/f45120f8-f552-4392-ba27-644553232494)
### Real Time Chatting with Typing indicators
![Picture4](https://github.com/rakeshdeka/mern-chat-app/assets/58238022/99658107-eba5-46f9-b9c8-2b5652eb5669)
### Search users
![Picture5](https://github.com/rakeshdeka/mern-chat-app/assets/58238022/5fb81aa9-abef-4d3d-98dc-8093e37639c1)
### Create group chat
![Picture6](https://github.com/rakeshdeka/mern-chat-app/assets/58238022/348c2e7f-6764-42bb-93f5-d5428aa8c6fb)
### Add or remove users from group
![Picture7](https://github.com/rakeshdeka/mern-chat-app/assets/58238022/469979fe-87ef-4b5e-bee3-67fa5bce182f)
### View user profile
![Picture8](https://github.com/rakeshdeka/mern-chat-app/assets/58238022/cc727c64-6982-4267-8a3f-9a95adc29e4a)
