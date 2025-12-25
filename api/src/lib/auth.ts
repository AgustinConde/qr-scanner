import { createRemoteJWKSet, jwtVerify } from "jose";
import type { JWTPayload } from "jose";
import type { HttpRequest } from "@azure/functions";

const tenant = process.env.B2C_TENANT_NAME;
const policy = process.env.B2C_POLICY;
const audience = process.env.API_AUDIENCE;

if (!tenant || !policy || !audience) {
    // eslint-disable-next-line no-console
    console.warn("B2C env vars missing: B2C_TENANT_NAME, B2C_POLICY, API_AUDIENCE");
}

const jwksUrl = tenant && policy ? `https://${tenant}/discovery/v2.0/keys?p=${policy}` : "";
const issuer = tenant && policy ? `https://${tenant}/${policy}/v2.0/` : "";

const jwks = jwksUrl ? createRemoteJWKSet(new URL(jwksUrl)) : null;

type Verified = {
    sub: string;
    email?: string;
    raw: JWTPayload;
};

export async function verifyAuthHeader(req: HttpRequest): Promise<Verified> {
    const auth = req.headers.get("authorization") || req.headers.get("Authorization");
    if (!auth || !auth.startsWith("Bearer ")) {
        throw new Error("missing_token");
    }
    const token = auth.slice("Bearer ".length).trim();
    if (!jwks || !issuer) {
        throw new Error("misconfigured_jwks");
    }
    const { payload } = await jwtVerify(token, jwks, {
        issuer,
        audience
    });
    const sub = payload.sub;
    if (!sub) {
        throw new Error("invalid_sub");
    }
    return { sub, email: typeof payload.email === "string" ? payload.email : undefined, raw: payload };
}
