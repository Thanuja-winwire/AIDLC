package com.warranty.platform.service;

import com.warranty.platform.domain.Product;
import com.warranty.platform.domain.User;
import com.warranty.platform.dto.ProductDtos.ProductRequest;
import com.warranty.platform.dto.ProductDtos.ProductResponse;
import com.warranty.platform.exception.ApiException;
import com.warranty.platform.repository.ProductRepository;
import com.warranty.platform.repository.ServiceRequestRepository;
import com.warranty.platform.repository.UserRepository;
import com.warranty.platform.security.CurrentUser;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {

    private final ProductRepository products;
    private final UserRepository users;
    private final ServiceRequestRepository requests;
    private final WarrantyService warranty;
    private final AccessPolicy access;

    public ProductService(ProductRepository products, UserRepository users, ServiceRequestRepository requests,
                          WarrantyService warranty, AccessPolicy access) {
        this.products = products;
        this.users = users;
        this.requests = requests;
        this.warranty = warranty;
        this.access = access;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> list() {
        CurrentUser.Principal me = CurrentUser.get();
        List<Product> found = me.isAdmin()
                ? products.findAllByOrderByCreatedAtDesc()
                : products.findByOwnerIdOrderByCreatedAtDesc(me.id());
        return found.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse get(Long id) {
        return toResponse(access.requireProduct(id));
    }

    @Transactional
    public ProductResponse create(ProductRequest req) {
        CurrentUser.Principal me = CurrentUser.get();
        User owner = users.getReferenceById(me.id());
        Product p = new Product();
        p.setOwner(owner);
        p.setSerialNumber(req.serialNumber());
        if (products.existsByOwnerIdAndSerialKey(me.id(), p.getSerialKey())) {
            throw duplicateSerial();
        }
        if (req.warrantyMonths() == null) {
            throw ApiException.fieldError("warrantyMonths", "Warranty period is required");
        }
        apply(p, req);
        p.setWarrantyMonths(req.warrantyMonths());
        p.setWarrantyExpiry(warranty.computeExpiry(p.getPurchaseDate(), p.getWarrantyMonths()));
        return toResponse(products.save(p));
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest req) {
        Product p = access.requireProduct(id);
        p.setSerialNumber(req.serialNumber());
        if (products.existsByOwnerIdAndSerialKeyAndIdNot(p.getOwner().getId(), p.getSerialKey(), p.getId())) {
            throw duplicateSerial();
        }
        apply(p, req);
        // warrantyMonths is intentionally ignored here (BR-P4); expiry follows a changed purchase date.
        p.setWarrantyExpiry(warranty.computeExpiry(p.getPurchaseDate(), p.getWarrantyMonths()));
        return toResponse(products.save(p));
    }

    @Transactional
    public ProductResponse updateWarranty(Long id, int warrantyMonths) {
        Product p = products.findById(id).orElseThrow(() -> ApiException.notFound("Product not found"));
        p.setWarrantyMonths(warrantyMonths);
        p.setWarrantyExpiry(warranty.computeExpiry(p.getPurchaseDate(), warrantyMonths));
        return toResponse(products.save(p));
    }

    @Transactional
    public void delete(Long id) {
        Product p = access.requireProduct(id);
        if (requests.existsByProductId(p.getId())) {
            throw ApiException.conflict("HAS_SERVICE_REQUESTS", "This product has service requests and cannot be deleted");
        }
        products.delete(p);
    }

    private void apply(Product p, ProductRequest req) {
        p.setName(req.name().trim());
        p.setModel(req.model().trim());
        p.setPurchaseDate(req.purchaseDate());
        p.setPurchasePrice(req.purchasePrice());
        p.setRetailer(req.retailer() == null || req.retailer().isBlank() ? null : req.retailer().trim());
    }

    private ApiException duplicateSerial() {
        return new ApiException(org.springframework.http.HttpStatus.CONFLICT, "DUPLICATE_SERIAL",
                "You already registered a product with this serial number",
                java.util.Map.of("serialNumber", "Already registered"));
    }

    ProductResponse toResponse(Product p) {
        return new ProductResponse(
                p.getId(), p.getOwner().getId(), p.getOwner().getName(), p.getName(), p.getModel(),
                p.getSerialNumber(), p.getPurchaseDate(), p.getPurchasePrice(), p.getRetailer(),
                p.getWarrantyMonths(), p.getWarrantyExpiry(),
                warranty.stateOf(p.getWarrantyExpiry()), warranty.daysRemaining(p.getWarrantyExpiry()),
                p.getCreatedAt());
    }
}
