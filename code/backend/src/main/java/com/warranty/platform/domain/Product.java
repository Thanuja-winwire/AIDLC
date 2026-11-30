package com.warranty.platform.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "products", uniqueConstraints = @UniqueConstraint(name = "uk_product_owner_serial", columnNames = {"owner_id", "serial_key"}))
@Getter
@Setter
@NoArgsConstructor
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(nullable = false, length = 100)
    private String model;

    @Column(nullable = false, length = 100)
    private String serialNumber;

    /** Trimmed, lower-cased serial used for the per-owner uniqueness constraint. */
    @Column(name = "serial_key", nullable = false, length = 100)
    private String serialKey;

    @Column(nullable = false)
    private LocalDate purchaseDate;

    @Column(precision = 12, scale = 2)
    private BigDecimal purchasePrice;

    @Column(length = 150)
    private String retailer;

    @Column(nullable = false)
    private int warrantyMonths;

    @Column(nullable = false)
    private LocalDate warrantyExpiry;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    public void setSerialNumber(String serial) {
        String trimmed = serial == null ? null : serial.trim();
        this.serialNumber = trimmed;
        this.serialKey = trimmed == null ? null : trimmed.toLowerCase();
    }
}
