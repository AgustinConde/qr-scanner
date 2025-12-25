import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";
import { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { verifyAuthHeader } from "../../lib/auth";

async function getUserId(provider: string, providerSub: string, email?: string) {
    const user = await prisma.user.upsert({
        where: { provider_providerSub: { provider, providerSub } },
        update: { email: email ?? undefined },
        create: { provider, providerSub, email }
    });
    return user.id;
}

async function handleGet(req: HttpRequest): Promise<HttpResponseInit> {
    const { sub, email } = await verifyAuthHeader(req);
    const userId = await getUserId("b2c", sub, email);
    const scans = await prisma.scan.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 100
    });
    return { status: 200, jsonBody: { scans } };
}

async function handlePost(req: HttpRequest): Promise<HttpResponseInit> {
    const body = (await req.json()) as { content?: string; type?: string; metadata?: unknown };
    const content = body.content?.trim();
    if (!content) {
        return { status: 400, jsonBody: { error: "content_required" } };
    }
    const type = body.type ?? "qr";
    const { sub, email } = await verifyAuthHeader(req);
    const userId = await getUserId("b2c", sub, email);
    const scan = await prisma.scan.create({
        data: {
            userId,
            content,
            type,
            metadata: body.metadata ?? Prisma.JsonNull
        }
    });
    return { status: 201, jsonBody: { scan } };
}

export async function scans(req: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    context.log("scans invoked", req.method);
    try {
        if (req.method === "GET") return await handleGet(req);
        if (req.method === "POST") return await handlePost(req);
        return { status: 405, jsonBody: { error: "method_not_allowed" } };
    } catch (err) {
        const message = err instanceof Error ? err.message : "unknown_error";
        if (message === "missing_token") return { status: 401, jsonBody: { error: "missing_token" } };
        if (message === "misconfigured_jwks") return { status: 500, jsonBody: { error: "jwks_not_configured" } };
        if (message === "invalid_sub") return { status: 401, jsonBody: { error: "invalid_token" } };
        return { status: 500, jsonBody: { error: message } };
    }
}

app.http("scans", {
    methods: ["GET", "POST"],
    authLevel: "anonymous",
    route: "scans",
    handler: scans
});
