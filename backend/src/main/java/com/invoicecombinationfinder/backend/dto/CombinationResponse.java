package com.invoicecombinationfinder.backend.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record CombinationResponse(
        List<List<String>> combinations,
        int combinationCount,
        Map<String, BigDecimal> invoiceAmounts
) {
        // Preserve the numeric map for older clients and offer lossless JSON decimals.
        @com.fasterxml.jackson.annotation.JsonProperty("decimalAmounts")
        public Map<String, String> decimalAmounts() {
                Map<String, String> amounts = new java.util.LinkedHashMap<>();
                invoiceAmounts.forEach((id, amount) -> amounts.put(id, amount.toPlainString()));
                return amounts;
        }

        public CombinationResponse(List<List<String>> combinations, Map<String, BigDecimal> invoiceAmounts) {
                this(combinations, combinations.size(), invoiceAmounts);
        }
}
