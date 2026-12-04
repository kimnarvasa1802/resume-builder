/**
 * Number of pages in a PDF made by React-pdf. Its page objects are plain, uncompressed
 * dictionaries ("/Type /Page"), so counting them is enough; "/Type /Pages" is the page tree.
 */
export const countPdfPagesInText = (pdfText: string) => (pdfText.match(/\/Type\s*\/Page(?![a-zA-Z])/g) ?? []).length;

export const countPdfPages = async (pdf: Blob) => countPdfPagesInText(await pdf.text());
