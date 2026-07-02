jest.mock("node-cron");
jest.mock("../../model/productModel");
jest.mock("../../utils/sendEmail", () => jest.fn(), { virtual: true });

const cron = require("node-cron");
const Product = require("../../model/productModel");
const sendEmail = require("../../utils/sendEmail");

describe("cronJobs", () => {
  let scheduledCallback;

  beforeEach(() => {
    process.env.EMAIL_USER = "admin@test.com";
    process.env.EMAIL_PASS = "pass";

    cron.schedule.mockImplementation((pattern, callback) => {
      scheduledCallback = callback;
    });

    jest.clearAllMocks();
    cron.schedule.mockImplementation((pattern, callback) => {
      scheduledCallback = callback;
    });
  });

  it("should register a cron job with the correct schedule pattern", () => {
    require("../../utils/cronJobs")();
    expect(cron.schedule).toHaveBeenCalledWith("0 8 * * *", expect.any(Function));
  });

  it("should send email when low stock items exist", async () => {
    require("../../utils/cronJobs")();

    Product.find
      .mockResolvedValueOnce([{ name: "Pump", sku: "BME-001", quantity: 3 }])
      .mockResolvedValueOnce([]);

    sendEmail.mockResolvedValue(true);

    await scheduledCallback();

    expect(sendEmail).toHaveBeenCalledWith(
      expect.stringContaining("Critical Inventory"),
      expect.any(String),
      "admin@test.com",
      "admin@test.com",
      "pass"
    );
  });

  it("should send email when out-of-stock items exist", async () => {
    require("../../utils/cronJobs")();

    Product.find
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ name: "Ventilator", sku: "BME-002", quantity: 0 }]);

    sendEmail.mockResolvedValue(true);

    await scheduledCallback();

    expect(sendEmail).toHaveBeenCalled();
  });

  it("should not send email when stock is normal", async () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation();
    require("../../utils/cronJobs")();

    Product.find.mockResolvedValueOnce([]).mockResolvedValueOnce([]);

    await scheduledCallback();

    expect(sendEmail).not.toHaveBeenCalled();
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining("normalized")
    );
    consoleSpy.mockRestore();
  });

  it("should warn when EMAIL_USER is not set", async () => {
    const consoleSpy = jest.spyOn(console, "error").mockImplementation();
    delete process.env.EMAIL_USER;

    require("../../utils/cronJobs")();

    Product.find
      .mockResolvedValueOnce([{ name: "X", sku: "S", quantity: 1 }])
      .mockResolvedValueOnce([]);

    await scheduledCallback();

    expect(sendEmail).not.toHaveBeenCalled();
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining("EMAIL_USER")
    );
    consoleSpy.mockRestore();
  });

  it("should handle errors gracefully", async () => {
    const consoleSpy = jest.spyOn(console, "error").mockImplementation();
    require("../../utils/cronJobs")();

    Product.find.mockRejectedValue(new Error("DB connection failed"));

    await scheduledCallback();

    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining("CRON FAIL"),
      expect.any(Error)
    );
    consoleSpy.mockRestore();
  });
});
