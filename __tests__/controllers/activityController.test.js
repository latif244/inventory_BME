jest.mock("../../model/activityModel");

const Activity = require("../../model/activityModel");
const { getActivities } = require("../../controllers/activityController");

describe("activityController", () => {
  let req, res;

  beforeEach(() => {
    req = { user: { _id: "user1" } };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    jest.clearAllMocks();
  });

  describe("getActivities", () => {
    it("should return activities for the authenticated user", async () => {
      const mockActivities = [
        { _id: "a1", action: "CREATED", details: "Added item" },
        { _id: "a2", action: "DELETED", details: "Removed item" },
      ];
      Activity.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          limit: jest.fn().mockResolvedValue(mockActivities),
        }),
      });

      await getActivities(req, res);

      expect(Activity.find).toHaveBeenCalledWith({ user: "user1" });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockActivities);
    });

    it("should return 500 on database error", async () => {
      Activity.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          limit: jest.fn().mockRejectedValue(new Error("DB error")),
        }),
      });

      await expect(getActivities(req, res)).rejects.toThrow("DB error");
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});
