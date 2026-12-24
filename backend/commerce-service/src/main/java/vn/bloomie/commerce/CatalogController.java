package vn.bloomie.commerce;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.bloomie.commerce.Categories.Brand;
import vn.bloomie.commerce.Categories.Category;
import vn.bloomie.commerce.Categories.Industry;
import vn.bloomie.commerce.Categories.Rate;
import vn.bloomie.commerce.Products.NewVariant;
import vn.bloomie.commerce.Products.Product;
import vn.bloomie.security.Action;
import vn.bloomie.security.Caller;
import vn.bloomie.security.Permission;

/** Danh mục hàng hóa (W-30, W-31, W-32). */
@RestController
class CatalogController {
    private static final long MAX_PRICE = 1_000_000_000L;

    record Catalog(List<Product> products, List<Category> categories, List<Brand> brands) {}

    record Id(UUID id) {}

    record RateRequest(@NotNull LocalDate from, @NotNull BigDecimal ratePct) {
        static Rate rate(RateRequest request) {
            return request == null ? null : new Rate(request.from(), request.ratePct());
        }
    }

    record NewCategoryRequest(@NotBlank @Size(max = 80) String name, @NotNull Industry industry, @Valid RateRequest rate) {}

    record CategoryRequest(@NotBlank @Size(max = 80) String name, @Valid RateRequest rate) {}

    record BrandRequest(@NotBlank @Size(max = 80) String name) {}

    record HiddenRequest(@NotNull Boolean hidden) {}

    record VariantRequest(@NotBlank @Size(max = 40) String sku, @NotBlank @Size(max = 40) String barcode,
                          String size, String color, String volume, @NotNull @Min(1) @Max(MAX_PRICE) Long price) {}

    record NewProductRequest(@NotBlank @Size(max = 160) String name, @NotNull UUID categoryId, UUID brandId,
                             @NotEmpty @Size(max = 200) List<@Valid @NotNull VariantRequest> variants) {}

    record ProductRequest(@NotNull UUID categoryId, @NotNull @Min(0) @Max(99_999) Integer minStock,
                          @Min(1) @Max(MAX_PRICE) Long price) {}

    private final Categories categories;
    private final Products products;

    CatalogController(Categories categories, Products products) {
        this.categories = categories;
        this.products = products;
    }

    @GetMapping("/v1/catalog")
    Catalog catalog() {
        var caller = Caller.current();
        caller.requireAnywhere(Permission.PRODUCT, Action.VIEW);
        return new Catalog(products.all(caller), categories.all(caller), categories.brands(caller));
    }

    @PostMapping("/v1/categories")
    @ResponseStatus(HttpStatus.CREATED)
    Id addCategory(@Valid @RequestBody NewCategoryRequest request) {
        return new Id(categories.add(Caller.current(), request.name(), request.industry(), RateRequest.rate(request.rate())));
    }

    @PutMapping("/v1/categories/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void changeCategory(@PathVariable UUID id, @Valid @RequestBody CategoryRequest request) {
        categories.change(Caller.current(), id, request.name(), RateRequest.rate(request.rate()));
    }

    @PutMapping("/v1/categories/{id}/hidden")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void hideCategory(@PathVariable UUID id, @Valid @RequestBody HiddenRequest request) {
        categories.setHidden(Caller.current(), id, request.hidden());
    }

    @PostMapping("/v1/brands")
    @ResponseStatus(HttpStatus.CREATED)
    Id addBrand(@Valid @RequestBody BrandRequest request) {
        return new Id(categories.addBrand(Caller.current(), request.name()));
    }

    @PostMapping("/v1/products")
    @ResponseStatus(HttpStatus.CREATED)
    Id addProduct(@Valid @RequestBody NewProductRequest request) {
        var variants = request.variants().stream().map(v ->
                new NewVariant(v.sku(), v.barcode(), v.size(), v.color(), v.volume(), v.price())).toList();
        return new Id(products.add(Caller.current(), request.name(), request.categoryId(), request.brandId(), variants));
    }

    @PutMapping("/v1/products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void changeProduct(@PathVariable UUID id, @Valid @RequestBody ProductRequest request) {
        products.change(Caller.current(), id, request.categoryId(), request.minStock(), request.price());
    }

    @PutMapping("/v1/products/{id}/hidden")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void hideProduct(@PathVariable UUID id, @Valid @RequestBody HiddenRequest request) {
        products.setHidden(Caller.current(), id, request.hidden());
    }
}
