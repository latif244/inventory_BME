const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

jest.mock("mongoose", () => {
  const mSchema = jest.fn().mockImplementation(function (definition, options) {
    this.definition = definition;
    this.options = options;
    this.preHooks = {};
    this.pre = jest.fn().mockImplementation((event, fn) => {
      this.preHooks[event] = fn;
    });
  });
  mSchema.Types = { ObjectId: "ObjectId" };

  return {
    Schema: mSchema,
    model: jest.fn().mockImplementation((name, schema) => {
      return { modelName: name, schema };
    }),
  };
});

describe("userModel", () => {
  let UserModel;
  let schema;

  beforeEach(() => {
    jest.isolateModules(() => {
      UserModel = require("../../model/userModel");
    });
    // Retrieve the schema instance created during module load
    schema = mongoose.Schema.mock.instances[mongoose.Schema.mock.instances.length - 1];
  });

  it("should register a pre-save hook", () => {
    expect(schema.pre).toHaveBeenCalledWith("save", expect.any(Function));
  });

  it("should hash password when password is modified", async () => {
    const preSaveFn = schema.preHooks["save"];
    const context = {
      isModified: jest.fn().mockReturnValue(true),
      password: "plaintext123",
    };
    const next = jest.fn();

    await preSaveFn.call(context, next);

    expect(context.password).not.toBe("plaintext123");
    const isMatch = await bcrypt.compare("plaintext123", context.password);
    expect(isMatch).toBe(true);
    expect(next).toHaveBeenCalled();
  });

  it("should skip hashing when password is not modified", async () => {
    const preSaveFn = schema.preHooks["save"];
    const context = {
      isModified: jest.fn().mockReturnValue(false),
      password: "alreadyhashed",
    };
    const next = jest.fn();

    await preSaveFn.call(context, next);

    expect(context.password).toBe("alreadyhashed");
    expect(next).toHaveBeenCalled();
  });

  it("should define required schema fields", () => {
    const definition = schema.definition;
    expect(definition.name.required[0]).toBe(true);
    expect(definition.email.required[0]).toBe(true);
    expect(definition.password.required[0]).toBe(true);
    expect(definition.email.unique).toBe(true);
  });
});
