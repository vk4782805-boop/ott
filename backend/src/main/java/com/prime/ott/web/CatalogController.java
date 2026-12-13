package com.prime.ott.web;

import com.prime.ott.dto.CatalogDtos;
import com.prime.ott.service.CatalogService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/catalog")
@RequiredArgsConstructor
public class CatalogController {

    private final CatalogService catalogService;

    public record HomeResponse(List<CatalogDtos.TitleCard> hero, List<CatalogDtos.Row> rows) {
    }

    @GetMapping("/home")
    public HomeResponse home(@RequestParam(defaultValue = "false") boolean kids) {
        return new HomeResponse(catalogService.heroTitles(kids), catalogService.homeRows(kids));
    }

    @GetMapping("/browse")
    public CatalogDtos.Row browse(@RequestParam(required = false) String type,
                                  @RequestParam(required = false) String genre,
                                  @RequestParam(required = false) String language,
                                  @RequestParam(required = false) Integer year,
                                  @RequestParam(required = false) String sort,
                                  @RequestParam(required = false) String contentType,
                                  @RequestParam(defaultValue = "0") int page,
                                  @RequestParam(defaultValue = "60") int size,
                                  @RequestParam(defaultValue = "false") boolean kids) {
        return catalogService.browse(type, genre, language, year, sort, page, size, kids, contentType);
    }

    @GetMapping("/search")
    public CatalogDtos.SearchResult search(@RequestParam(defaultValue = "") String q,
                                           @RequestParam(required = false) String type,
                                           @RequestParam(defaultValue = "40") int limit,
                                           @RequestParam(defaultValue = "false") boolean kids) {
        return catalogService.search(q, type, limit, kids);
    }

    @GetMapping("/genres")
    public List<String> genres(@RequestParam(defaultValue = "false") boolean kids) {
        return catalogService.genres(kids);
    }

    @GetMapping("/years")
    public List<Integer> years(@RequestParam(required = false) String type,
                               @RequestParam(defaultValue = "false") boolean kids) {
        return catalogService.years(kids, type);
    }

    @GetMapping("/languages")
    public List<CatalogDtos.LanguageOption> languages(@RequestParam(defaultValue = "false") boolean kids) {
        return catalogService.languages(kids);
    }

    @GetMapping("/titles/{idOrSlug}")
    public CatalogDtos.TitleDetail title(@PathVariable String idOrSlug,
                                         @RequestParam(required = false) String profileId) {
        return catalogService.detail(idOrSlug, profileId);
    }

    @GetMapping("/titles/{idOrSlug}/similar")
    public List<CatalogDtos.TitleCard> similar(@PathVariable String idOrSlug,
                                               @RequestParam(defaultValue = "12") int limit,
                                               @RequestParam(defaultValue = "false") boolean kids) {
        return catalogService.similar(idOrSlug, limit, kids);
    }

    @PostMapping("/titles/{idOrSlug}/view")
    public void view(@PathVariable String idOrSlug) {
        catalogService.registerView(idOrSlug);
    }
}
