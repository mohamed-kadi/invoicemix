package com.invoicecombinationfinder.backend.controller;

import com.invoicecombinationfinder.backend.dto.CombinationRequest;
import com.invoicecombinationfinder.backend.dto.CombinationResponse;
import com.invoicecombinationfinder.backend.dto.InvoiceInput;
import com.invoicecombinationfinder.backend.service.CombinationFilters;
import com.invoicecombinationfinder.backend.service.CombinationResult;
import com.invoicecombinationfinder.backend.service.CombinationService;
import com.invoicecombinationfinder.backend.service.ExcelInvoiceParser;
import jakarta.validation.Valid;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/combinations")
public class CombinationController {

    private static final MediaType TEXT_CSV = MediaType.parseMediaType("text/csv");
    private static final String CSV_HEADER = "Combination,Invoice IDs,Total Amount\n";
    private static final String CSV_FILENAME_HEADER =
            "attachment; filename=invoice-mix-combinations.csv";

    private final CombinationService combinationService;
    private final ExcelInvoiceParser excelInvoiceParser;

    public CombinationController(
            CombinationService combinationService,
            ExcelInvoiceParser excelInvoiceParser
    ) {
        this.combinationService = combinationService;
        this.excelInvoiceParser = excelInvoiceParser;
    }

    @PostMapping
    public CombinationResponse findInvoiceCombinations(
            @Valid @RequestBody CombinationRequest request
    ) {
        CombinationFilters filters = buildFilters(
                request.minInvoices(),
                request.maxInvoices(),
                request.requiredInvoiceIds(), request.tolerance()
        );
        CombinationResult result = combinationService.findCombinations(
                request.target(),
                request.invoices(),
                filters
        );
        return buildResponse(result);
    }

    @PostMapping(path = "/preview", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ExcelInvoiceParser.Preview preview(@RequestParam("file") MultipartFile file) {
        return excelInvoiceParser.preview(file);
    }

    @PostMapping(path = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public CombinationResponse findInvoiceCombinationsFromExcel(
            @RequestParam(value = "idColumn", defaultValue = "1") int idColumn,
            @RequestParam(value = "amountColumn", defaultValue = "2") int amountColumn,
            @RequestParam(value = "header", required = false) Boolean header,
            @RequestParam(value = "tolerance", required = false) BigDecimal tolerance,
            @RequestParam("target") BigDecimal target,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "minInvoices", required = false) Integer minInvoices,
            @RequestParam(value = "maxInvoices", required = false) Integer maxInvoices,
            @RequestParam(value = "requiredIds", required = false) List<String> requiredIds
    ) {
        List<InvoiceInput> invoices = idColumn == 1 && amountColumn == 2 && header == null
                ? excelInvoiceParser.parse(file) : excelInvoiceParser.parse(file, idColumn, amountColumn, header);
        CombinationFilters filters = buildFilters(minInvoices, maxInvoices, requiredIds, tolerance);
        CombinationResult result = combinationService.findCombinations(target, invoices, filters);
        return buildResponse(result);
    }

    @PostMapping(value = "/export", produces = "text/csv")
    public ResponseEntity<ByteArrayResource> exportInvoiceCombinations(
            @Valid @RequestBody CombinationRequest request
    ) {
        CombinationFilters filters = buildFilters(
                request.minInvoices(),
                request.maxInvoices(),
                request.requiredInvoiceIds(), request.tolerance()
        );
        CombinationResult result = combinationService.findCombinations(
                request.target(),
                request.invoices(),
                filters
        );

        byte[] csvBytes = buildCsv(result).getBytes(StandardCharsets.UTF_8);
        ByteArrayResource resource = new ByteArrayResource(csvBytes);

        return ResponseEntity.ok()
                .contentType(TEXT_CSV)
                .header(HttpHeaders.CONTENT_DISPOSITION, CSV_FILENAME_HEADER)
                .contentLength(csvBytes.length)
                .body(resource);
    }

    private String buildCsv(CombinationResult result) {
        StringBuilder builder = new StringBuilder(CSV_HEADER);
        Map<String, InvoiceInput> invoiceById = result.invoiceById();

        for (int index = 0; index < result.combinations().size(); index++) {
            List<String> combination = result.combinations().get(index);
            builder.append(buildCsvLine(index + 1, combination, invoiceById));
        }

        return builder.toString();
    }

    private String buildCsvLine(
            int combinationIndex,
            List<String> combination,
            Map<String, InvoiceInput> invoiceById
    ) {
        String invoiceDetails = combination.stream()
                .map(invoiceId -> formatInvoiceDetails(invoiceId, invoiceById))
                .collect(Collectors.joining("; "));

        BigDecimal total = combination.stream()
                .map(invoiceById::get)
                .filter(Objects::nonNull)
                .map(InvoiceInput::amount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return combinationIndex
                + ","
                + toCsvField(invoiceDetails)
                + ","
                + total.toPlainString()
                + "\n";
    }

    private String formatInvoiceDetails(String invoiceId, Map<String, InvoiceInput> invoiceById) {
        InvoiceInput invoice = invoiceById.get(invoiceId);
        String amount = invoice != null ? invoice.amount().toPlainString() : "";
        return sanitizeForSpreadsheet(invoiceId) + " (" + amount + ")";
    }

    private CombinationResponse buildResponse(CombinationResult result) {
        Map<String, BigDecimal> invoiceAmounts = result.invoiceById().entrySet().stream()
                .collect(Collectors.toMap(
                        Map.Entry::getKey,
                        entry -> entry.getValue().amount(),
                        (first, second) -> first,
                        LinkedHashMap::new
                ));

        return new CombinationResponse(result.combinations(), invoiceAmounts);
    }

    private CombinationFilters buildFilters(
            Integer minInvoices,
            Integer maxInvoices,
            List<String> requiredIds, BigDecimal tolerance
    ) {
        Set<String> sanitizedIds = requiredIds == null ? null : requiredIds.stream()
                .filter(value -> value != null && !value.trim().isEmpty())
                .map(String::trim)
                .collect(Collectors.toCollection(LinkedHashSet::new));

        return new CombinationFilters(minInvoices, maxInvoices, sanitizedIds, tolerance);
    }

    private String toCsvField(String value) {
        String safe = value == null ? "" : value;
        return "\"" + safe.replace("\"", "\"\"") + "\"";
    }

    private String sanitizeForSpreadsheet(String value) {
        if (value == null || value.isEmpty()) {
            return "";
        }

        int index = 0;
        while (index < value.length() && Character.isWhitespace(value.charAt(index))) {
            index++;
        }

        if (index >= value.length()) {
            return value;
        }

        char firstMeaningfulChar = value.charAt(index);
        if (firstMeaningfulChar == '='
                || firstMeaningfulChar == '+'
                || firstMeaningfulChar == '-'
                || firstMeaningfulChar == '@') {
            return "'" + value;
        }

        return value;
    }
}
