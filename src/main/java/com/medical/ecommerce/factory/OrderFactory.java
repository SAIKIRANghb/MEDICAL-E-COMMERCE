package com.medical.ecommerce.factory;

import com.medical.ecommerce.domain.common.OrderStatus;
import com.medical.ecommerce.domain.address.Address;
import com.medical.ecommerce.domain.order.Order;
import com.medical.ecommerce.domain.order.OrderItem;
import com.medical.ecommerce.domain.product.Product;
import com.medical.ecommerce.domain.user.User;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class OrderFactory {

    public OrderItem createItem(Product product, int quantity, BigDecimal unitPrice, BigDecimal totalPrice) {
        return OrderItem.builder()
                .product(product)
                .quantity(quantity)
                .unitPrice(unitPrice)
                .totalPrice(totalPrice)
                .build();
    }

    public Order createPendingOrder(User user, Address shippingAddress, List<OrderItem> items, BigDecimal totalAmount) {
        Order order = Order.builder()
                .user(user)
                .shippingAddress(shippingAddress)
                .status(OrderStatus.PENDING)
                .items(items)
                .totalAmount(totalAmount)
                .build();
        items.forEach(item -> item.setOrder(order));
        return order;
    }
}
