import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";

export async function health(req: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    context.log("Health check triggered");
    return {
        status: 200,
        jsonBody: {
            status: "ok",
            service: "qr-scanner-api",
            timestamp: new Date().toISOString()
        }
    };
}

app.http("health", {
    methods: ["GET"],
    authLevel: "anonymous",
    route: "health",
    handler: health
});
