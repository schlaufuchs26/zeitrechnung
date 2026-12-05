import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { act } from "react";
import { App } from "../frontend";
import { calendarById } from "../src/data/calendars";
import { ROUNDS } from "../src/data/rounds";

function labelOf(calendarId: string): string {
  const entry = calendarById(calendarId);
  if (!entry) throw new Error(`no calendar ${calendarId}`);
  return entry.label;
}

function start(): void {
  render(<App />);
  fireEvent.click(
    screen.getByRole("button", { name: /open the first document/i }),
  );
}

function type(value: string): void {
  fireEvent.change(screen.getByTestId("guess-input"), { target: { value } });
}

function guess(label: string): void {
  type(label);
  fireEvent.click(screen.getByText(label, { selector: ".suggestions button" }));
}

function next(): void {
  const button = screen.queryByRole("button", { name: /next document/i });
  if (button) {
    fireEvent.click(button);
    return;
  }
  fireEvent.click(screen.getByRole("button", { name: /see the result/i }));
}

describe("Zeitrechnung", () => {
  test("the intro explains the game and starts it", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: "Zeitrechnung" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/each dated in a calendar that is not the Gregorian/),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: /open the first document/i }),
    );
    expect(screen.getByText("Document 1 of 10")).toBeInTheDocument();
    expect(screen.getByTestId("doc-date")).toHaveTextContent(
      ROUNDS[0]?.display ?? "",
    );
    expect(screen.getByTestId("score")).toHaveTextContent("0");
  });

  test("a wrong guess costs an attempt and is named", () => {
    start();
    guess("Hebrew");
    expect(screen.getByTestId("wrong")).toHaveTextContent("not Hebrew");
    expect(screen.getByTestId("tries")).toHaveTextContent(
      "2 of 3 guesses left",
    );
  });

  test("a hint opens, costs points, and the answer still counts", () => {
    start();
    fireEvent.click(screen.getByRole("button", { name: /the digits/i }));
    expect(screen.getByTestId("hint-text")).toHaveTextContent(/Thai numerals/);
    guess(labelOf(ROUNDS[0]?.calendarId ?? ""));
    expect(screen.getByTestId("reveal")).toHaveTextContent("Right:");
    expect(screen.getByTestId("round-points")).toHaveTextContent("880 points");
    expect(screen.getByTestId("reveal")).toHaveTextContent("14 March 2026");
  });

  test("the guess button waits for an unambiguous name", () => {
    start();
    const button = screen.getByRole("button", { name: /^guess$/i });
    expect(button).toBeDisabled();
    type("a");
    expect(button).toBeDisabled();
    type("coptic");
    expect(button).not.toBeDisabled();
    fireEvent.click(button);
    expect(screen.getByTestId("wrong")).toHaveTextContent("not Coptic");
  });

  test("three wrong guesses reveal the answer with no points", () => {
    start();
    guess("Hebrew");
    guess("Coptic");
    guess("Julian");
    expect(screen.getByTestId("reveal")).toHaveTextContent("It was");
    expect(screen.getByTestId("round-points")).toHaveTextContent("0 points");
    expect(screen.getByTestId("reveal")).toHaveTextContent(
      /missed after 3 guesses/,
    );
    next();
    expect(screen.getByText("Document 2 of 10")).toBeInTheDocument();
  });

  test("two hints are named in the reveal", () => {
    start();
    fireEvent.click(screen.getByRole("button", { name: /the digits/i }));
    fireEvent.click(screen.getByRole("button", { name: /the year count/i }));
    guess(labelOf(ROUNDS[0]?.calendarId ?? ""));
    expect(screen.getByTestId("round-points")).toHaveTextContent("760 points");
    expect(screen.getByTestId("reveal")).toHaveTextContent(
      /first try, 2 hints/,
    );
  });

  test("a full run of ten right answers scores 10000 and can restart", () => {
    start();
    for (const round of ROUNDS) {
      guess(labelOf(round.calendarId));
      expect(screen.getByTestId("round-points")).toHaveTextContent(
        "1000 points",
      );
      next();
    }
    expect(screen.getByTestId("summary")).toBeInTheDocument();
    expect(screen.getByTestId("total")).toHaveTextContent("10000");
    expect(screen.getByText("Keeper of the eras")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /play again/i }));
    expect(screen.getByText("Document 1 of 10")).toBeInTheDocument();
    expect(screen.getByTestId("score")).toHaveTextContent("0");
  });
  test("mounts into a container and ignores a missing one", async () => {
    const { mount } = await import("../frontend");
    const div = document.createElement("div");
    document.body.appendChild(div);
    await act(async () => {
      mount(div);
    });
    expect(div.textContent).toContain("Zeitrechnung");
    div.remove();
    mount(null);
  });
});
