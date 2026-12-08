import { afterEach, beforeAll, beforeEach, describe, expect, it, jest } from "@jest/globals";

/**
 * The Supabase runtime is mocked: the tests check which options createDb passes
 * to it and which role PrismaService asks for. Each role returns a marker.
 */
const client = {
  asAnon: jest.fn(() => "db-anon"),
  asServiceRole: jest.fn(() => "db-service-role"),
  asUser: jest.fn((jwt: string) => Promise.resolve(`db-user:${jwt}`)),
  close: jest.fn(() => Promise.resolve()),
};
const supabaseMock = jest.fn<(options: Record<string, unknown>) => Promise<typeof client>>(() =>
  Promise.resolve(client),
);
jest.unstable_mockModule("@prisma/orm-extension-supabase/runtime", () => ({
  supabase: supabaseMock,
}));

let createDb: typeof import("./db.js").createDb;
let PrismaService: typeof import("./prisma.service.js").PrismaService;
const original = { ...process.env };

beforeAll(async () => {
  ({ createDb } = await import("./db.js"));
  ({ PrismaService } = await import("./prisma.service.js"));
});

afterEach(() => {
  process.env = { ...original };
  jest.clearAllMocks();
});

function configure(jwksUrl: string | undefined): void {
  process.env.DATABASE_URL = "postgresql://postgres.ref:fake@pooler.example:5432/postgres";
  process.env.SUPABASE_URL = "https://ref.supabase.example";
  if (jwksUrl === undefined) delete process.env.SUPABASE_JWKS_URL;
  else process.env.SUPABASE_JWKS_URL = jwksUrl;
}

const DERIVED_JWKS = "https://ref.supabase.example/auth/v1/.well-known/jwks.json";

describe("createDb", () => {
  it("derives the JWKS from SUPABASE_URL when the variable is empty, as in .env.example", async () => {
    configure("");

    await createDb();

    expect(supabaseMock).toHaveBeenCalledWith(expect.objectContaining({ jwksUrl: DERIVED_JWKS }));
  });

  it("derives the JWKS when the variable does not exist", async () => {
    configure(undefined);

    await createDb();

    expect(supabaseMock).toHaveBeenCalledWith(expect.objectContaining({ jwksUrl: DERIVED_JWKS }));
  });

  it("uses the configured JWKS when there is one", async () => {
    configure(" https://jwks.example/keys.json ");

    await createDb();

    expect(supabaseMock).toHaveBeenCalledWith(
      expect.objectContaining({ jwksUrl: "https://jwks.example/keys.json" }),
    );
  });

  it("fails with a clear message when DATABASE_URL is missing", () => {
    configure(undefined);
    delete process.env.DATABASE_URL;

    expect(() => createDb()).toThrow("falta DATABASE_URL");
  });
});

describe("PrismaService", () => {
  beforeEach(() => {
    configure(undefined);
  });

  it("forAnon uses the Supabase public role and builds the client only once", async () => {
    const service = new PrismaService();

    await expect(service.forAnon()).resolves.toBe("db-anon");
    await expect(service.forServiceRole()).resolves.toBe("db-service-role");
    await expect(service.forUser("token")).resolves.toBe("db-user:token");

    expect(client.asAnon).toHaveBeenCalledTimes(1);
    expect(supabaseMock).toHaveBeenCalledTimes(1);
  });

  it("closes the connection when the app shuts down", async () => {
    const service = new PrismaService();
    await service.forAnon();

    await service.onModuleDestroy();

    expect(client.close).toHaveBeenCalled();
  });
});
