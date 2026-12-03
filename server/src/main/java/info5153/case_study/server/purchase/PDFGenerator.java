package info5153.case_study.server.purchase;

import info5153.case_study.server.vendor.Vendor;
import info5153.case_study.server.vendor.VendorRepository;
import info5153.case_study.server.product.Product;
import info5153.case_study.server.product.ProductRepository;
import info5153.case_study.server.qr.QRCodeGenerator;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.text.NumberFormat;
import java.util.Locale;
import java.util.Optional;
import java.time.format.DateTimeFormatter;
import java.util.logging.Level;
import java.util.logging.Logger;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.net.URL;

import com.itextpdf.io.font.constants.StandardFonts;
import com.itextpdf.kernel.font.PdfFontFactory;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.kernel.font.PdfFont;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import com.itextpdf.io.image.ImageDataFactory;
import com.itextpdf.layout.element.Image;
import com.itextpdf.layout.properties.HorizontalAlignment;

import com.itextpdf.io.exceptions.IOException;

import org.springframework.web.servlet.view.document.AbstractPdfView;

public abstract class PDFGenerator extends AbstractPdfView {

    public static ByteArrayInputStream generatePurchaseOrder(
            String id,
            VendorRepository vendorRepository,
            ProductRepository productRepository,
            PurchaseOrderRepository purchaseOrderRepository) throws IOException {

        ByteArrayOutputStream baos = new ByteArrayOutputStream();

        try {

            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf);
            PdfFont font = PdfFontFactory.createFont(StandardFonts.HELVETICA);
            Locale locale = Locale.of("en", "US");
            NumberFormat numberFormatter = NumberFormat.getCurrencyInstance(locale);
            DateTimeFormatter dateTimeFormatter =
                    DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

            // App Logo
            URL imageUrl = PDFGenerator.class.getResource("/static/images/logo.png");
            Image img = new Image(ImageDataFactory.create(imageUrl)).setMaxHeight(64).setHorizontalAlignment(HorizontalAlignment.CENTER);
            document.add(img);

            document.add(new Paragraph("Purchase Order ID #" + id)
                    .setFont(font).setFontSize(12)
                    .setTextAlignment(TextAlignment.CENTER).simulateBold());

            // Table created, but not added yet
            Table table = new Table(3);
            table.setWidth(new UnitValue(UnitValue.PERCENT, 100));

            // Headers
            Cell cell = new Cell().add(
                    new Paragraph("Product ID").setFont(font).setFontSize(12).simulateBold())
                    .setTextAlignment(TextAlignment.CENTER);
            table.addCell(cell);

            cell = new Cell().add(
                    new Paragraph("Quantity").setFont(font).setFontSize(12).simulateBold())
                    .setTextAlignment(TextAlignment.CENTER);
            table.addCell(cell);

            cell = new Cell().add(
                    new Paragraph("Cost").setFont(font).setFontSize(12).simulateBold())
                    .setTextAlignment(TextAlignment.CENTER);
            table.addCell(cell);

            // To store the date when the Purchase Order was generated
            String purchaseOrderDate = "";

            String summary = "Purchase Order ID #" + id + "\n";

            // Table Data
            Optional<PurchaseOrder> nullablePurchaseOrder =
                    purchaseOrderRepository.findById(Long.parseLong(id));

            if (nullablePurchaseOrder.isPresent()) {

                PurchaseOrder purchaseOrder = nullablePurchaseOrder.get();
                purchaseOrderDate =
                        dateTimeFormatter.format(purchaseOrder.getDate());

                Optional<Vendor> nullableVendor =
                        vendorRepository.findById(purchaseOrder.getVendorId());

                if (nullableVendor.isPresent()) {

                    // Vendor data
                    Vendor vendor = nullableVendor.get();

                    String vendorInfo = "Vendor: " + vendor.getName()
                            + " (" + vendor.getEmail() + ")";

                    summary += vendorInfo + "\n";

                    document.add(new Paragraph(vendorInfo)
                            .setFont(font).setFontSize(12)
                            .setTextAlignment(TextAlignment.CENTER).simulateBold());
                }

                BigDecimal subtotal = new BigDecimal(0);

                for (PurchaseOrderLineItem item : purchaseOrder.getItems()) {

                    Optional<Product> nullableProduct =
                            productRepository.findById(item.getProductId());

                    if (!nullableProduct.isPresent()) {
                        continue;
                    }

                    Product product = nullableProduct.get();

                    BigDecimal quantity = BigDecimal.valueOf(item.getQuantity());

                    BigDecimal lineCost = product.getCost().multiply(
                            quantity, new MathContext(8, RoundingMode.UP));

                    subtotal = subtotal.add(
                            lineCost, new MathContext(8, RoundingMode.UP));

                    // Product ID
                    String productId = item.getProductId();

                    cell = new Cell().add(
                            new Paragraph(productId).setFont(font).setFontSize(12)
                                    .setTextAlignment(TextAlignment.CENTER));
                    table.addCell(cell);

                    // Quantity
                    String productQuantity = "" + item.getQuantity();

                    cell = new Cell().add(
                            new Paragraph(productQuantity).setFont(font).setFontSize(12)
                                    .setTextAlignment(TextAlignment.CENTER));
                    table.addCell(cell);

                    // Cost
                    String productCost = numberFormatter.format(lineCost);

                    cell = new Cell().add(
                            new Paragraph(productCost).setFont(font).setFontSize(12)
                                    .setTextAlignment(TextAlignment.RIGHT));
                    table.addCell(cell);
                }

                // Subtotal
                cell = new Cell(1, 2).add(
                        new Paragraph("Subtotal:")
                                .setFont(font).setFontSize(12).simulateBold()
                                .setTextAlignment(TextAlignment.RIGHT));
                table.addCell(cell);

                cell = new Cell().add(
                        new Paragraph(numberFormatter.format(subtotal))
                                .setFont(font).setFontSize(12).simulateBold()
                                .setTextAlignment(TextAlignment.RIGHT));
                table.addCell(cell);

                // Tax (13%)
                BigDecimal tax = subtotal.multiply(new BigDecimal("0.13"));

                cell = new Cell(1, 2).add(
                        new Paragraph("Tax:")
                                .setFont(font).setFontSize(12).simulateBold()
                                .setTextAlignment(TextAlignment.RIGHT));
                table.addCell(cell);

                cell = new Cell().add(
                        new Paragraph(numberFormatter.format(tax))
                                .setFont(font).setFontSize(12)
                                .setTextAlignment(TextAlignment.RIGHT));
                table.addCell(cell);

                // Total
                BigDecimal total = subtotal.add(tax);

                cell = new Cell(1, 2).add(
                        new Paragraph("Total:")
                                .setFont(font).setFontSize(12).simulateBold()
                                .setTextAlignment(TextAlignment.RIGHT));
                table.addCell(cell);

                cell = new Cell().add(
                        new Paragraph(numberFormatter.format(total))
                                .setFont(font).setFontSize(12).simulateBold()
                                .setTextAlignment(TextAlignment.RIGHT)
                                .setBackgroundColor(ColorConstants.YELLOW));
                table.addCell(cell);

                summary += "Total: " + numberFormatter.format(total) + "\n" + "Date: " + purchaseOrder.getDate();
            }

            document.add(new Paragraph("\n"));
            document.add(table);

            document.add(new Paragraph("\n"));
            document.add(new Paragraph(purchaseOrderDate)
                    .setTextAlignment(TextAlignment.CENTER));

            Image qrCode = new Image(ImageDataFactory.create(QRCodeGenerator.generateQRCode(summary))).scaleAbsolute(128, 128).setHorizontalAlignment(HorizontalAlignment.CENTER);
            document.add(qrCode);

            document.close();

        } catch (Exception ex) {
            Logger.getLogger(PDFGenerator.class.getName())
                    .log(Level.SEVERE, null, ex);
        }

        return new ByteArrayInputStream(baos.toByteArray());
    }
}
