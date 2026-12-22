package com.invoicecombinationfinder.backend.service;

import com.invoicecombinationfinder.backend.dto.InvoiceInput;
import org.apache.poi.hssf.usermodel.HSSFWorkbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class ExcelInvoiceParserTest {

        private final ExcelInvoiceParser parser = new ExcelInvoiceParser();

        @Test
        void rejectsMalformedFieldsInsteadOfJoiningDigits() {
                for (String row : List.of("A,1 2", "A,\"12,34,56\"", "A,\"10\"5", "A,1$2", "A,1\"0", "A,12,30")) {
                        var file = createTextFile("a.csv", "text/csv", "ID,Amount\n" + row);
                        assertThrows(IllegalArgumentException.class, () -> parser.parse(file), row);
                }
        }

        @Test
        void handlesBomEscapedQuotesAndEuropeanAmounts() {
                var file = createTextFile("a.csv", "text/csv",
                        "\uFEFFID,Amount\n\"A\"\"1\",\"1.234,56\"\nB,\"2\u202f345,50 €\"");
                assertEquals(List.of(new InvoiceInput("A\"1", new BigDecimal("1234.56")),
                        new InvoiceInput("B", new BigDecimal("2345.50"))), parser.parse(file));
        }

        @Test
        void rejectsInvalidEncodingAndExcessColumns() {
                var invalid = new MockMultipartFile("file", "a.csv", "text/csv", new byte[]{(byte) 0xff});
                assertThrows(IllegalArgumentException.class, () -> parser.preview(invalid));
                var wide = createTextFile("a.csv", "text/csv", "a,".repeat(256) + "b");
                assertThrows(IllegalArgumentException.class, () -> parser.preview(wide));
        }

        @Test
        void parsesValidExcelFile() throws IOException {
                MockMultipartFile file = createWorkbookFile(new String[][]{
                        {"Invoice ID", "Amount"},
                        {"INV-1", "15.50"},
                        {"INV-2", "20"}
                });

                List<InvoiceInput> invoices = parser.parse(file);

                assertEquals(2, invoices.size());
                assertEquals("INV-1", invoices.get(0).id());
                assertEquals(new BigDecimal("15.50"), invoices.get(0).amount());
        }

        @Test
        void parsesLegacyExcelFile() throws IOException {
                MockMultipartFile file = createLegacyWorkbookFile(new String[][]{
                        {"Invoice ID", "Amount"},
                        {"INV-1", "15.50"},
                        {"INV-2", "20"}
                });

                List<InvoiceInput> invoices = parser.parse(file);

                assertEquals(2, invoices.size());
                assertEquals("INV-2", invoices.get(1).id());
                assertEquals(new BigDecimal("20"), invoices.get(1).amount());
        }

        @Test
        void parsesCsvFileWithQuotedThousandsSeparators() {
                MockMultipartFile file = createTextFile(
                        "invoices.csv",
                        "text/csv",
                        """
                        Invoice ID,Amount
                        N\u00B0127-25,"3,564.00"
                        N\u00B0126-25,"2,040.00"
                        """
                );

                List<InvoiceInput> invoices = parser.parse(file);

                assertEquals("N\u00B0127-25", invoices.get(0).id());
                assertEquals(new BigDecimal("3564.00"), invoices.get(0).amount());
                assertEquals(new BigDecimal("2040.00"), invoices.get(1).amount());
        }

        @Test
        void rejectsAmbiguousExtraColumns() {
                MockMultipartFile file = createTextFile(
                        "invoices.csv",
                        "text/csv",
                        """
                        Invoice ID,Amount
                        N\u00B0127-25,3,564.00
                        N\u00B0126-25,2,040.00
                        """
                );

                assertThrows(IllegalArgumentException.class, () -> parser.parse(file));
        }

        @Test
        void mapsColumnsWithoutCombiningNumericFields() {
                var file = createTextFile("a.csv", "text/csv", "Tax,Due,Ref\n10,25,A\n");
                assertEquals(3, parser.preview(file).columns());
                assertEquals(List.of(new InvoiceInput("A", new BigDecimal("25"))), parser.parse(file, 3, 2, true));
                var duplicate = createTextFile("a.csv", "text/csv", "A,50\n A ,60");
                assertThrows(IllegalArgumentException.class, () -> parser.parse(duplicate));
        }

        @Test
        void parsesTsvFile() {
                MockMultipartFile file = createTextFile(
                        "invoices.tsv",
                        "text/tab-separated-values",
                        """
                        Invoice ID\tAmount
                        INV-1\t15.50
                        INV-2\t20
                        """
                );

                List<InvoiceInput> invoices = parser.parse(file);

                assertEquals(2, invoices.size());
                assertEquals("INV-1", invoices.get(0).id());
                assertEquals(new BigDecimal("15.50"), invoices.get(0).amount());
        }

        @Test
        void parsesAmountsWithThousandsSeparators() throws IOException {
                MockMultipartFile file = createWorkbookFile(new String[][]{
                        {"Invoice ID", "Amount"},
                        {"N\u00B0127-25", "3,564.00"},
                        {"N\u00B0126-25", "2,040.00"}
                });

                List<InvoiceInput> invoices = parser.parse(file);

                assertEquals("N\u00B0127-25", invoices.get(0).id());
                assertEquals(new BigDecimal("3564.00"), invoices.get(0).amount());
                assertEquals(new BigDecimal("2040.00"), invoices.get(1).amount());
        }

        @Test
        void parsesFormattedNumericAmountsWithThousandsSeparators() throws IOException {
                MockMultipartFile file = createFormattedWorkbookFile();

                List<InvoiceInput> invoices = parser.parse(file);

                assertEquals("N\u00B0127-25", invoices.get(0).id());
                assertEquals(new BigDecimal("3564.00"), invoices.get(0).amount());
        }

        @Test
        void rejectsAppleNumbersFilesWithExportMessage() {
                MockMultipartFile file = new MockMultipartFile(
                        "file",
                        "23.numbers",
                        "application/vnd.apple.numbers",
                        "dummy".getBytes()
                );

                IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> parser.parse(file));

                assertEquals(
                        "Apple Numbers files are not supported directly. Export the spreadsheet as .xlsx, .xls, .csv, or .tsv and upload the exported file.",
                        exception.getMessage()
                );
        }

        @Test
        void rejectsUnsupportedFileTypes() {
                MockMultipartFile file = createTextFile(
                        "invoices.txt",
                        "text/plain",
                        "INV-1,15.50"
                );

                IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> parser.parse(file));

                assertEquals("Only .xlsx, .xls, .csv, and .tsv invoice files are supported.", exception.getMessage());
        }

        @Test
        void rejectsMissingData() throws IOException {
                MockMultipartFile file = createWorkbookFile(new String[][]{
                        {"Invoice ID", "Amount"},
                        {"INV-1", ""}
                });

                IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> parser.parse(file));

                assertEquals("Each data row must contain both an invoice id and amount.", exception.getMessage());
        }

        private MockMultipartFile createWorkbookFile(String[][] rows) throws IOException {
                try (var workbook = new XSSFWorkbook();
                     var outputStream = new ByteArrayOutputStream()) {
                        var sheet = workbook.createSheet("Invoices");
                        for (int i = 0; i < rows.length; i++) {
                                var row = sheet.createRow(i);
                                for (int j = 0; j < rows[i].length; j++) {
                                        row.createCell(j).setCellValue(rows[i][j]);
                                }
                        }
                        workbook.write(outputStream);
                        return new MockMultipartFile(
                                "file",
                                "invoices.xlsx",
                                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                                outputStream.toByteArray()
                        );
                }
        }

        private MockMultipartFile createLegacyWorkbookFile(String[][] rows) throws IOException {
                try (var workbook = new HSSFWorkbook();
                     var outputStream = new ByteArrayOutputStream()) {
                        var sheet = workbook.createSheet("Invoices");
                        for (int i = 0; i < rows.length; i++) {
                                var row = sheet.createRow(i);
                                for (int j = 0; j < rows[i].length; j++) {
                                        row.createCell(j).setCellValue(rows[i][j]);
                                }
                        }
                        workbook.write(outputStream);
                        return new MockMultipartFile(
                                "file",
                                "invoices.xls",
                                "application/vnd.ms-excel",
                                outputStream.toByteArray()
                        );
                }
        }

        private MockMultipartFile createFormattedWorkbookFile() throws IOException {
                try (var workbook = new XSSFWorkbook();
                     var outputStream = new ByteArrayOutputStream()) {
                        var sheet = workbook.createSheet("Invoices");
                        var header = sheet.createRow(0);
                        header.createCell(0).setCellValue("Invoice ID");
                        header.createCell(1).setCellValue("Amount");

                        var amountStyle = workbook.createCellStyle();
                        amountStyle.setDataFormat(workbook.createDataFormat().getFormat("#,##0.00"));

                        var row = sheet.createRow(1);
                        row.createCell(0).setCellValue("N\u00B0127-25");
                        var amountCell = row.createCell(1);
                        amountCell.setCellValue(3564);
                        amountCell.setCellStyle(amountStyle);

                        workbook.write(outputStream);
                        return new MockMultipartFile(
                                "file",
                                "invoices.xlsx",
                                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                                outputStream.toByteArray()
                        );
                }
        }

        private MockMultipartFile createTextFile(String filename, String contentType, String contents) {
                return new MockMultipartFile(
                        "file",
                        filename,
                        contentType,
                        contents.getBytes(StandardCharsets.UTF_8)
                );
        }
}
