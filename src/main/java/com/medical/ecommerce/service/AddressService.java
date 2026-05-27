package com.medical.ecommerce.service;

import com.medical.ecommerce.domain.address.Address;
import com.medical.ecommerce.domain.user.User;
import com.medical.ecommerce.dto.AddressDto;
import com.medical.ecommerce.repository.AddressRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AddressService {
    public static final int MAX_ADDRESSES_PER_USER = 5;

    private final AddressRepository addressRepository;
    private final UserService userService;

    public List<AddressDto> getAddressesForCurrentUser() {
        User user = userService.getCurrentUser();
        return addressRepository.findByUserId(user.getId()).stream()
                .map(this::toDto)
                .toList();
    }

    public Address getOwnedAddress(Long addressId, Long userId) {
        return addressRepository.findById(addressId)
                .filter(address -> address.getUser().getId().equals(userId))
                .orElseThrow(() -> new IllegalArgumentException("Address not found for current user"));
    }

    @Transactional
    public AddressDto addAddress(AddressDto addressDto) {
        User user = userService.getCurrentUser();
        if (addressRepository.countByUserId(user.getId()) >= MAX_ADDRESSES_PER_USER) {
            throw new IllegalArgumentException("You can save up to " + MAX_ADDRESSES_PER_USER + " addresses");
        }
        Address address = Address.builder()
                .user(user)
                .type(addressDto.getType())
                .line1(addressDto.getLine1())
                .line2(addressDto.getLine2())
                .city(addressDto.getCity())
                .state(addressDto.getState())
                .zip(addressDto.getZip())
                .country(addressDto.getCountry())
                .build();
        return toDto(addressRepository.save(address));
    }

    @Transactional
    public AddressDto updateAddress(Long addressId, AddressDto addressDto) {
        User user = userService.getCurrentUser();
        Address address = getOwnedAddress(addressId, user.getId());
        address.setType(addressDto.getType());
        address.setLine1(addressDto.getLine1());
        address.setLine2(addressDto.getLine2());
        address.setCity(addressDto.getCity());
        address.setState(addressDto.getState());
        address.setZip(addressDto.getZip());
        address.setCountry(addressDto.getCountry());
        return toDto(addressRepository.save(address));
    }

    private AddressDto toDto(Address address) {
        return AddressDto.from(address);
    }
}
