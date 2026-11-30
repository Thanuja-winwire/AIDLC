package com.warranty.platform.service;

import com.warranty.platform.domain.Product;
import com.warranty.platform.domain.ServiceRequest;
import com.warranty.platform.exception.ApiException;
import com.warranty.platform.repository.ProductRepository;
import com.warranty.platform.repository.ServiceRequestRepository;
import com.warranty.platform.security.CurrentUser;
import org.springframework.stereotype.Component;

/** Ownership and visibility checks (BR-A1, BR-A2): records outside the caller's scope look like 404. */
@Component
public class AccessPolicy {

    private final ProductRepository products;
    private final ServiceRequestRepository requests;

    public AccessPolicy(ProductRepository products, ServiceRequestRepository requests) {
        this.products = products;
        this.requests = requests;
    }

    public Product requireProduct(Long id) {
        Product p = products.findById(id).orElseThrow(() -> ApiException.notFound("Product not found"));
        CurrentUser.Principal me = CurrentUser.get();
        if (me.isAdmin() || (me.isCustomer() && p.getOwner().getId().equals(me.id()))) {
            return p;
        }
        throw ApiException.notFound("Product not found");
    }

    public ServiceRequest requireRequest(Long id) {
        ServiceRequest r = requests.findById(id).orElseThrow(() -> ApiException.notFound("Service request not found"));
        CurrentUser.Principal me = CurrentUser.get();
        boolean visible = me.isAdmin()
                || (me.isCustomer() && r.getCustomer().getId().equals(me.id()))
                || (me.isTechnician() && r.getTechnician() != null && r.getTechnician().getId().equals(me.id()));
        if (!visible) {
            throw ApiException.notFound("Service request not found");
        }
        return r;
    }
}
