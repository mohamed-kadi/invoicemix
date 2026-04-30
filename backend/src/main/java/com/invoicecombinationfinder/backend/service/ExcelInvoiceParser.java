package com.invoicecombinationfinder.backend.service;

import com.invoicecombinationfinder.backend.dto.InvoiceInput;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Component
public class ExcelInvoiceParser {

        private static final String XLSX_EXTENSION = ".xlsx";
        private static final String NUMBERS_EXTENSION = ".numbers";
        private static final String NUMBERS_UNSUPPORTED_MESSAGE =
                "Apple Numbers files are not supported directly. Export the spreadsheet as .xlsx and upload the exported Excel file.";
        private static final String XLSX_ONLY_MESSAGE = "Only .xlsx Excel files are supported.";

        public List<InvoiceInput> parse(MultipartFile file) {
                if (file == null || file.isEmpty()) {
                        throw new IllegalArgumentException("Uploaded file is empty.");
                }
                String filename = file.getOriginalFilename();
                String lowerCaseFilename = filename == null ? "" : filename.toLowerCase(Locale.ROOT);
                if (lowerCaseFilename.endsWith(NUMBERS_EXTENSION)) {
                        throw new IllegalArgumentException(NUMBERS_UNSUPPORTED_MESSAGE);
                }
                if (!lowerCaseFilename.endsWith(XLSX_EXTENSION)) {
                        throw new IllegalArgumentException(XLSX_ONLY_MESSAGE);
                }

                try (InputStream inputStream = file.getInputStream();
                     var workbook = WorkbookFactory.create(inputStream)) {
                        Sheet sheet = workbook.getNumberOfSheets() > 0 ? workbook.getSheetAt(0) : null;
                        if (sheet == null) {
                                throw new IllegalArgumentException("The Excel file does not contain any sheets.");
                        }

                        DataFormatter formatter = new DataFormatter();
                        List<InvoiceInput> invoices = new ArrayList<>();
                        boolean headerSkipped = false;

                        for (Row row : sheet) {
                                if (isRowEmpty(row)) {
                                        continue;
                                }

                                String firstCellValue = formatter.formatCellValue(row.getCell(0)).trim();
                                String secondCellValue = formatter.formatCellValue(row.getCell(1)).trim();

                                if (!headerSkipped && looksLikeHeader(firstCellValue, secondCellValue)) {
                                        headerSkipped = true;
                                        continue;
                                }

                                if (firstCellValue.isEmpty() || secondCellValue.isEmpty()) {
                                        throw new IllegalArgumentException("Each data row must contain both an invoice id and amount.");
                                }

                                BigDecimal amount = parseAmount(secondCellValue, row.getRowNum() + 1);
                                invoices.add(new InvoiceInput(firstCellValue, amount));
                        }

                        if (invoices.isEmpty()) {
                                throw new IllegalArgumentException("No invoice rows were detected in the Excel sheet.");
                        }

                        return invoices;
                } catch (IllegalArgumentException exception) {
                        throw exception;
                } catch (IOException exception) {
                        throw new IllegalArgumentException("Unable to read the uploaded Excel file.", exception);
                }
        }

        private boolean looksLikeHeader(String firstCell, String secondCell) {
                String first = firstCell.toLowerCase();
                String second = secondCell.toLowerCase();
                return ("id".equals(first) || first.contains("invoice"))
                        && (second.contains("amount") || "amount".equals(second));
        }

        private boolean isRowEmpty(Row row) {
                if (row == null) {
                        return true;
                }
                return row.getFirstCellNum() == -1;
        }

        private BigDecimal parseAmount(String value, int rowNumber) {
                String normalizedValue = normalizeAmount(value);
                try {
                        return new BigDecimal(normalizedValue);
                } catch (NumberFormatException exception) {
                        throw new IllegalArgumentException("Invalid amount at row " + rowNumber + ": " + value);
                }
        }

        private String normalizeAmount(String value) {
                String normalizedValue = value.trim()
                        .replace("\u00A0", "")
                        .replace("\u202F", "")
                        .replace(" ", "")
                        .replace("'", "")
                        .replaceAll("\\p{Sc}", "");

                int lastCommaIndex = normalizedValue.lastIndexOf(',');
                int lastDotIndex = normalizedValue.lastIndexOf('.');

                if (lastCommaIndex >= 0 && lastDotIndex >= 0) {
                        if (lastCommaIndex > lastDotIndex) {
                                return normalizedValue.replace(".", "").replace(",", ".");
                        }
                        return normalizedValue.replace(",", "");
                }

                if (lastCommaIndex >= 0) {
                        return normalizeCommaSeparatedAmount(normalizedValue);
                }

                return normalizedValue;
        }

        private String normalizeCommaSeparatedAmount(String value) {
                if (value.indexOf(',') != value.lastIndexOf(',')) {
                        return value.replace(",", "");
                }

                int commaIndex = value.indexOf(',');
                int digitsAfterSeparator = value.length() - commaIndex - 1;
                int digitsBeforeSeparator = commaIndex;

                if (digitsBeforeSeparator > 0 && digitsAfterSeparator == 3) {
                        return value.replace(",", "");
                }

                return value.replace(",", ".");
        }
}
