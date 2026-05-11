package com.hireme.dto;

import com.hireme.entity.UserRole;
import java.util.UUID;

public record UserDTO(
  UUID id,
  String email,
  String name,
  UserRole role
) {}
