const jwt = require("jsonwebtoken");

jest.mock("../../model/userModel");
const User = require("../../model/userModel");

const protect = require("../../middleWare/authMiddleware");

describe("protect middleware", () => {
  let req, res, next;

  beforeEach(() => {
    process.env.JWT_SECRET = "testsecret";
    req = { cookies: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  it("should pass error to next when no token is provided", async () => {
    req.cookies.token = undefined;

    await protect(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ message: "Not authorzed, please login" })
    );
  });

  it("should pass error to next when token is invalid", async () => {
    req.cookies.token = "invalidtoken";

    await protect(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ message: "Not authorzed, please login" })
    );
  });

  it("should pass error to next when user is not found", async () => {
    const token = jwt.sign({ id: "abc123" }, "testsecret");
    req.cookies.token = token;

    User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue(null) });

    await protect(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ message: "Not authorzed, please login" })
    );
  });

  it("should call next without error and set req.user on valid token", async () => {
    const token = jwt.sign({ id: "abc123" }, "testsecret");
    req.cookies.token = token;

    const mockUser = { _id: "abc123", name: "Test", email: "test@test.com" };
    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue(mockUser),
    });

    await protect(req, res, next);

    expect(req.user).toEqual(mockUser);
    expect(next).toHaveBeenCalledWith();
  });
});
