import { CognitoJwtVerifier } from "aws-jwt-verify";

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
  });
}
