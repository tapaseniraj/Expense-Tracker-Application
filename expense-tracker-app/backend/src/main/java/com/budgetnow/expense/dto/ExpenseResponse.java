package com.budgetnow.expense.dto;

import com.budgetnow.expense.model.ExpenseCategory;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

public record ExpenseResponse(
        UUID id,
        String description,
        BigDecimal amount,
        ExpenseCategory category,
        LocalDate date,
        OffsetDateTime createdAt
) {
}

