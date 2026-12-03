import { User } from "../../users/entities";

export interface AuthResponseDto{
  user: User;
  token: string;
}
