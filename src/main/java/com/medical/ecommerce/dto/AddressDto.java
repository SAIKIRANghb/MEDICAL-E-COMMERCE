package com.medical.ecommerce.dto;

import com.medical.ecommerce.domain.common.AddressType;
import com.medical.ecommerce.domain.address.Address;
import com.medical.ecommerce.validation.ValidAddress;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ValidAddress
public class AddressDto {
    private Long id;

    @NotNull(message = "Address type is required")
    private AddressType type;

    private String line1;
    private String line2;
    private String city;
    private String state;
    private String zip;
    private String country;

    public static AddressDto from(Address address) {
        if (address == null) {
            return null;
        }
        return AddressDto.builder()
                .id(address.getId())
                .type(address.getType())
                .line1(address.getLine1())
                .line2(address.getLine2())
                .city(address.getCity())
                .state(address.getState())
                .zip(address.getZip())
                .country(address.getCountry())
                .build();
    }
}
