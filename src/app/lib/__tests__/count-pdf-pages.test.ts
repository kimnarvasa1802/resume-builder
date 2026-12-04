import { countPdfPagesInText } from "lib/count-pdf-pages";

test("counts page objects but not the page tree", () => {
  const pdf = "1 0 obj << /Type /Pages /Kids [3 0 R 4 0 R] >> 3 0 obj << /Type /Page /Parent 1 0 R >> 4 0 obj <</Type/Page/Parent 1 0 R>>";
  expect(countPdfPagesInText(pdf)).toBe(2);
  expect(countPdfPagesInText("")).toBe(0);
});
