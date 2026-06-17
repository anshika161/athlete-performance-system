package org.athlete.service;

import lombok.RequiredArgsConstructor;
import org.athlete.dto.MatchPerformanceRequest;
import org.athlete.dto.MatchPerformanceResponse;
import org.athlete.dto.MatchStatsResponse;
import org.athlete.exception.ResourceNotFoundException;
import org.athlete.model.Athlete;
import org.athlete.model.MatchPerformance;
import org.athlete.model.MatchType;
import org.athlete.repository.MatchPerformanceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MatchPerformanceService {

    private final MatchPerformanceRepository matchRepository;
    private final AthleteService athleteService;

    @Transactional
    public MatchPerformanceResponse logMatch(Long athleteId, MatchPerformanceRequest request) {
        Athlete athlete = athleteService.findById(athleteId);
        MatchPerformance match = MatchPerformance.builder()
                .athlete(athlete)
                .matchDate(request.getMatchDate())
                .opponent(request.getOpponent())
                .venue(request.getVenue())
                .matchType(request.getMatchType())
                .overs(request.getOvers())
                .wickets(request.getWickets())
                .runsConceded(request.getRunsConceded())
                .economy(request.getEconomy())
                .maidens(request.getMaidens())
                .avgBowlingSpeed(request.getAvgBowlingSpeed())
                .dotBalls(request.getDotBalls())
                .runsScored(request.getRunsScored())
                .ballsFaced(request.getBallsFaced())
                .fours(request.getFours())
                .sixes(request.getSixes())
                .playerRating(request.getPlayerRating())
                .notes(request.getNotes())
                .build();
        return toResponse(matchRepository.save(match));
    }

    @Transactional(readOnly = true)
    public MatchStatsResponse getStats(Long athleteId, MatchType type) {
        athleteService.findById(athleteId);
        List<MatchPerformance> matches = type != null
                ? matchRepository.findByAthleteIdAndMatchTypeOrderByMatchDateDesc(athleteId, type)
                : matchRepository.findByAthleteIdOrderByMatchDateDesc(athleteId);

        Integer totalWickets = matchRepository.sumWicketsByAthleteId(athleteId);
        Double avgEconomy    = matchRepository.avgEconomyByAthleteId(athleteId);
        Double avgRating     = matchRepository.avgRatingByAthleteId(athleteId);

        return MatchStatsResponse.builder()
                .totalMatches(matches.size())
                .totalWickets(totalWickets != null ? totalWickets : 0)
                .avgEconomy(avgEconomy != null ? Math.round(avgEconomy * 10.0) / 10.0 : null)
                .avgPlayerRating(avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : null)
                .matches(matches.stream().map(this::toResponse).collect(Collectors.toList()))
                .build();
    }

    @Transactional
    public void deleteMatch(Long athleteId, Long matchId) {
        athleteService.findById(athleteId);
        MatchPerformance match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Match not found: " + matchId));
        if (!match.getAthlete().getId().equals(athleteId))
            throw new ResourceNotFoundException("Match does not belong to this athlete");
        matchRepository.deleteById(matchId);
    }

    private MatchPerformanceResponse toResponse(MatchPerformance m) {
        return MatchPerformanceResponse.builder()
                .id(m.getId())
                .athleteId(m.getAthlete().getId())
                .matchDate(m.getMatchDate())
                .opponent(m.getOpponent())
                .venue(m.getVenue())
                .matchType(m.getMatchType())
                .overs(m.getOvers())
                .wickets(m.getWickets())
                .runsConceded(m.getRunsConceded())
                .economy(m.getEconomy())
                .maidens(m.getMaidens())
                .avgBowlingSpeed(m.getAvgBowlingSpeed())
                .dotBalls(m.getDotBalls())
                .runsScored(m.getRunsScored())
                .ballsFaced(m.getBallsFaced())
                .fours(m.getFours())
                .sixes(m.getSixes())
                .playerRating(m.getPlayerRating())
                .notes(m.getNotes())
                .createdAt(m.getCreatedAt())
                .build();
    }
}
