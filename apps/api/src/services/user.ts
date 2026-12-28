import { lockSubject, deletionFor } from "./accountDeletion.js";
import { eq } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";

import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { CognitoJwtPayload } from "aws-jwt-verify/jwt-model";

const domain = process.env.COGNITO_DOMAIN;

if (!domain) {
  throw new Error("COGNITO_DOMAIN is not configured");
}

export const getCognitoUserInfo = async (token: string) => {
  const response = await fetch(`${domain}/oauth2/userInfo`, {
    redirect: "error",
    signal: AbortSignal.timeout(4000),
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }).catch((cause) => {
    throw new HTTPException(503, { cause });
  });

  if (response.status === 401 || response.status === 403)
    throw new HTTPException(401);
  if (response.status === 429) throw new HTTPException(429);
  if (!response.ok) {
    throw new HTTPException(503);
  }

  return response.json() as Promise<{
    sub: string;
    email?: string;
    email_verified?: boolean;
  }>;
};

export const findUserBySub = async (
  sub: string,
  conn: Pick<typeof db, "select"> = db,
) => {
  const [user] = await conn
    .select()
    .from(users)
    .where(eq(users.cognitoSub, sub))
    .limit(1);
  return user;
};

export const getOrCreateUser = async (
  payload: CognitoJwtPayload,
  token: string,
  onPhase?: (phase: "userInfo" | "register") => void,
) => {
  const existingUser = await findUserBySub(payload.sub);

  if (existingUser) {
    return existingUser;
  }

  if (await deletionFor(db, payload.sub)) throw new HTTPException(401);
  onPhase?.("userInfo");
  const userInfo = await getCognitoUserInfo(token);
  if (userInfo.sub !== payload.sub) {
    throw new Error("Cognito UserInfo subject mismatch");
  }

  onPhase?.("register");
  return db.transaction(async (tx) => {
    await lockSubject(tx, payload.sub);
    if (await deletionFor(tx, payload.sub)) throw new HTTPException(401);
    const [createdUser] = await tx
      .insert(users)
      .values({
        cognitoSub: payload.sub,
        email:
          typeof payload.username === "string" &&
          /^SignInWithApple_/i.test(payload.username)
            ? null
            : (userInfo.email ?? null),
      })
      .onConflictDoNothing({ target: users.cognitoSub })
      .returning();

    // First requests from Web and iOS can race. Never merge users by email.
    const user = createdUser ?? (await findUserBySub(payload.sub, tx));
    if (!user) throw new Error("Cognito user registration failed");
    return user;
  });
};
