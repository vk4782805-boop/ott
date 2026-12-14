package com.prime.ott.web;

import com.prime.ott.dto.HomeTheatreDtos;
import com.prime.ott.service.HomeTheatreHub;
import com.prime.ott.service.HomeTheatreRoom;
import com.prime.ott.service.HomeTheatreService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Public entry points for creating, inspecting and ending home theatre
 * invitations. The live room itself is served over the WebSocket at
 * {@code /api/home-theatre/ws/room}.
 */
@RestController
@RequestMapping("/api/home-theatre")
@RequiredArgsConstructor
public class HomeTheatreController {

    private final HomeTheatreService service;
    private final HomeTheatreHub hub;

    @PostMapping
    public HomeTheatreDtos.CreateResponse create(@RequestBody(required = false) HomeTheatreDtos.CreateRequest request) {
        if (request == null) {
            throw ApiException.badRequest("Choose a movie or show for the home theatre");
        }
        return service.create(request.slug(), request.episodeId(), request.hostName(), request.startSeconds());
    }

    @GetMapping("/{code}")
    public HomeTheatreDtos.PartyInfo info(@PathVariable String code) {
        return service.info(service.findRequired(code));
    }

    @PostMapping("/{code}/end")
    public ResponseEntity<Void> end(@PathVariable String code,
                                    @RequestBody(required = false) HomeTheatreDtos.EndRequest request) {
        if (request == null) {
            throw ApiException.badRequest("Host credentials are required");
        }
        HomeTheatreRoom room = service.end(code, request.hostToken());
        hub.endRoom(room.getId());
        return ResponseEntity.noContent().build();
    }
}
