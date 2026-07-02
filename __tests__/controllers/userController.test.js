const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

jest.mock("../../model/userModel");
jest.mock("../../model/tokenModel");
jest.mock("../../utils/sendMail");

const User = require("../../model/userModel");
const Token = require("../../model/tokenModel");
const sendMail = require("../../utils/sendMail");

const {
  registerUser,
  loginUser,
  logout,
  getUser,
  loginStatus,
  updateUser,
  changePassword,
  forgotPassword,
  resetPassword,
} = require("../../controllers/userController");

describe("userController", () => {
  let req, res;

  beforeEach(() => {
    process.env.JWT_SECRET = "testsecret";
    process.env.FRONTEND_URL = "http://localhost:5173";
    req = { body: {}, cookies: {}, params: {}, user: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      send: jest.fn(),
      cookie: jest.fn(),
    };
    jest.clearAllMocks();
  });

  // --- registerUser ---
  describe("registerUser", () => {
    it("should throw 400 if required fields are missing", async () => {
      req.body = { name: "", email: "", password: "" };
      await expect(registerUser(req, res)).rejects.toThrow(
        "Please fill in all required fields"
      );
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it("should throw 400 if password is too short", async () => {
      req.body = { name: "Test", email: "t@t.com", password: "12345" };
      await expect(registerUser(req, res)).rejects.toThrow(
        "Password must be up to 6 characters"
      );
    });

    it("should throw 400 if email already exists", async () => {
      req.body = {
        name: "Test",
        email: "existing@test.com",
        password: "123456",
      };
      User.findOne.mockResolvedValue({ email: "existing@test.com" });

      await expect(registerUser(req, res)).rejects.toThrow(
        "Email has already been registered"
      );
    });

    it("should create user and return 201 on success", async () => {
      req.body = { name: "Test", email: "new@test.com", password: "123456" };
      User.findOne.mockResolvedValue(null);

      const mockUser = {
        _id: "user123",
        name: "Test",
        email: "new@test.com",
        photo: "photo.jpg",
        phone: "123",
        bio: "bio",
      };
      User.create.mockResolvedValue(mockUser);

      await registerUser(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          _id: "user123",
          name: "Test",
          email: "new@test.com",
        })
      );
      expect(res.cookie).toHaveBeenCalledWith(
        "token",
        expect.any(String),
        expect.objectContaining({ httpOnly: true })
      );
    });

    it("should include token in the response body", async () => {
      req.body = { name: "Test", email: "new2@test.com", password: "123456" };
      User.findOne.mockResolvedValue(null);

      const mockUser = {
        _id: "user456",
        name: "Test",
        email: "new2@test.com",
        photo: "",
        phone: "",
        bio: "",
      };
      User.create.mockResolvedValue(mockUser);

      await registerUser(req, res);

      const jsonArg = res.json.mock.calls[0][0];
      expect(jsonArg.token).toBeDefined();
      expect(typeof jsonArg.token).toBe("string");
    });
  });

  // --- loginUser ---
  describe("loginUser", () => {
    it("should throw 400 if email or password is missing", async () => {
      req.body = { email: "", password: "" };
      await expect(loginUser(req, res)).rejects.toThrow(
        "Please add email and password"
      );
    });

    it("should throw 400 if user not found", async () => {
      req.body = { email: "no@user.com", password: "123456" };
      User.findOne.mockResolvedValue(null);

      await expect(loginUser(req, res)).rejects.toThrow(
        "User not found, please signup"
      );
    });

    it("should throw 400 if password is incorrect", async () => {
      req.body = { email: "user@test.com", password: "wrong" };
      const mockUser = {
        _id: "u1",
        name: "T",
        email: "user@test.com",
        password: await bcrypt.hash("correct", 10),
        photo: "",
        phone: "",
        bio: "",
      };
      User.findOne.mockResolvedValue(mockUser);

      await expect(loginUser(req, res)).rejects.toThrow(
        "Invalid email or password"
      );
    });

    it("should return 200 and user data on correct login", async () => {
      const hashedPw = await bcrypt.hash("123456", 10);
      req.body = { email: "user@test.com", password: "123456" };
      const mockUser = {
        _id: "u1",
        name: "Test",
        email: "user@test.com",
        password: hashedPw,
        photo: "pic.jpg",
        phone: "555",
        bio: "hi",
      };
      User.findOne.mockResolvedValue(mockUser);

      await loginUser(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ _id: "u1", name: "Test" })
      );
      expect(res.cookie).toHaveBeenCalled();
    });
  });

  // --- logout ---
  describe("logout", () => {
    it("should clear cookie and return 200", async () => {
      await logout(req, res);

      expect(res.cookie).toHaveBeenCalledWith(
        "token",
        "",
        expect.objectContaining({ httpOnly: true })
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Successfully Logged Out",
      });
    });
  });

  // --- getUser ---
  describe("getUser", () => {
    it("should return user data when found", async () => {
      req.user = { _id: "u1" };
      const mockUser = {
        _id: "u1",
        name: "Test",
        email: "t@t.com",
        photo: "",
        phone: "",
        bio: "",
      };
      User.findById.mockResolvedValue(mockUser);

      await getUser(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ _id: "u1" })
      );
    });

    it("should throw 400 when user not found", async () => {
      req.user = { _id: "notexist" };
      User.findById.mockResolvedValue(null);

      await expect(getUser(req, res)).rejects.toThrow("User Not Found");
      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  // --- loginStatus ---
  describe("loginStatus", () => {
    it("should return false when no token", async () => {
      req.cookies = {};
      await loginStatus(req, res);
      expect(res.json).toHaveBeenCalledWith(false);
    });

    it("should return true when token is valid", async () => {
      const token = jwt.sign({ id: "u1" }, "testsecret");
      req.cookies = { token };

      await loginStatus(req, res);
      expect(res.json).toHaveBeenCalledWith(true);
    });

    it("should throw when token is invalid", async () => {
      req.cookies = { token: "badtoken" };
      // jwt.verify throws synchronously; asyncHandler wraps it
      await expect(loginStatus(req, res)).rejects.toThrow("jwt malformed");
    });
  });

  // --- updateUser ---
  describe("updateUser", () => {
    it("should update and return user data", async () => {
      req.user = { _id: "u1" };
      req.body = { name: "Updated" };
      const mockUser = {
        _id: "u1",
        name: "Old",
        email: "t@t.com",
        photo: "",
        phone: "",
        bio: "",
        save: jest.fn().mockResolvedValue({
          _id: "u1",
          name: "Updated",
          email: "t@t.com",
          photo: "",
          phone: "",
          bio: "",
        }),
      };
      User.findById.mockResolvedValue(mockUser);

      await updateUser(req, res);

      expect(mockUser.save).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Updated" })
      );
    });

    it("should throw 404 when user not found", async () => {
      req.user = { _id: "none" };
      User.findById.mockResolvedValue(null);

      await expect(updateUser(req, res)).rejects.toThrow("User not found");
      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  // --- changePassword ---
  describe("changePassword", () => {
    it("should throw if user not found", async () => {
      req.user = { _id: "none" };
      req.body = { oldPassword: "old", password: "new123" };
      User.findById.mockResolvedValue(null);

      await expect(changePassword(req, res)).rejects.toThrow(
        "User not found, please signup"
      );
    });

    it("should throw if old/new password missing", async () => {
      req.user = { _id: "u1" };
      req.body = { oldPassword: "", password: "" };
      const mockUser = { _id: "u1", password: "hashed" };
      User.findById.mockResolvedValue(mockUser);

      await expect(changePassword(req, res)).rejects.toThrow(
        "Please add old and new password"
      );
    });

    it("should throw if old password is incorrect", async () => {
      const hashedPw = await bcrypt.hash("correct", 10);
      req.user = { _id: "u1" };
      req.body = { oldPassword: "wrong", password: "newpass" };
      User.findById.mockResolvedValue({ _id: "u1", password: hashedPw });

      await expect(changePassword(req, res)).rejects.toThrow(
        "Old password is incorrect"
      );
    });

    it("should change password successfully", async () => {
      const hashedPw = await bcrypt.hash("oldpass", 10);
      req.user = { _id: "u1" };
      req.body = { oldPassword: "oldpass", password: "newpass" };
      const mockUser = {
        _id: "u1",
        password: hashedPw,
        save: jest.fn().mockResolvedValue(true),
      };
      User.findById.mockResolvedValue(mockUser);

      await changePassword(req, res);

      expect(mockUser.save).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.send).toHaveBeenCalledWith("Password change successful");
    });
  });

  // --- forgotPassword ---
  describe("forgotPassword", () => {
    it("should throw 404 if user not found", async () => {
      req.body = { email: "no@user.com" };
      User.findOne.mockResolvedValue(null);

      await expect(forgotPassword(req, res)).rejects.toThrow(
        "User does not exist"
      );
    });

    it("should send reset email on success", async () => {
      req.body = { email: "user@test.com" };
      const mockUser = { _id: "u1", name: "Test", email: "user@test.com" };
      User.findOne.mockResolvedValue(mockUser);
      Token.findOne.mockResolvedValue(null);

      const mockTokenSave = jest.fn().mockResolvedValue(true);
      Token.mockImplementation(() => ({ save: mockTokenSave }));

      sendMail.mockResolvedValue(true);

      await forgotPassword(req, res);

      expect(sendMail).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: true })
      );
    });

    it("should delete existing token before creating new one", async () => {
      req.body = { email: "user@test.com" };
      const mockUser = { _id: "u1", name: "Test", email: "user@test.com" };
      User.findOne.mockResolvedValue(mockUser);

      const existingToken = { deleteOne: jest.fn().mockResolvedValue(true) };
      Token.findOne.mockResolvedValue(existingToken);

      const mockTokenSave = jest.fn().mockResolvedValue(true);
      Token.mockImplementation(() => ({ save: mockTokenSave }));

      sendMail.mockResolvedValue(true);

      await forgotPassword(req, res);

      expect(existingToken.deleteOne).toHaveBeenCalled();
    });

    it("should throw 500 if email sending fails", async () => {
      req.body = { email: "user@test.com" };
      const mockUser = { _id: "u1", name: "Test", email: "user@test.com" };
      User.findOne.mockResolvedValue(mockUser);
      Token.findOne.mockResolvedValue(null);

      const mockTokenSave = jest.fn().mockResolvedValue(true);
      Token.mockImplementation(() => ({ save: mockTokenSave }));

      sendMail.mockRejectedValue(new Error("SMTP error"));

      await expect(forgotPassword(req, res)).rejects.toThrow(
        "Email not sent, please try again"
      );
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  // --- resetPassword ---
  describe("resetPassword", () => {
    it("should throw 404 if token is invalid or expired", async () => {
      req.params = { resetToken: "badtoken" };
      req.body = { password: "newpass" };
      Token.findOne.mockResolvedValue(null);

      await expect(resetPassword(req, res)).rejects.toThrow(
        "Invalid or Expired Token"
      );
    });

    it("should reset password on valid token", async () => {
      const resetToken = crypto.randomBytes(32).toString("hex") + "u1";
      const hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

      req.params = { resetToken };
      req.body = { password: "newpass123" };

      Token.findOne.mockResolvedValue({ token: hashedToken, userId: "u1" });

      const mockUser = { password: "", save: jest.fn().mockResolvedValue(true) };
      User.findOne.mockResolvedValue(mockUser);

      await resetPassword(req, res);

      expect(mockUser.password).toBe("newpass123");
      expect(mockUser.save).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Password Reset Successful, Please Login",
        })
      );
    });
  });
});
