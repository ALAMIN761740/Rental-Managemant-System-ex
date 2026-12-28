// API tests. They use a REAL MongoDB database whose name ends with "_test" (it is wiped).
// Cloudinary is replaced with a fake, so no real images are uploaded.
import { after, before, describe, mock, test } from "node:test";
import assert from "node:assert/strict";

Object.assign(process.env, {
    NODE_ENV: "test",
    MONGODB_URI: process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27017/rentspace_test",
    JWT_SECRET: "test-only-secret",
    CLIENT_URL: "http://localhost:5173",
    AUTH_RATE_LIMIT: "8",
    CLOUDINARY_CLOUD_NAME: "test-cloud",
    CLOUDINARY_API_KEY: "test-key",
    CLOUDINARY_API_SECRET: "test-secret",
});

const { default: mongoose } = await import("mongoose");
const { default: jwt } = await import("jsonwebtoken");
const { default: app } = await import("../src/app.js");
const { default: cloudinary } = await import("../src/config/cloudinary.js");
const { default: User } = await import("../src/modules/auth/user.model.js");
const { default: Listing } = await import("../src/modules/listings/listing.model.js");

let server;
let base;
let uploadCount = 0;
let failUpload = false;
const destroyed = [];

mock.method(cloudinary.uploader, "upload_stream", (options, done) => ({
    end: () => {
        if (failUpload) return done(new Error("fake outage"));
        const publicId = `${options.folder}/img${++uploadCount}`;
        done(null, { public_id: publicId, secure_url: `https://res.cloudinary.com/test-cloud/image/upload/v1/${publicId}.png` });
    },
}));
mock.method(cloudinary.uploader, "destroy", async (publicId) => destroyed.push(publicId));

// A tiny "browser" that remembers its login cookie.
const createClient = () => {
    let cookie = "";
    return {
        get cookie() { return cookie; },
        set cookie(value) { cookie = value; },
        async request(method, path, { body, form, headers = {} } = {}) {
            const response = await fetch(base + path, {
                method,
                headers: { ...(cookie && { cookie }), ...(body && { "content-type": "application/json" }), ...headers },
                body: form || (body && (typeof body === "string" ? body : JSON.stringify(body))),
            });
            const setCookie = response.headers.get("set-cookie");
            if (setCookie) cookie = setCookie.split(";")[0];
            return { status: response.status, body: await response.json(), headers: response.headers, setCookie };
        },
    };
};

const owner = createClient();
const other = createClient();
const guest = createClient();
let listingId;
let photo;

const imageForm = (bytes, type = "image/png", name = "a.png") => {
    const form = new FormData();
    form.append("image", new Blob([bytes], { type }), name);
    return form;
};
const PNG = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");

const listingData = (extra = {}) => ({
    title: "Sunny room in Mirpur",
    description: "A bright room close to the metro station, ideal for students.",
    category: "sublet",
    price: 6000,
    location: { district: "Dhaka", area: "Mirpur 10", address: "Road 3" },
    contactPhone: "01712345678",
    photos: [photo],
    ...extra,
});

before(async () => {
    assert.match(process.env.MONGODB_URI, /_test(\?|$)/, "Tests only run on a database ending in _test");
    await mongoose.connect(process.env.MONGODB_URI);
    await mongoose.connection.dropDatabase();
    await Promise.all([User.init(), Listing.init()]);
    server = app.listen(0);
    base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    server.close();
    await mongoose.disconnect();
});

describe("general", () => {
    test("health endpoint returns 200", async () => {
        const res = await guest.request("GET", "/api/health");
        assert.equal(res.status, 200);
        assert.equal(res.body.success, true);
        assert.ok(res.headers.get("content-security-policy"), "helmet headers are set");
    });
    test("missing route returns JSON 404", async () => {
        const res = await guest.request("GET", "/api/nothing");
        assert.equal(res.status, 404);
        assert.strictEqual(res.body.success, false);
    });
    test("broken JSON returns 400", async () => {
        const res = await guest.request("POST", "/api/listings", { body: "{bad" });
        assert.equal(res.status, 400);
    });
    test("CORS allows the client and origin check blocks other websites", async () => {
        const ok = await guest.request("GET", "/api/listings", { headers: { origin: "http://localhost:5173" } });
        assert.equal(ok.headers.get("access-control-allow-origin"), "http://localhost:5173");
        assert.equal(ok.headers.get("access-control-allow-credentials"), "true");
        const bad = await guest.request("POST", "/api/auth/login", { headers: { origin: "https://evil.example" } });
        assert.equal(bad.status, 403);
    });
});

describe("authentication", () => {
    test("register creates a user, hashes the password and ignores role/verified", async () => {
        const res = await owner.request("POST", "/api/auth/register", {
            body: { fullName: "Owner One", email: "  OWNER@Example.com ", password: "password123", role: "admin", verified: true },
        });
        assert.equal(res.status, 201);
        assert.equal(res.body.data.email, "owner@example.com");
        assert.equal(res.body.data.role, "user");
        assert.equal(res.body.data.verified, false);
        assert.equal(res.body.data.password, undefined);
        assert.ok(res.body.data.createdAt);
        assert.match(res.setCookie, /HttpOnly/);
        const saved = await User.findOne({ email: "owner@example.com" }).select("+password");
        assert.match(saved.password, /^\$2[aby]\$/);
    });
    test("duplicate email returns 409", async () => {
        const res = await guest.request("POST", "/api/auth/register", {
            body: { fullName: "Copy Cat", email: "owner@example.com", password: "password123" },
        });
        assert.equal(res.status, 409);
    });
    test("invalid registration returns 400 with field errors", async () => {
        const res = await guest.request("POST", "/api/auth/register", {
            body: { fullName: "Al", email: "not-an-email", password: "123" },
        });
        assert.equal(res.status, 400);
        assert.deepEqual(Object.keys(res.body.errors).sort(), ["email", "fullName", "password"]);
    });
    test("login works and a wrong password gives 401", async () => {
        const ok = await owner.request("POST", "/api/auth/login", { body: { email: "owner@example.com", password: "password123" } });
        assert.equal(ok.status, 200);
        const bad = await guest.request("POST", "/api/auth/login", { body: { email: "owner@example.com", password: "wrong-pass" } });
        assert.equal(bad.status, 401);
        const unknown = await guest.request("POST", "/api/auth/login", { body: { email: "no@example.com", password: "wrong-pass" } });
        assert.equal(unknown.body.message, bad.body.message);
    });
    test("query operators cannot be used to log in", async () => {
        const res = await guest.request("POST", "/api/auth/login", { body: { email: { $ne: null }, password: "x" } });
        assert.equal(res.status, 400);
    });
    test("current user needs a valid, unexpired token", async () => {
        assert.equal((await owner.request("GET", "/api/auth/me")).status, 200);
        assert.equal((await guest.request("GET", "/api/auth/me")).status, 401);

        const fake = createClient();
        fake.cookie = "rentspace_token=abc.def.ghi";
        assert.equal((await fake.request("GET", "/api/auth/me")).status, 401);
        fake.cookie = `rentspace_token=${jwt.sign({ id: "x", exp: 1 }, "test-only-secret")}`;
        const expired = await fake.request("GET", "/api/auth/me");
        assert.match(expired.body.message, /expired/);
    });
    test("profile update changes allowed fields only", async () => {
        const res = await owner.request("PATCH", "/api/auth/profile", {
            body: { fullName: "Owner Updated", phone: "01812345678", role: "admin", email: "x@y.com" },
        });
        assert.equal(res.status, 200);
        assert.equal(res.body.data.fullName, "Owner Updated");
        assert.equal(res.body.data.role, "user");
        assert.equal(res.body.data.email, "owner@example.com");
    });
    test("logout cancels the old token on the server", async () => {
        const temp = createClient();
        await temp.request("POST", "/api/auth/register", { body: { fullName: "Temp User", email: "temp@example.com", password: "password123" } });
        const oldCookie = temp.cookie;
        assert.equal((await temp.request("POST", "/api/auth/logout")).status, 200);
        temp.cookie = oldCookie;
        assert.equal((await temp.request("GET", "/api/auth/me")).status, 401);
    });
});

describe("upload", () => {
    test("needs login", async () => {
        assert.equal((await guest.request("POST", "/api/upload", { form: imageForm(PNG) })).status, 401);
    });
    test("uploads a valid image", async () => {
        const res = await owner.request("POST", "/api/upload", { form: imageForm(PNG) });
        assert.equal(res.status, 201);
        photo = res.body.data;
        assert.ok(photo.url && photo.publicId);
    });
    test("rejects wrong type, fake image and large file", async () => {
        const type = await owner.request("POST", "/api/upload", { form: imageForm("hello", "text/plain", "a.txt") });
        const fake = await owner.request("POST", "/api/upload", { form: imageForm("not really a png") });
        const big = await owner.request("POST", "/api/upload", { form: imageForm(Buffer.concat([PNG, Buffer.alloc(4 * 1024 * 1024)])) });
        assert.deepEqual([type.status, fake.status, big.status], [400, 400, 400]);
        assert.match(big.body.message, /4 MB/);
    });
    test("Cloudinary failure returns a clear 502", async () => {
        failUpload = true;
        const res = await owner.request("POST", "/api/upload", { form: imageForm(PNG) });
        failUpload = false;
        assert.equal(res.status, 502);
    });
});

describe("listing CRUD and authorization", () => {
    before(async () => {
        await other.request("POST", "/api/auth/register", { body: { fullName: "Other User", email: "other@example.com", password: "password123" } });
    });
    test("guest cannot create", async () => {
        assert.equal((await guest.request("POST", "/api/listings", { body: listingData() })).status, 401);
    });
    test("create returns 201 and ignores a client-provided owner", async () => {
        const res = await owner.request("POST", "/api/listings", { body: listingData({ owner: "64b000000000000000000000", views: 999 }) });
        assert.equal(res.status, 201);
        listingId = res.body.data._id;
        assert.equal(res.body.data.owner.fullName, "Owner Updated");
        assert.equal(res.body.data.views, 0);
        assert.equal(res.body.data.status, "available");
    });
    test("validation errors and missing photo are rejected", async () => {
        const res = await owner.request("POST", "/api/listings", { body: { title: "x", price: -1, photos: [] } });
        assert.equal(res.status, 400);
        assert.ok(res.body.errors.title && res.body.errors.price && res.body.errors.photos);
    });
    test("cannot use another user's image", async () => {
        const res = await other.request("POST", "/api/listings", { body: listingData() });
        assert.equal(res.status, 400);
    });
    test("populate returns public owner fields only", async () => {
        const res = await guest.request("GET", `/api/listings/${listingId}`);
        assert.equal(res.status, 200);
        assert.equal(res.body.data.owner.fullName, "Owner Updated");
        for (const field of ["email", "password", "role", "phone", "tokenVersion"]) {
            assert.equal(res.body.data.owner[field], undefined, field);
        }
    });
    test("invalid id is 400 and unknown id is 404", async () => {
        assert.equal((await guest.request("GET", "/api/listings/abc")).status, 400);
        assert.equal((await guest.request("GET", "/api/listings/64b000000000000000000000")).status, 404);
    });
    test("another user cannot update or delete", async () => {
        assert.equal((await other.request("PATCH", `/api/listings/${listingId}`, { body: { price: 1 } })).status, 403);
        assert.equal((await other.request("DELETE", `/api/listings/${listingId}`)).status, 403);
        assert.equal((await Listing.findById(listingId)).price, 6000);
    });
    test("owner can update, and partial location update keeps other values", async () => {
        const res = await owner.request("PATCH", `/api/listings/${listingId}`, { body: { price: 7000, location: { area: "Pallabi" } } });
        assert.equal(res.status, 200);
        assert.equal(res.body.data.price, 7000);
        assert.equal(res.body.data.location.district, "Dhaka");
        assert.equal(res.body.data.location.area, "Pallabi");
    });
    test("update is validated", async () => {
        const res = await owner.request("PATCH", `/api/listings/${listingId}`, { body: { status: "sold", price: -5 } });
        assert.equal(res.status, 400);
    });
    test("replaced photos are deleted from Cloudinary", async () => {
        const fresh = (await owner.request("POST", "/api/upload", { form: imageForm(PNG) })).body.data;
        const res = await owner.request("PATCH", `/api/listings/${listingId}`, { body: { photos: [fresh] } });
        assert.equal(res.status, 200);
        assert.ok(destroyed.includes(photo.publicId));
        photo = fresh;
    });
    test("users can only remove their own uploads, and used images are kept", async () => {
        assert.equal((await other.request("DELETE", "/api/upload", { body: { publicId: photo.publicId } })).status, 403);
        await owner.request("DELETE", "/api/upload", { body: { publicId: photo.publicId } });
        assert.ok(!destroyed.includes(photo.publicId));
    });
    test("drafts are private and need a photo before publishing", async () => {
        const draft = await owner.request("POST", "/api/listings", { body: listingData({ status: "draft", photos: [] }) });
        assert.equal(draft.status, 201);
        const id = draft.body.data._id;
        assert.equal((await guest.request("GET", `/api/listings/${id}`)).status, 404);
        assert.equal((await other.request("GET", `/api/listings/${id}`)).status, 404);
        assert.equal((await owner.request("GET", `/api/listings/${id}`)).status, 200);
        assert.equal((await owner.request("PATCH", `/api/listings/${id}`, { body: { status: "available" } })).status, 400);
        assert.equal((await guest.request("GET", "/api/listings?status=draft")).status, 400);
        await owner.request("DELETE", `/api/listings/${id}`);
    });
});

describe("search, filter, sort and pagination", () => {
    before(async () => {
        const make = (title, category, price, district, area, status = "available") =>
            owner.request("POST", "/api/listings", { body: listingData({ title, category, price, location: { district, area }, status }) });
        await make("Hostel seat near campus", "hostel", 3000, "Rajshahi", "Kazla");
        await make("Family flat with balcony", "family-apartment", 25000, "Chattogram", "Halishahar");
        await make("Office floor (corner)", "office-space", 40000, "Dhaka", "Banani", "rented");
    });
    const titles = async (query) => {
        const res = await guest.request("GET", `/api/listings?${query}`);
        assert.equal(res.status, 200, JSON.stringify(res.body));
        return res.body.data.map((item) => item.title).sort();
    };
    test("keyword search (and regex characters are safe)", async () => {
        assert.deepEqual(await titles("keyword=campus"), ["Hostel seat near campus"]);
        assert.deepEqual(await titles("keyword=(corner"), ["Office floor (corner)"]);
        assert.deepEqual(await titles("keyword=zzzz"), []);
    });
    test("category and status filters", async () => {
        assert.deepEqual(await titles("category=sublet&status=available"), ["Sunny room in Mirpur"]);
        assert.deepEqual(await titles("status=rented"), ["Office floor (corner)"]);
    });
    test("price range", async () => {
        assert.deepEqual(await titles("minPrice=3000&maxPrice=12000"), ["Hostel seat near campus", "Sunny room in Mirpur"]);
        assert.equal((await guest.request("GET", "/api/listings?minPrice=9&maxPrice=1")).status, 400);
        assert.equal((await guest.request("GET", "/api/listings?minPrice=abc")).status, 400);
    });
    test("district and area", async () => {
        assert.deepEqual(await titles("district=dhaka&area=pallabi"), ["Sunny room in Mirpur"]);
    });
    test("combined filters", async () => {
        assert.deepEqual(await titles("keyword=room&category=sublet&minPrice=4000&maxPrice=10000&page=1&limit=9"), ["Sunny room in Mirpur"]);
    });
    test("pagination and sorting", async () => {
        const res = await guest.request("GET", "/api/listings?sort=price_asc&limit=2&page=2");
        assert.deepEqual(res.body.meta, { page: 2, limit: 2, total: 4, totalPages: 2 });
        assert.deepEqual(res.body.data.map((item) => item.price), [25000, 40000]);
    });
    test("my listings returns real statistics", async () => {
        const res = await owner.request("GET", "/api/listings/my");
        assert.equal(res.status, 200);
        assert.equal(res.body.meta.stats.total, 4);
        assert.equal(res.body.meta.stats.rented, 1);
        assert.equal((await other.request("GET", "/api/listings/my")).body.meta.total, 0);
    });
    test("owner can delete and images are cleaned up", async () => {
        const res = await owner.request("DELETE", `/api/listings/${listingId}`);
        assert.equal(res.status, 200);
        assert.equal((await guest.request("GET", `/api/listings/${listingId}`)).status, 404);
        // The same test photo is still used by other listings, so it must be kept.
        assert.ok(!destroyed.includes(photo.publicId));
    });
});

describe("rate limiting", () => {
    test("too many failed logins give 429", async () => {
        let res;
        for (let i = 0; i < 10; i++) {
            res = await guest.request("POST", "/api/auth/login", { body: { email: "owner@example.com", password: "nope-nope" } });
        }
        assert.equal(res.status, 429);
        assert.strictEqual(res.body.success, false);
    });
});
