package info5153.case_study.server.purchase;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import java.io.ByteArrayInputStream;

import info5153.case_study.server.vendor.VendorRepository;
import info5153.case_study.server.product.ProductRepository;

@CrossOrigin
@RestController
public class PurchaseOrderController {

    @Autowired
    private PurchaseOrderDAO purchaseOrderDAO;

    @Autowired
    private VendorRepository vendorRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private PurchaseOrderRepository purchaseOrderRepository;

    @PostMapping("/api/po")
    public ResponseEntity<PurchaseOrder> addOne(
            @RequestBody PurchaseOrder purchaseOrder) {

        return new ResponseEntity<>(
                purchaseOrderDAO.create(purchaseOrder),
                HttpStatus.OK
        );
    }

    @GetMapping("/api/po/{id}")
    public ResponseEntity<Iterable<PurchaseOrder>> findByVendor(@PathVariable Long id) {
        return new ResponseEntity<Iterable<PurchaseOrder>>(purchaseOrderRepository.findByVendorId(id), HttpStatus.OK);
    }

    @GetMapping(value = "/api/po/pdf/{id}", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<InputStreamResource> purchaseOrderPDF(@PathVariable Long id) {

        ByteArrayInputStream bis = PDFGenerator.generatePurchaseOrder(id.toString(), vendorRepository,
                productRepository, purchaseOrderRepository);

        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "inline; filename=report_" + id.toString() + ".pdf");

        return ResponseEntity.ok().headers(headers).contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(bis));
    }
}