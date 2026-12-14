import { randomInt } from "crypto";

type Team = "D2R" | "Regional" | "Global" ;

type UserCredentials = {
  userName: string;
  password: string;
};

const TEAM_EMAIL_PREFIX: Record<Team, string> = {
  D2R: "test.elsevier.b2b.ecom+d2r",
  Regional: "test.elsevier.regional.ecom+",
  Global: "test.elsevier.global.ecom+",
};

export function generateUserName(team: Team): UserCredentials {
  const timestamp = Math.floor(Date.now() / 1000);
  const randomNumber = randomInt(0, 1000);

  return {
    userName: `${TEAM_EMAIL_PREFIX[team]}${timestamp}${randomNumber}@gmail.com`,
    password: "Spoon!23",
  };
}