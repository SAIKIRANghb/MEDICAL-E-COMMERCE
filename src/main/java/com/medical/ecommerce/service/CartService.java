package com.medical.ecommerce.service;

import com.medical.ecommerce.domain.cart.Cart;
import com.medical.ecommerce.domain.cart.CartItem;
import com.medical.ecommerce.domain.product.Product;
import com.medical.ecommerce.domain.user.User;
import com.medical.ecommerce.dto.CartDto;
import com.medical.ecommerce.mapper.CartMapper;
import com.medical.ecommerce.repository.CartRepository;
import com.medical.ecommerce.repository.CartItemRepository;
import com.medical.ecommerce.repository.ProductRepository;
import com.medical.ecommerce.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final UserService userService;
    private final CartMapper cartMapper;
    private final InventoryService inventoryService;

    public CartDto getCurrentCart() {
        User user = userService.getCurrentUser();
        return cartMapper.toDto(getCartByUserId(user.getId()));
    }

    @Transactional
    public CartDto addItem(Long productId, int quantity) {
        User user = userService.getCurrentUser();
        addItem(user.getId(), productId, quantity);
        return cartMapper.toDto(getCartByUserId(user.getId()));
    }

    @Transactional
    public CartDto updateItemQuantity(Long cartItemId, int newQuantity) {
        User user = userService.getCurrentUser();
        updateQuantity(user.getId(), cartItemId, newQuantity);
        return cartMapper.toDto(getCartByUserId(user.getId()));
    }

    @Transactional
    public void removeItem(Long cartItemId) {
        User user = userService.getCurrentUser();
        removeItem(user.getId(), cartItemId);
    }

    /**
     * Retrieves the cart for a given user, creating one if it does not exist.
     */
    public Cart getCartByUserId(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return cartRepository.findByUserId(userId)
                .orElseGet(() -> {
                    Cart cart = Cart.builder()
                            .user(user)
                            .build();
                    return cartRepository.save(cart);
                });
    }

    /**
     * Adds a product to the user's cart (or increments quantity if already present).
     */
    @Transactional
    public CartItem addItem(Long userId, Long productId, int quantity) {
        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be positive");
        }
        Cart cart = getCartByUserId(userId);
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));
        inventoryService.validatePurchasable(product, quantity);
        // Find existing cart item
        Optional<CartItem> existing = cart.getItems().stream()
                .filter(item -> item.getProduct().getId().equals(productId))
                .findFirst();
        if (existing.isPresent()) {
            CartItem item = existing.get();
            int newQuantity = item.getQuantity() + quantity;
            inventoryService.validatePurchasable(product, newQuantity);
            item.setQuantity(newQuantity);
            item.setTotalPrice(item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
            return cartItemRepository.save(item);
        } else {
            CartItem item = CartItem.builder()
                    .cart(cart)
                    .product(product)
                    .quantity(quantity)
                    .unitPrice(product.getPrice())
                    .totalPrice(product.getPrice().multiply(BigDecimal.valueOf(quantity)))
                    .build();
            cart.getItems().add(item);
            cartRepository.save(cart); // cascade will persist CartItem
            return item;
        }
    }

    /**
     * Removes an item from the cart.
     */
    @Transactional
    public void removeItem(Long userId, Long cartItemId) {
        Cart cart = getCartByUserId(userId);
        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new IllegalArgumentException("CartItem not found"));
        if (!item.getCart().getId().equals(cart.getId())) {
            throw new IllegalArgumentException("Item does not belong to user's cart");
        }
        cart.getItems().remove(item);
        cartItemRepository.delete(item);
        cartRepository.save(cart);
    }

    /**
     * Updates quantity of a cart item.
     */
    @Transactional
    public CartItem updateQuantity(Long userId, Long cartItemId, int newQuantity) {
        if (newQuantity <= 0) {
            throw new IllegalArgumentException("Quantity must be positive");
        }
        Cart cart = getCartByUserId(userId);
        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new IllegalArgumentException("CartItem not found"));
        if (!item.getCart().getId().equals(cart.getId())) {
            throw new IllegalArgumentException("Item does not belong to user's cart");
        }
        inventoryService.validatePurchasable(item.getProduct(), newQuantity);
        item.setQuantity(newQuantity);
        item.setTotalPrice(item.getUnitPrice().multiply(BigDecimal.valueOf(newQuantity)));
        return cartItemRepository.save(item);
    }

    @Transactional
    public void clearCart(Long userId) {
        Cart cart = getCartByUserId(userId);
        cart.getItems().clear();
        cartRepository.save(cart);
    }

    /**
     * Calculates the total price of all items in a user's cart.
     */
    public BigDecimal calculateCartTotal(Long userId) {
        Cart cart = getCartByUserId(userId);
        return cart.getItems().stream()
                .map(CartItem::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    /**
     * Retrieves all items for a user's cart.
     */
    public List<CartItem> getCartItems(Long userId) {
        return getCartByUserId(userId).getItems();
    }
}
