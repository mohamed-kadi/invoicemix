package com.invoicecombinationfinder.backend.service;

import com.invoicecombinationfinder.backend.dto.InvoiceInput;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.Row;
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
import java.util.HashMap;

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

        public record Preview(List<List<String>> rows, int columns, boolean header) {}
        private record SourceRow(int number, List<String> cells) {}

        public Preview preview(MultipartFile file) {
                List<SourceRow> rows = read(file);
                return new Preview(rows.stream().limit(6).map(SourceRow::cells).toList(),
                        rows.stream().mapToInt(row -> row.cells().size()).max().orElse(0),
                        looksLikeHeader(getCell(rows.get(0).cells(), 0), getCell(rows.get(0).cells(), 1)));
        }

        public List<InvoiceInput> parse(MultipartFile file) {
                return parse(file, 1, 2, null);
        }

        public List<InvoiceInput> parse(MultipartFile file, int idColumn, int amountColumn, Boolean header) {
                if (idColumn < 1 || amountColumn < 1 || idColumn == amountColumn) {
                        throw new IllegalArgumentException("Select distinct ID and amount columns.");
                }
                List<InvoiceInput> invoices = new ArrayList<>();
                var seen = new HashMap<String, Integer>();
                List<SourceRow> rows = read(file);
                for (SourceRow row : rows) {
                        String id = getCell(row.cells(), idColumn - 1).trim();
                        String value = getCell(row.cells(), amountColumn - 1).trim();
                        if (row == rows.get(0) && (header != null ? header : looksLikeHeader(id, value))) continue;
                        if (id.isEmpty() || value.isEmpty()) {
                                throw new IllegalArgumentException("Each data row must contain both an invoice id and amount.");
                        }
                        Integer previous = seen.putIfAbsent(id, row.number());
                        if (previous != null) {
                                throw new IllegalArgumentException("Duplicate invoice ID " + id + " in rows " + previous + " and " + row.number() + ".");
                        }
                        invoices.add(new InvoiceInput(id, parseAmount(value, row.number())));
                }
                if (invoices.isEmpty()) throw new IllegalArgumentException("No invoice rows found.");
                return invoices;
        }

        private List<SourceRow> read(MultipartFile file) {
                if (file == null || file.isEmpty()) {
                        throw new IllegalArgumentException("Uploaded file is empty.");
                }
                String filename = file.getOriginalFilename();
                String lowerCaseFilename = filename == null ? "" : filename.toLowerCase(Locale.ROOT);
                if (lowerCaseFilename.endsWith(NUMBERS_EXTENSION)) {
                        throw new IllegalArgumentException(NUMBERS_UNSUPPORTED_MESSAGE);
                }
                List<SourceRow> rows = new ArrayList<>();
                try (InputStream stream = file.getInputStream()) {
                        if (lowerCaseFilename.endsWith(CSV_EXTENSION) || lowerCaseFilename.endsWith(TSV_EXTENSION)) {
                                char delimiter = lowerCaseFilename.endsWith(CSV_EXTENSION) ? ',' : '\t';
                                BufferedReader reader = new BufferedReader(new InputStreamReader(stream, StandardCharsets.UTF_8.newDecoder()));
                                int number = 0;
                                int width = 0;
                                String line;
                                while ((line = reader.readLine()) != null) {
                                        number++;
                                        if (number == 1) line = stripUtf8Bom(line);
                                        if (line.isBlank()) continue;
                                        List<String> cells = parseDelimitedLine(line, delimiter, number);
                                        if (cells.stream().allMatch(String::isBlank)) continue;
                                        if (width != 0 && cells.size() != width) {
                                                throw new IllegalArgumentException("Inconsistent column count at row " + number + ". Quote amounts containing commas.");
                                        }
                                        if (width == 0) width = cells.size();
                                        addRow(rows, cells, number);
                                }
                        } else if (lowerCaseFilename.endsWith(XLS_EXTENSION) || lowerCaseFilename.endsWith(XLSX_EXTENSION)) {
                                try (var workbook = WorkbookFactory.create(stream)) {
                                        if (workbook.getNumberOfSheets() == 0) throw new IllegalArgumentException("No worksheet found.");
                                        var formatter = new DataFormatter(Locale.ROOT);
                                        for (Row row : workbook.getSheetAt(0)) {
                                                if (row.getLastCellNum() < 1) continue;
                                                if (row.getLastCellNum() > 256) throw new IllegalArgumentException("Maximum 256 columns.");
                                                List<String> cells = new ArrayList<>();
                                                for (int i = 0; i < row.getLastCellNum(); i++) {
                                                        cells.add(formatter.formatCellValue(row.getCell(i)).trim());
                                                }
                                                if (!cells.stream().allMatch(String::isBlank)) addRow(rows, cells, row.getRowNum() + 1);
                                        }
                                }
                        } else {
                                throw new IllegalArgumentException(SUPPORTED_FILE_MESSAGE);
                        }
                } catch (java.nio.charset.CharacterCodingException e) {
                        throw new IllegalArgumentException("Save the file as UTF-8 before uploading.");
                } catch (org.apache.poi.EncryptedDocumentException e) {
                        throw new IllegalArgumentException("Upload an unprotected workbook.");
                } catch (org.apache.poi.UnsupportedFileFormatException | org.apache.poi.ooxml.POIXMLException | IOException e) {
                        throw new IllegalArgumentException("Unable to read the uploaded file.", e);
                }
                if (rows.isEmpty()) throw new IllegalArgumentException("No invoice rows found.");
                return rows;
        }

        private void addRow(List<SourceRow> rows, List<String> cells, int number) {
                if (rows.size() >= 1001 || cells.size() > 256) {
                        throw new IllegalArgumentException("Import supports up to 1001 rows including header and 256 columns.");
                }
                rows.add(new SourceRow(number, cells));
        }

        private boolean looksLikeHeader(String firstCell, String secondCell) {
                String first = firstCell.toLowerCase();
                String second = secondCell.toLowerCase();
                return ("id".equals(first) || first.contains("invoice"))
                        && (second.contains("amount") || "amount".equals(second));
        }

        private List<String> parseDelimitedLine(String line, char delimiter, int rowNumber) {
                List<String> cells = new ArrayList<>();
                StringBuilder currentCell = new StringBuilder();
                boolean insideQuotedValue = false;
                boolean closedQuote = false;

                for (int index = 0; index < line.length(); index++) {
                        char currentChar = line.charAt(index);

                        if (insideQuotedValue) {
                                if (currentChar == '"') {
                                        if (index + 1 < line.length() && line.charAt(index + 1) == '"') {
                                                currentCell.append('"');
                                                index++;
                                        } else {
                                                insideQuotedValue = false;
                                                closedQuote = true;
                                        }
                                } else {
                                        currentCell.append(currentChar);
                                }
                                continue;
                        }

                        if ((closedQuote && currentChar != delimiter) || (currentChar == '"' && currentCell.length() > 0)) {
                                throw new IllegalArgumentException("Invalid quoted field at row " + rowNumber + ".");
                        }
                        if (currentChar == '"' && currentCell.length() == 0) {
                                insideQuotedValue = true;
                        } else if (currentChar == delimiter) {
                                closedQuote = false;
                                if (cells.size() >= 255) throw new IllegalArgumentException("Maximum 256 columns.");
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

        private String stripUtf8Bom(String value) {
                if (!value.isEmpty() && value.charAt(0) == '\uFEFF') {
                        return value.substring(1);
                }
                return value;
        }

        private BigDecimal parseAmount(String value, int rowNumber) {
                try {
                        return new BigDecimal(normalizeAmount(value));
                } catch (NumberFormatException exception) {
                        throw new IllegalArgumentException("Invalid amount at row " + rowNumber + ": " + value);
                }
        }

        private String normalizeAmount(String value) {
                String number = value.strip().replaceAll("^\\p{Sc}|\\p{Sc}$", "").strip()
                        .replace('\u00A0', ' ').replace('\u202F', ' ');
                if (number.matches("[+-]?[0-9]{1,3}([ '])[0-9]{3}(?:\\1[0-9]{3})*(?:[.,][0-9]+)?")) {
                        return number.replace(" ", "").replace("'", "").replace(',', '.');
                }
                if (number.matches("[+-]?[0-9]{1,3}(?:,[0-9]{3})+(?:\\.[0-9]+)?")) {
                        return number.replace(",", "");
                }
                if (number.matches("[+-]?[0-9]{1,3}(?:\\.[0-9]{3})+,[0-9]+")) {
                        return number.replace(".", "").replace(',', '.');
                }
                if (number.matches("[+-]?(?:[0-9]+(?:[.,][0-9]+)?|[.,][0-9]+)")) {
                        return number.replace(',', '.');
                }
                throw new NumberFormatException();
        }
}
