const request = require("supertest");
const { app, transactions } = require("../app.cjs");

describe("transactions API", () => {
  beforeEach(() => {
    transactions.length = 0;
  });

  it("saves a transaction and returns it in GET list", async () => {
    const payload = { id: 123, amount: 10, description: "Lunch" };

    const postRes = await request(app)
      .post("/transactions")
      .send(payload)
      .set("Content-Type", "application/json");

    expect(postRes.status).toBe(201);
    expect(postRes.body).toMatchObject(payload);

    const getRes = await request(app).get("/transactions");
    expect(getRes.status).toBe(200);
    expect(getRes.body).toEqual([payload]);
  });
});
