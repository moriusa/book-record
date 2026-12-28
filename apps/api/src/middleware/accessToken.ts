import { testFlightClient } from "../services/storeDeployment.js";
import { CognitoJwtVerifier } from "aws-jwt-verify";
import { JwtParseError } from "aws-jwt-verify/error";

export function createAccessTokenVerifier(env: NodeJS.ProcessEnv) {
  const userPoolId = env.COGNITO_USER_POOL_ID?.trim();
  const webClientId = env.COGNITO_CLIENT_ID?.trim();
  const iosClientId = env.COGNITO_IOS_CLIENT_ID?.trim();

  if (!userPoolId || !webClientId) {
    throw new Error("COGNITO_USER_POOL_ID and COGNITO_CLIENT_ID are required");
  }

  const clients = [webClientId];
  if (iosClientId) clients.push(iosClientId);
  const beta = testFlightClient(env);
  if (beta) clients.push(beta);
  return CognitoJwtVerifier.create({
    userPoolId,
    tokenUse: "access",
    clientId: clients,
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
