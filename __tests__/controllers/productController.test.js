jest.mock("../../model/productModel");
jest.mock("../../model/activityModel");

const Product = require("../../model/productModel");
const Activity = require("../../model/activityModel");

const {
  createProduct,
  getProducts,
  getProduct,
  deleteProduct,
} = require("../../controllers/productController");

describe("productController", () => {
  let req, res;

  beforeEach(() => {
    req = {
      body: {},
      user: { id: "user1" },
      params: {},
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    jest.clearAllMocks();
  });

  // --- createProduct ---
  describe("createProduct", () => {
    it("should throw 400 if required fields are missing", async () => {
      req.body = { name: "", category: "", quantity: "", price: "", description: "" };

      await expect(createProduct(req, res)).rejects.toThrow(
        "Please fill in all fields"
      );
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it("should create product and log activity on success", async () => {
      req.body = {
        name: "Defibrillator",
        category: "Emergency",
        quantity: "10",
        price: "5000",
        description: "AED device",
      };

      const mockProduct = {
        _id: "p1",
        name: "Defibrillator",
        sku: "BME-123",
        quantity: "10",
        ...req.body,
      };
      Product.create.mockResolvedValue(mockProduct);
      Activity.create.mockResolvedValue({});

      await createProduct(req, res);

      expect(Product.create).toHaveBeenCalledWith(
        expect.objectContaining({
          user: "user1",
          name: "Defibrillator",
        })
      );
      expect(Activity.create).toHaveBeenCalledWith(
        expect.objectContaining({ action: "CREATED", user: "user1" })
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(mockProduct);
    });

    it("should generate default SKU when not provided", async () => {
      req.body = {
        name: "Monitor",
        category: "Diagnostic",
        quantity: "5",
        price: "2000",
        description: "Vital signs monitor",
      };

      Product.create.mockImplementation((data) =>
        Promise.resolve({ ...data, _id: "p2" })
      );
      Activity.create.mockResolvedValue({});

      await createProduct(req, res);

      const createCall = Product.create.mock.calls[0][0];
      expect(createCall.sku).toMatch(/^BME-/);
    });
  });

  // --- getProducts ---
  describe("getProducts", () => {
    it("should return all products for the user", async () => {
      const mockProducts = [
        { _id: "p1", name: "Item1" },
        { _id: "p2", name: "Item2" },
      ];
      Product.find.mockReturnValue({
        sort: jest.fn().mockResolvedValue(mockProducts),
      });

      await getProducts(req, res);

      expect(Product.find).toHaveBeenCalledWith({ user: "user1" });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockProducts);
    });
  });

  // --- getProduct ---
  describe("getProduct", () => {
    it("should throw 404 if product not found", async () => {
      req.params = { id: "nonexistent" };
      Product.findById.mockResolvedValue(null);

      await expect(getProduct(req, res)).rejects.toThrow("Product not found");
      expect(res.status).toHaveBeenCalledWith(404);
    });

    it("should throw 401 if user does not own the product", async () => {
      req.params = { id: "p1" };
      Product.findById.mockResolvedValue({
        _id: "p1",
        user: { toString: () => "otheruser" },
      });

      await expect(getProduct(req, res)).rejects.toThrow(
        "User not authorized"
      );
      expect(res.status).toHaveBeenCalledWith(401);
    });

    it("should return product when found and authorized", async () => {
      req.params = { id: "p1" };
      const mockProduct = {
        _id: "p1",
        name: "Item",
        user: { toString: () => "user1" },
      };
      Product.findById.mockResolvedValue(mockProduct);

      await getProduct(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockProduct);
    });
  });

  // --- deleteProduct ---
  describe("deleteProduct", () => {
    it("should throw 404 if product not found", async () => {
      req.params = { id: "nonexistent" };
      Product.findById.mockResolvedValue(null);

      await expect(deleteProduct(req, res)).rejects.toThrow(
        "Product not found"
      );
    });

    it("should throw 401 if user does not own the product", async () => {
      req.params = { id: "p1" };
      Product.findById.mockResolvedValue({
        _id: "p1",
        user: { toString: () => "otheruser" },
        deleteOne: jest.fn(),
      });

      await expect(deleteProduct(req, res)).rejects.toThrow(
        "User not authorized"
      );
    });

    it("should delete product and log activity", async () => {
      req.params = { id: "p1" };
      const mockProduct = {
        _id: "p1",
        name: "OldItem",
        sku: "BME-001",
        user: { toString: () => "user1" },
        deleteOne: jest.fn().mockResolvedValue(true),
      };
      Product.findById.mockResolvedValue(mockProduct);
      Activity.create.mockResolvedValue({});

      await deleteProduct(req, res);

      expect(mockProduct.deleteOne).toHaveBeenCalled();
      expect(Activity.create).toHaveBeenCalledWith(
        expect.objectContaining({ action: "DELETED", user: "user1" })
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ message: "Product deleted." });
    });
  });
});
