package com.prime.ott.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Episode {

    private String id;
    private int season;
    private int number;
    private String name;
    private String subtitle;
    private String synopsis;
    private int runtimeMinutes;
    private String videoUrl;
    private String releaseDate;
    private String subtitlesUrl;
    private String stillFrom;
    private String stillTo;
    private String stillUrl;
}
