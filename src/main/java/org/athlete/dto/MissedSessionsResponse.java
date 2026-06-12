package org.athlete.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
@Builder
public class MissedSessionsResponse {
    private long totalMissed;
    private long missedThisWeek;
    private long missedThisMonth;
    // practice type -> missed count
    private Map<String, Long> missedByType;
    private List<PracticeSessionResponse> missedSessions;
}
