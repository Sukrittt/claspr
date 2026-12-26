import { createTRPCRouter } from "@/server/trpc";
import {
  getUserRole,
  registerUser,
  onBoardUser,
  deleteAccount,
} from "@/server/user/routes";

export const userRouter = createTRPCRouter({
  registerUser,
  getUserRole,
  onBoardUser,
  deleteAccount,
});
