package com.medical.ecommerce.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardStatsDto {
    private long productCount;
    private long orderCount;
    private long reviewCount;
    private long paymentCount;
    private BigDecimal totalRevenue;
    private Map<String, Long> productsByStatus;
    private Map<String, Long> ordersByStatus;
    private Map<String, Long> paymentsByStatus;
    private Map<String, Long> reviewsByRating;
}
