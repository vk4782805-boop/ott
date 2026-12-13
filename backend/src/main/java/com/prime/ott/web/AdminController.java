package com.prime.ott.web;

import com.prime.ott.dto.AdminDtos;
import com.prime.ott.model.Title;
import com.prime.ott.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @PostMapping("/login")
    public AdminDtos.LoginResponse login(@Valid @RequestBody AdminDtos.LoginRequest request) {
        return adminService.login(request);
    }

    @GetMapping("/titles")
    public List<Title> titles() {
        return adminService.list();
    }

    @GetMapping("/users")
    public List<AdminDtos.UserSummary> users() {
        return adminService.listUsers();
    }

    @GetMapping("/titles/{idOrSlug}")
    public Title title(@PathVariable String idOrSlug) {
        return adminService.get(idOrSlug);
    }

    @PostMapping("/titles")
    public Title create(@Valid @RequestBody AdminDtos.TitleInput input) {
        return adminService.create(input);
    }

    @PutMapping("/titles/{idOrSlug}")
    public Title update(@PathVariable String idOrSlug,
                        @Valid @RequestBody AdminDtos.TitleInput input) {
        return adminService.update(idOrSlug, input);
    }

    @PatchMapping("/titles/{idOrSlug}/status")
    public Title setStatus(@PathVariable String idOrSlug,
                           @RequestBody AdminDtos.StatusRequest request) {
        return adminService.setStatus(idOrSlug, request);
    }

    @DeleteMapping("/titles/{idOrSlug}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String idOrSlug) {
        adminService.delete(idOrSlug);
    }
}
