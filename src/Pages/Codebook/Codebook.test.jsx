import { fireEvent, render, screen, within } from "@testing-library/react";
import Codebook from "./Codebook";

test("shows all codebook fields across design previews and filters them", () => {
  render(<Codebook />);

  const fieldIndex = screen.getByRole("complementary", { name: "Fields" });
  expect(within(fieldIndex).getAllByRole("button")).toHaveLength(70);

  fireEvent.click(screen.getByRole("tab", { name: /02 Research table/i }));
  expect(screen.getByRole("columnheader", { name: "Variable" })).toBeInTheDocument();
  expect(screen.getAllByRole("row")).toHaveLength(71);

  fireEvent.click(screen.getByRole("tab", { name: /03 Archive cards/i }));
  expect(
    screen.getAllByText("View values & research notes"),
  ).toHaveLength(70);
  expect(screen.getByText("70 FIELDS")).toBeInTheDocument();
  expect(screen.getByText("archival_sources_cited")).toBeInTheDocument();

  fireEvent.change(screen.getByRole("searchbox", { name: "Search fields" }), {
    target: { value: "state_territory" },
  });
  expect(screen.getByText("1 FIELD")).toBeInTheDocument();
  expect(screen.getByText("State/Territory Column")).toBeInTheDocument();
});
