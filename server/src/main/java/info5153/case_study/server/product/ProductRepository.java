package info5153.case_study.server.product;

import java.util.List;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.rest.core.annotation.RepositoryRestResource;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;

@CrossOrigin
@RepositoryRestResource(exported = false)
public interface ProductRepository extends CrudRepository<Product, String> {
    List<Product> findByVendorId(Long vendorId);
    
    @Modifying
    @Transactional
    @Query("DELETE from Product WHERE id = ?1")
    int deleteOne(String id);

}
