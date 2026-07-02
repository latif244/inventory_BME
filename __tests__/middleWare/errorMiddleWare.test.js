const errorHandler = require("../../middleWare/errorMiddleWare");

describe("errorHandler middleware", () => {
  let req, res, next;

  beforeEach(() => {
    req = {};
    next = jest.fn();
  });

  it("should return the error message with the existing status code", () => {
    res = {
      statusCode: 400,
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const err = new Error("Bad request");

    errorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: "Bad request" })
    );
  });

  it("should default to 500 when statusCode is not set", () => {
    res = {
      statusCode: undefined,
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const err = new Error("Internal error");

    errorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: "Internal error" })
    );
  });

  it("should include stack trace in development mode", () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "development";

    res = {
      statusCode: 404,
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const err = new Error("Not found");

    errorHandler(err, req, res, next);

    const jsonArg = res.json.mock.calls[0][0];
    expect(jsonArg.message).toBe("Not found");
    expect(jsonArg.stack).toBeTruthy();

    process.env.NODE_ENV = originalEnv;
  });

  it("should hide stack trace in production mode", () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";

    res = {
      statusCode: 500,
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const err = new Error("Server error");

    errorHandler(err, req, res, next);

    const jsonArg = res.json.mock.calls[0][0];
    expect(jsonArg.message).toBe("Server error");
    expect(jsonArg.stack).toBeNull();

    process.env.NODE_ENV = originalEnv;
  });
});
