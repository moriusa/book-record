import { CognitoJwtVerifier } from "aws-jwt-verify";
import { JwtParseError } from "aws-jwt-verify/error";

export function createAccessTokenVerifier(env: NodeJS.ProcessEnv) {
  const userPoolId = env.COGNITO_USER_POOL_ID?.trim();
  const webClientId = env.COGNITO_CLIENT_ID?.trim();
  const iosClientId = env.COGNITO_IOS_CLIENT_ID?.trim();

  if (!userPoolId || !webClientId) {
    throw new Error("COGNITO_USER_POOL_ID and COGNITO_CLIENT_ID are required");
  }

  return CognitoJwtVerifier.create({
    userPoolId,
    tokenUse: "access",
    clientId: iosClientId ? [webClientId, iosClientId] : webClientId,
    // The verifier checks expiration when present. Require both claims before
    // any account lookup, including the Apple session revocation check.
    customJwtCheck({ payload }) {
      if (
        typeof payload.sub !== "string" ||
        !payload.sub.trim() ||
        !Number.isFinite(payload.exp)
      ) {
        throw new JwtParseError("Required access token claims missing");
      }
    },
  });
}
