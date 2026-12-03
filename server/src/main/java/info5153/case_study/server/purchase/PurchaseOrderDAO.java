package info5153.case_study.server.purchase;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.time.LocalDateTime;

import info5153.case_study.server.product.Product;
import info5153.case_study.server.product.ProductRepository;


import org.springframework.beans.factory.annotation.Autowired;
import java.util.Optional;

@Component
public class PurchaseOrderDAO {

    @PersistenceContext
    private EntityManager entityManager;

    @Autowired
    private ProductRepository productRepository;

    @Transactional
    public PurchaseOrder create(PurchaseOrder purchaseOrder) {

        purchaseOrder.setDate(LocalDateTime.now());

        // Save purchase order to generate its ID
        entityManager.persist(purchaseOrder);

        // Save each line item with the generated purchase order ID
        for (PurchaseOrderLineItem item : purchaseOrder.getItems()) {
            item.setPoId(purchaseOrder.getID());
            entityManager.persist(item);

             Optional<Product> productOptional =
                    productRepository.findById(item.getProductId());

            if (productOptional.isPresent()) {
                Product product = productOptional.get();

                if (item.getQuantity() < product.getQoh()) {
                    product.setQoh(product.getQoh() - item.getQuantity());
                } else {
                    product.setQoh(0);
                }

                if (product.getQoh() <= product.getRop()) {
                    product.setQoo(product.getQoo() + product.getEoq());
                }

                productRepository.save(product);
            }
        }

        entityManager.flush();
        entityManager.refresh(purchaseOrder);

        return purchaseOrder;
    }
}