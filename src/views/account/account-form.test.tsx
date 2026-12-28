import CreateAccountPage from "@/app/(account)/create-account/page";
import LoginPage from "@/app/(account)/login/page";
import { Toast } from "@/components/layout";
import { account, comeBackToShare, draft, saved, toast } from "@/store";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/login",
  useRouter: () => router,
}));

const EMAIL = "ben@example.com";
const PASSWORD = "correct horse";

const accountResponse = () =>
  Response.json({ email: EMAIL, handle: null, page: null });

const answerWith = (status: number) =>
  vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async () =>
      status === 200 ? accountResponse() : new Response(null, { status }),
    );

function holdAnswer() {
  const { promise, resolve } = Promise.withResolvers<Response>();
  const request = vi.spyOn(globalThis, "fetch").mockReturnValue(promise);
  const answer = () =>
    act(async () => {
      resolve(accountResponse());
      await promise;
    });
  return { request, answer };
}

beforeEach(() => {
  router.push.mockClear();
  toast.setState(null);
  localStorage.clear();
  account.setState(null);
  draft.setState(draft.getInitialState());
  saved.setState(saved.getInitialState());
});

function open(page: React.ReactNode) {
  render(
    <>
      {page}
      <Toast />
    </>,
  );
  return userEvent.setup();
}

const field = (name: string) => screen.getByLabelText(name);
const press = (name: string) => screen.getByRole("button", { name });

async function logIn(user: ReturnType<typeof userEvent.setup>) {
  await user.type(field("Email address"), EMAIL);
  await user.type(field("Password"), PASSWORD);
  await user.click(press("Login"));
}

async function signUp(user: ReturnType<typeof userEvent.setup>) {
  await user.type(field("Email address"), EMAIL);
  await user.type(field("Create password"), PASSWORD);
  await user.type(field("Confirm password"), PASSWORD);
  await user.click(press("Create new account"));
}

describe("what a password manager and a screen reader are told", () => {
  it("names every login field and marks it required", () => {
    open(<LoginPage />);

    expect(field("Email address")).toHaveAttribute("autocomplete", "username");
    expect(field("Email address")).toBeRequired();
    expect(field("Password")).toHaveAttribute(
      "autocomplete",
      "current-password",
    );
    expect(field("Password")).toHaveAttribute("type", "password");
    expect(field("Password")).toBeRequired();
  });

  it("asks for a new password twice, and explains the rule on the first", () => {
    open(<CreateAccountPage />);

    for (const name of ["Create password", "Confirm password"]) {
      expect(field(name)).toHaveAttribute("autocomplete", "new-password");
      expect(field(name)).toHaveAttribute("type", "password");
      expect(field(name)).toBeRequired();
    }
    expect(field("Create password")).toHaveAccessibleDescription(
      "Password must contain at least 8 characters",
    );
  });

  it("never lets a submit without scripts put a password in the address", () => {
    open(<LoginPage />);

    expect(press("Login").closest("form")).toHaveAttribute("method", "post");
  });
});

describe("moving between the two pages", () => {
  it("offers the other one", () => {
    const { unmount } = render(<LoginPage />);
    expect(
      screen.getByRole("link", { name: "Create account" }),
    ).toHaveAttribute("href", "/create-account");
    unmount();

    render(<CreateAccountPage />);
    expect(screen.getByRole("link", { name: "Login" })).toHaveAttribute(
      "href",
      "/login",
    );
  });
});

describe("a form with a mistake in it", () => {
  it("is not sent, and focus goes to the first mistake", async () => {
    const request = answerWith(200);
    const user = open(<LoginPage />);

    await user.click(press("Login"));

    expect(field("Email address")).toHaveFocus();
    expect(field("Email address")).toBeInvalid();
    expect(field("Email address")).toHaveAccessibleDescription(
      "Can’t be empty",
    );
    expect(field("Password")).toHaveAccessibleDescription("Can’t be empty");
    expect(request).not.toHaveBeenCalled();
  });

  it("keeps the password rule readable beside the error", async () => {
    const user = open(<CreateAccountPage />);
    await user.type(field("Email address"), EMAIL);
    await user.type(field("Create password"), "short");
    await user.type(field("Confirm password"), "short{Enter}");

    expect(field("Create password")).toHaveFocus();
    expect(field("Create password")).toHaveAccessibleDescription(
      "Password must contain at least 8 characters Please check again",
    );
    expect(field("Confirm password")).toBeValid();
  });

  it("drops an error as its field is edited, and leaves the others", async () => {
    const user = open(<LoginPage />);
    await user.click(press("Login"));

    await user.type(field("Email address"), "b");

    expect(field("Email address")).toBeValid();
    expect(field("Password")).toBeInvalid();
  });

  it("drops the mismatch when the first password is the one corrected", async () => {
    const user = open(<CreateAccountPage />);
    await user.type(field("Email address"), EMAIL);
    await user.type(field("Create password"), `${PASSWORD}!`);
    await user.type(field("Confirm password"), `${PASSWORD}{Enter}`);
    expect(field("Confirm password")).toHaveAccessibleDescription(
      "Passwords don’t match",
    );

    await user.type(field("Create password"), "{Backspace}");

    expect(field("Confirm password")).toBeValid();
  });

  it("raises no new errors while it is being filled in", async () => {
    const user = open(<CreateAccountPage />);

    await user.type(field("Email address"), "ben");
    await user.type(field("Create password"), "123");
    await user.tab();

    for (const name of [
      "Email address",
      "Create password",
      "Confirm password",
    ]) {
      expect(field(name)).toBeValid();
    }
  });
});

describe("logging in", () => {
  it("sends the email and the password, then opens the editor", async () => {
    const request = answerWith(200);
    const user = open(<LoginPage />);
    await logIn(user);

    expect(request).toHaveBeenCalledOnce();
    const [path, { method, body }] = request.mock.calls[0] as [
      string,
      { method: string; body: string },
    ];
    expect([path, method]).toEqual(["/api/session", "POST"]);
    expect(JSON.parse(body)).toEqual({
      email: EMAIL,
      password: PASSWORD,
      page: null,
    });
    expect(router.push).toHaveBeenCalledExactlyOnceWith("/");
  });

  it("puts wrong details on the password, and any edit clears it", async () => {
    answerWith(401);
    const user = open(<LoginPage />);
    await logIn(user);

    expect(field("Password")).toHaveFocus();
    expect(field("Password")).toHaveAccessibleDescription("Please check again");
    expect(router.push).not.toHaveBeenCalled();

    await user.type(field("Email address"), "m");
    expect(field("Password")).toBeValid();
  });
});

describe("creating an account", () => {
  it("sends the details once and opens the editor", async () => {
    const request = answerWith(200);
    const user = open(<CreateAccountPage />);
    await signUp(user);

    const [path, { body }] = request.mock.calls[0] as [
      string,
      { body: string },
    ];
    expect(path).toBe("/api/account");
    expect(JSON.parse(body)).toEqual({
      email: EMAIL,
      password: PASSWORD,
      page: null,
    });
    expect(router.push).toHaveBeenCalledExactlyOnceWith("/");
  });

  it("goes back to sharing, once, for whoever came from there", async () => {
    answerWith(200);
    comeBackToShare();
    const user = open(<CreateAccountPage />);

    await signUp(user);
    expect(router.push).toHaveBeenLastCalledWith("/preview");

    await user.click(press("Create new account"));
    expect(router.push).toHaveBeenLastCalledWith("/");
  });

  it("says when the email already has an account", async () => {
    answerWith(409);
    const user = open(<CreateAccountPage />);
    await signUp(user);

    expect(field("Email address")).toHaveFocus();
    expect(field("Email address")).toHaveAccessibleDescription(
      "Already in use",
    );
    expect(router.push).not.toHaveBeenCalled();
  });
});

describe("while the answer is on its way", () => {
  it("says so, keeps the button focusable and ignores a second press", async () => {
    const { request, answer } = holdAnswer();
    const user = open(<LoginPage />);
    await logIn(user);

    const pending = press("Logging in…");
    expect(pending).toHaveAttribute("aria-disabled", "true");
    expect(pending).toHaveFocus();
    await user.click(pending);
    await user.type(field("Password"), "{Enter}");
    expect(request).toHaveBeenCalledOnce();

    await answer();
    expect(router.push).toHaveBeenCalledOnce();
  });
});

describe("when there is no usable answer", () => {
  const LOGIN_FAILED = "Couldn’t log you in. Please try again in a moment.";

  it.each([204, 404, 405, 500, 503])(
    "treats a %i as a failure, never as a login",
    async (status) => {
      answerWith(status);
      const user = open(<LoginPage />);
      await logIn(user);

      expect(screen.getByRole("status")).toHaveTextContent(LOGIN_FAILED);
      expect(router.push).not.toHaveBeenCalled();
      expect(field("Password")).toBeValid();
    },
  );

  it.each(["<!doctype html>", "{}", "null"])(
    "isn’t fooled by a 200 that says %j",
    async (body) => {
      vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(body));
      const user = open(<LoginPage />);
      await logIn(user);

      expect(screen.getByRole("status")).toHaveTextContent(LOGIN_FAILED);
      expect(router.push).not.toHaveBeenCalled();
    },
  );

  it("asks for patience after too many tries", async () => {
    answerWith(429);
    const user = open(<LoginPage />);
    await logIn(user);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Too many tries. Wait a while, then try again.",
    );
  });

  it("keeps what was typed and lets it be sent again", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("offline"));
    const user = open(<LoginPage />);
    await logIn(user);

    expect(screen.getByRole("status")).toHaveTextContent(LOGIN_FAILED);
    expect(field("Password")).toHaveValue(PASSWORD);

    answerWith(200);
    await user.click(press("Login"));
    expect(router.push).toHaveBeenCalledOnce();
  });

  it("has its own words for a new account", async () => {
    answerWith(503);
    const user = open(<CreateAccountPage />);
    await signUp(user);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Couldn’t create your account. Please try again in a moment.",
    );
  });

  it("gives up on a server that never replies", async () => {
    const request = answerWith(200);
    const timeout = vi.spyOn(AbortSignal, "timeout");
    const user = open(<LoginPage />);
    await logIn(user);

    expect(timeout).toHaveBeenCalledWith(15_000);
    expect(request.mock.calls[0][1]?.signal).toBe(
      timeout.mock.results[0].value,
    );
  });
});
