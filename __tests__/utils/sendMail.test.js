jest.mock("nodemailer");

const nodemailer = require("nodemailer");
const sendMail = require("../../utils/sendMail");

describe("sendMail", () => {
  let mockSendMail;

  beforeEach(() => {
    process.env.EMAIL_HOST = "smtp.test.com";
    process.env.EMAIL_USER = "user@test.com";
    process.env.EMAIL_PASS = "pass123";

    mockSendMail = jest.fn();
    nodemailer.createTransport.mockReturnValue({
      sendMail: mockSendMail,
    });
    jest.clearAllMocks();
    nodemailer.createTransport.mockReturnValue({ sendMail: mockSendMail });
  });

  it("should create a transporter with correct config", async () => {
    mockSendMail.mockImplementation((opts, cb) => cb(null, { response: "OK" }));

    await sendMail(
      "Test Subject",
      "<p>Message</p>",
      "to@test.com",
      "from@test.com",
      "reply@test.com"
    );

    expect(nodemailer.createTransport).toHaveBeenCalledWith(
      expect.objectContaining({
        host: "smtp.test.com",
        port: 587,
      })
    );
  });

  it("should call sendMail with correct options", async () => {
    mockSendMail.mockImplementation((opts, cb) => cb(null, { response: "OK" }));

    await sendMail(
      "Subject",
      "<p>Body</p>",
      "recipient@test.com",
      "sender@test.com",
      "reply@test.com"
    );

    expect(mockSendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        from: "sender@test.com",
        to: "recipient@test.com",
        subject: "Subject",
        html: "<p>Body</p>",
      }),
      expect.any(Function)
    );
  });

  it("should handle sendMail error without throwing", async () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation();
    mockSendMail.mockImplementation((opts, cb) =>
      cb(new Error("SMTP failed"), null)
    );

    await sendMail("Subj", "Msg", "to@t.com", "from@t.com");

    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it("should log info on successful send", async () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation();
    const mockInfo = { response: "250 OK" };
    mockSendMail.mockImplementation((opts, cb) => cb(null, mockInfo));

    await sendMail("Subj", "Msg", "to@t.com", "from@t.com");

    expect(consoleSpy).toHaveBeenCalledWith(mockInfo);
    consoleSpy.mockRestore();
  });
});
