package com.invoicecombinationfinder.backend.service;

import com.invoicecombinationfinder.backend.dto.InvoiceInput;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Component
public class ExcelInvoiceParser {

        private static final String XLSX_EXTENSION = ".xlsx";
        private static final String XLS_EXTENSION = ".xls";
        private static final String CSV_EXTENSION = ".csv";
        private static final String TSV_EXTENSION = ".tsv";
        private static final String NUMBERS_EXTENSION = ".numbers";
        private static final String NUMBERS_UNSUPPORTED_MESSAGE =
                "Apple Numbers files are not supported directly. Export the spreadsheet as .xlsx, .xls, .csv, or .tsv and upload the exported file.";
        private static final String SUPPORTED_FILE_MESSAGE =
                "Only .xlsx, .xls, .csv, and .tsv invoice files are supported.";

        public List<InvoiceInput> parse(MultipartFile file) {
                if (file == null || file.isEmpty()) {
                        throw new IllegalArgumentException("Uploaded file is empty.");
                }
                String filename = file.getOriginalFilename();
                String lowerCaseFilename = filename == null ? "" : filename.toLowerCase(Locale.ROOT);
                if (lowerCaseFilename.endsWith(NUMBERS_EXTENSION)) {
                        throw new IllegalArgumentException(NUMBERS_UNSUPPORTED_MESSAGE);
                }
                if (lowerCaseFilename.endsWith(CSV_EXTENSION)) {
                        return parseDelimitedFile(file, ',');
                }
                if (lowerCaseFilename.endsWith(TSV_EXTENSION)) {
                        return parseDelimitedFile(file, '\t');
                }
                if (lowerCaseFilename.endsWith(XLSX_EXTENSION) || lowerCaseFilename.endsWith(XLS_EXTENSION)) {
                        return parseWorkbook(file);
                }

                throw new IllegalArgumentException(SUPPORTED_FILE_MESSAGE);
        }

        private List<InvoiceInput> parseWorkbook(MultipartFile file) {
                try (InputStream inputStream = file.getInputStream();
                     var workbook = WorkbookFactory.create(inputStream)) {
                        Sheet sheet = workbook.getNumberOfSheets() > 0 ? workbook.getSheetAt(0) : null;
                        if (sheet == null) {
                                throw new IllegalArgumentException("The spreadsheet file does not contain any sheets.");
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
                        throw new IllegalArgumentException("Unable to read the uploaded spreadsheet file.", exception);
                }
        }

        private List<InvoiceInput> parseDelimitedFile(MultipartFile file, char delimiter) {
                try (BufferedReader reader = new BufferedReader(
                        new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8)
                )) {
                        List<InvoiceInput> invoices = new ArrayList<>();
                        boolean headerSkipped = false;
                        String line;
                        int rowNumber = 0;

                        while ((line = reader.readLine()) != null) {
                                rowNumber++;
                                if (line.isBlank()) {
                                        continue;
                                }

                                List<String> cells = parseDelimitedLine(line, delimiter, rowNumber);
                                if (cells.stream().allMatch(cell -> cell == null || cell.trim().isEmpty())) {
                                        continue;
                                }

                                String firstCellValue = getCell(cells, 0).trim();
                                if (rowNumber == 1) {
                                        firstCellValue = stripUtf8Bom(firstCellValue);
                                }
                                String secondCellValue = getDelimitedAmountValue(cells, delimiter);

                                if (!headerSkipped && looksLikeHeader(firstCellValue, getCell(cells, 1).trim())) {
                                        headerSkipped = true;
                                        continue;
                                }

                                if (firstCellValue.isEmpty() || secondCellValue.isEmpty()) {
                                        throw new IllegalArgumentException("Each data row must contain both an invoice id and amount.");
                                }

                                BigDecimal amount = parseAmount(secondCellValue, rowNumber);
                                invoices.add(new InvoiceInput(firstCellValue, amount));
                        }

                        if (invoices.isEmpty()) {
                                throw new IllegalArgumentException("No invoice rows were detected in the uploaded file.");
                        }

                        return invoices;
                } catch (IllegalArgumentException exception) {
                        throw exception;
                } catch (IOException exception) {
                        throw new IllegalArgumentException("Unable to read the uploaded invoice file.", exception);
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

        private List<String> parseDelimitedLine(String line, char delimiter, int rowNumber) {
                List<String> cells = new ArrayList<>();
                StringBuilder currentCell = new StringBuilder();
                boolean insideQuotedValue = false;

                for (int index = 0; index < line.length(); index++) {
                        char currentChar = line.charAt(index);

                        if (insideQuotedValue) {
                                if (currentChar == '"') {
                                        if (index + 1 < line.length() && line.charAt(index + 1) == '"') {
                                                currentCell.append('"');
                                                index++;
                                        } else {
                                                insideQuotedValue = false;
                                        }
                                } else {
                                        currentCell.append(currentChar);
                                }
                                continue;
                        }

                        if (currentChar == '"' && currentCell.length() == 0) {
                                insideQuotedValue = true;
                        } else if (currentChar == delimiter) {
                                cells.add(currentCell.toString());
                                currentCell.setLength(0);
                        } else {
                                currentCell.append(currentChar);
                        }
                }

                if (insideQuotedValue) {
                        throw new IllegalArgumentException("Invalid quoted field at row " + rowNumber + ".");
                }

                cells.add(currentCell.toString());
                return cells;
        }

        private String getCell(List<String> cells, int index) {
                if (index < 0 || index >= cells.size()) {
                        return "";
                }
                return cells.get(index);
        }

        private String getDelimitedAmountValue(List<String> cells, char delimiter) {
                if (cells.size() < 2) {
                        return "";
                }
                if (delimiter != ',') {
                        return cells.get(1).trim();
                }

                int lastNonEmptyIndex = cells.size() - 1;
                while (lastNonEmptyIndex > 1 && cells.get(lastNonEmptyIndex).trim().isEmpty()) {
                        lastNonEmptyIndex--;
                }

                for (int endIndex = lastNonEmptyIndex; endIndex >= 1; endIndex--) {
                        String amountCandidate = cells.subList(1, endIndex + 1).stream()
                                .map(String::trim)
                                .collect(Collectors.joining(","));
                        if (canParseAmount(amountCandidate)) {
                                return amountCandidate;
                        }
                }

                return cells.get(1).trim();
        }

        private String stripUtf8Bom(String value) {
                if (!value.isEmpty() && value.charAt(0) == '\uFEFF') {
                        return value.substring(1);
                }
                return value;
        }

        private BigDecimal parseAmount(String value, int rowNumber) {
                String normalizedValue = normalizeAmount(value);
                try {
                        return new BigDecimal(normalizedValue);
                } catch (NumberFormatException exception) {
                        throw new IllegalArgumentException("Invalid amount at row " + rowNumber + ": " + value);
                }
        }

        private boolean canParseAmount(String value) {
                try {
                        new BigDecimal(normalizeAmount(value));
                        return true;
                } catch (NumberFormatException exception) {
                        return false;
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
