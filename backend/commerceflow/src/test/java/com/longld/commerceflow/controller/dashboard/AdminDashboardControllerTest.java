package com.longld.commerceflow.controller.dashboard;

import com.longld.commerceflow.dto.dashboard.response.AdminDashboardSummaryResponseDTO;
import com.longld.commerceflow.exception.GlobalExceptionHandler;
import com.longld.commerceflow.service.dashboard.AdminDashboardService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.math.BigDecimal;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class AdminDashboardControllerTest {

    private MockMvc mockMvc;

    @Mock
    private AdminDashboardService adminDashboardService;

    @InjectMocks
    private AdminDashboardController adminDashboardController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(adminDashboardController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    @DisplayName("GET /admin/dashboard/summary returns 200 OK with dashboard metrics")
    void getSummary_Returns200() throws Exception {
        when(adminDashboardService.getSummary()).thenReturn(
                AdminDashboardSummaryResponseDTO.builder()
                        .totalProducts(12)
                        .activeProducts(10)
                        .draftProducts(2)
                        .totalCategories(4)
                        .lowStockThreshold(5)
                        .lowStockVariantsCount(3)
                        .todayRevenue(BigDecimal.ZERO)
                        .newOrdersCount(0)
                        .build()
        );

        mockMvc.perform(get("/admin/dashboard/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(1000))
                .andExpect(jsonPath("$.data.totalProducts").value(12))
                .andExpect(jsonPath("$.data.lowStockVariantsCount").value(3));
    }
}

