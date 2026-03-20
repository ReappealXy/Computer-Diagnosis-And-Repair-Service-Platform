package xin.rexy.backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import xin.rexy.backend.common.Result;
import xin.rexy.backend.service.StatsService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/stats")
public class StatsController {

    @Autowired
    private StatsService statsService;

    @GetMapping("/overview")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN', 'SUPER_ADMIN')")
    public Result<Map<String, Object>> getOverview() {
        Map<String, Object> overview = statsService.getOverview();
        return Result.success(overview);
    }

    @GetMapping("/week-trend")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN', 'SUPER_ADMIN')")
    public Result<List<Map<String, Object>>> getWeekTrend() {
        List<Map<String, Object>> trend = statsService.getWeekTrend();
        return Result.success(trend);
    }

    @GetMapping("/tech-workload")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN', 'SUPER_ADMIN')")
    public Result<List<Map<String, Object>>> getTechWorkload() {
        List<Map<String, Object>> workload = statsService.getTechWorkload();
        return Result.success(workload);
    }
}
