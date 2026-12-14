
package com.budiluhur.spring.catalog.api.service;

import com.budiluhur.spring.catalog.api.dto.ProductCreateRequest;
import com.budiluhur.spring.catalog.api.exception.ResourceNotFoundException;
import com.budiluhur.spring.catalog.api.model.Product;
import com.budiluhur.spring.catalog.api.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    // Menampilkan semua produk
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    // Menampilkan produk berdasarkan ID
    public Product getProductById(String id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Produk dengan ID '" + id + "' tidak ditemukan!"
                ));
    }

    // Menambahkan produk
    public Product createProduct(ProductCreateRequest request) {
        Product product = new Product();

        product.setId(request.getId());
        product.setName(request.getName());
        product.setPrice(request.getPrice());

        return productRepository.save(product);
    }

    // Mengedit produk
    public Product updateProduct(String id, ProductCreateRequest request) {
        Product product = getProductById(id);

        product.setName(request.getName());
        product.setPrice(request.getPrice());

        return productRepository.save(product);
    }

    // Menghapus produk
    public void deleteProduct(String id) {
        Product product = getProductById(id);

        productRepository.delete(product);
    }
}
