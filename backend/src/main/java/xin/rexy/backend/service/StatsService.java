package xin.rexy.backend.service;

import java.util.List;
import java.util.Map;

public interface StatsService {
    Map<String, Object> getOverview();
    List<Map<String, Object>> getWeekTrend();
    List<Map<String, Object>> getTechWorkload();
}
