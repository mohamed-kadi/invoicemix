package com.invoicecombinationfinder.backend.service;

import com.invoicecombinationfinder.backend.dto.InvoiceInput;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class CombinationService {

        private final int maxInvoicesPerRequest;
        private final int maxCombinationResults;

        private final int maxNodes;

        CombinationService(int maxInvoices, int maxResults) {
                this(maxInvoices, maxResults, 1_000_000);
        }

        @org.springframework.beans.factory.annotation.Autowired
        public CombinationService(
                @Value("${app.search.max-invoices-per-request:80}") int maxInvoicesPerRequest,
                @Value("${app.search.max-combination-results:10000}") int maxCombinationResults,
                @Value("${app.search.max-nodes:1000000}") int maxNodes
        ) {
                if (maxInvoicesPerRequest <= 0) {
                        throw new IllegalArgumentException("Maximum invoices per request must be greater than zero.");
                }
                if (maxCombinationResults <= 0) {
                        throw new IllegalArgumentException("Maximum combination results must be greater than zero.");
                }
                if (maxNodes <= 0) {
                        throw new IllegalArgumentException("Search budget must be positive.");
                }
                this.maxNodes = maxNodes;
                this.maxInvoicesPerRequest = maxInvoicesPerRequest;
                this.maxCombinationResults = maxCombinationResults;
        }

        public CombinationResult findCombinations(BigDecimal target,
                                                  List<InvoiceInput> invoices,
                                                  CombinationFilters filters) {
                if (target == null) {
                        throw new IllegalArgumentException("Target amount is required.");
                }
                if (invoices == null) {
                        throw new IllegalArgumentException("Invoice list cannot be null.");
                }
                if (target.compareTo(BigDecimal.ZERO) <= 0) {
                        throw new IllegalArgumentException("Target amount must be greater than zero.");
                }

                CombinationFilters effectiveFilters = filters == null ? CombinationFilters.empty() : filters;
                validatePrecision(target);
                validatePrecision(effectiveFilters.tolerance());
                Integer minInvoices = effectiveFilters.minInvoices();
                Integer maxInvoices = effectiveFilters.maxInvoices();

                if (minInvoices != null && minInvoices <= 0) {
                        throw new IllegalArgumentException("Minimum invoice count must be greater than zero.");
                }
                if (maxInvoices != null && maxInvoices <= 0) {
                        throw new IllegalArgumentException("Maximum invoice count must be greater than zero.");
                }
                if (minInvoices != null && maxInvoices != null && maxInvoices < minInvoices) {
                        throw new IllegalArgumentException("Maximum invoice count cannot be less than the minimum invoice count.");
                }

                List<InvoiceInput> sanitizedInvoices = invoices.stream()
                        .map(invoice -> {
                                if (invoice == null) {
                                        throw new IllegalArgumentException("Invoice entry cannot be null.");
                                }
                                BigDecimal amount = invoice.amount();
                                if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
                                        throw new IllegalArgumentException("Invoice amounts must be greater than zero.");
                                }
                                validatePrecision(amount);
                                String id = invoice.id();
                                if (id == null || id.isBlank()) {
                                        throw new IllegalArgumentException("Invoice id is required.");
                                }
                                return new InvoiceInput(id.trim(), amount);
                        })
                        .sorted(Comparator.comparing(InvoiceInput::amount).thenComparing(InvoiceInput::id))
                        .toList();

                if (sanitizedInvoices.isEmpty()) {
                        throw new IllegalArgumentException("Invoice list cannot be empty.");
                }
                if (sanitizedInvoices.size() > maxInvoicesPerRequest) {
                        throw new IllegalArgumentException(
                                "Invoice list exceeds the maximum supported size of " + maxInvoicesPerRequest + "."
                        );
                }

                Set<String> uniqueIds = new HashSet<>();
                for (InvoiceInput invoice : sanitizedInvoices) {
                        if (!uniqueIds.add(invoice.id())) {
                                throw new IllegalArgumentException("Invoice ids must be unique. Duplicate id: " + invoice.id());
                        }
                }

                Set<String> requiredInvoiceIds = effectiveFilters.requiredInvoiceIds();
                if (!requiredInvoiceIds.isEmpty()) {
                        Set<String> availableIds = sanitizedInvoices.stream()
                                .map(InvoiceInput::id)
                                .collect(java.util.stream.Collectors.toSet());
                        if (!availableIds.containsAll(requiredInvoiceIds)) {
                                throw new IllegalArgumentException("One or more required invoice ids are not present in the invoice list.");
                        }
                }

                int minimum = minInvoices != null ? minInvoices : 1;
                Map<String, InvoiceInput> invoiceById = new LinkedHashMap<>();
                sanitizedInvoices.forEach(invoice -> invoiceById.put(invoice.id(), invoice));
                Search search = new Search(sanitizedInvoices, minimum,
                        maxInvoices == null ? sanitizedInvoices.size() : maxInvoices, requiredInvoiceIds, effectiveFilters.tolerance());
                search.visit(0, target);
                return new CombinationResult(search.results, invoiceById);
        }

        private static void validatePrecision(BigDecimal value) {
                if (value.scale() > 12 || value.scale() < -30 || value.precision() - value.scale() > 30) {
                        throw new IllegalArgumentException("Amounts support up to 30 integer and 12 fractional digits.");
                }
        }

        // All mutable state belongs to one request, including the work budget.
        private final class Search {
                private final List<InvoiceInput> invoices;
                private final int minimum;
                private final int maximum;
                private final BigDecimal tolerance;
                private final Set<String> required;
                private final BigDecimal[] available;
                private final BigDecimal[] mandatory;
                private final int[] requiredCount;
                private final List<String> selected = new ArrayList<>();
                private final List<List<String>> results = new ArrayList<>();
                private int nodesLeft = maxNodes;

                Search(List<InvoiceInput> invoices, int minimum, int maximum, Set<String> required, BigDecimal tolerance) {
                        this.tolerance = tolerance;
                        this.invoices = invoices;
                        this.minimum = minimum;
                        this.maximum = maximum;
                        this.required = required;
                        int n = invoices.size();
                        available = new BigDecimal[n + 1];
                        mandatory = new BigDecimal[n + 1];
                        requiredCount = new int[n + 1];
                        available[n] = mandatory[n] = BigDecimal.ZERO;
                        for (int i = n - 1; i >= 0; i--) {
                                InvoiceInput item = invoices.get(i);
                                boolean needed = required.contains(item.id());
                                available[i] = available[i + 1].add(item.amount());
                                mandatory[i] = needed ? mandatory[i + 1].add(item.amount()) : mandatory[i + 1];
                                requiredCount[i] = requiredCount[i + 1] + (needed ? 1 : 0);
                        }
                }

                void visit(int start, BigDecimal remaining) {
                        if (--nodesLeft < 0 || Thread.currentThread().isInterrupted()) {
                                throw new IllegalArgumentException(
                                        "Search incomplete. Narrow the search with filters or fewer invoices.");
                        }
                        int size = selected.size();
                        BigDecimal lower = remaining.subtract(tolerance);
                        BigDecimal upper = remaining.add(tolerance);
                        if (lower.compareTo(available[start]) > 0 || upper.compareTo(mandatory[start]) < 0
                                || size + requiredCount[start] > maximum || size + invoices.size() - start < minimum) {
                                return;
                        }
                        if (lower.signum() <= 0 && requiredCount[start] == 0 && size >= minimum) {
                                        if (results.size() >= maxCombinationResults) {
                                                throw new IllegalArgumentException("Search produced more than "
                                                        + maxCombinationResults + " combinations. Narrow the search with filters or fewer invoices.");
                                        }
                                        results.add(List.copyOf(selected));
                        }
                        if (size >= maximum || upper.signum() <= 0) return;
                        for (int i = start; i < invoices.size(); i++) {
                                InvoiceInput item = invoices.get(i);
                                if (item.amount().compareTo(upper) > 0 || available[i].compareTo(lower) < 0) break;
                                selected.add(item.id());
                                visit(i + 1, remaining.subtract(item.amount()));
                                selected.remove(size);
                                // Later siblings would skip this mandatory invoice.
                                if (required.contains(item.id())) break;
                        }
                }
        }
}
