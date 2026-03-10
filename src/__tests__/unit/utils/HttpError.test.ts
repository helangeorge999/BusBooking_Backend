import { HttpError } from "../../../utils/HttpError";

describe("HttpError", () => {
  it("should set statusCode and message", () => {
    const error = new HttpError(404, "Not found");
    expect(error.statusCode).toBe(404);
    expect(error.message).toBe("Not found");
    expect(error.name).toBe("HttpError");
  });

  it("should be an instance of Error", () => {
    const error = new HttpError(500, "Server error");
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(HttpError);
  });
});
