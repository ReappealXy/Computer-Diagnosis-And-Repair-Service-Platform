package xin.rexy.backend.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import xin.rexy.backend.entity.Ticket;
import xin.rexy.backend.mapper.TicketMapper;
import xin.rexy.backend.service.StatsService;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class StatsServiceImpl implements StatsService {

    @Autowired
    private TicketMapper ticketMapper;

    @Override
    public Map<String, Object> getOverview() {
        LambdaQueryWrapper<Ticket> wrapper = new LambdaQueryWrapper<>();
        List<Ticket> allTickets = ticketMapper.selectList(wrapper);

        long total = allTickets.size();
        long pending = allTickets.stream().filter(t -> "pending".equals(t.getStatus())).count();
        long inProgress = allTickets.stream().filter(t -> "in_progress".equals(t.getStatus())).count();
        long completed = allTickets.stream().filter(t -> "completed".equals(t.getStatus())).count();

        int completionRate = total > 0 ? (int) ((completed * 100) / total) : 0;

        // 计算平均响应时间(简化处理)
        double avgResponseHours = 2.5;

        Map<String, Object> result = new HashMap<>();
        result.put("total", total);
        result.put("pending", pending);
        result.put("inProgress", inProgress);
        result.put("completed", completed);
        result.put("completionRate", completionRate);
        result.put("avgResponseHours", avgResponseHours);

        return result;
    }

    @Override
    public List<Map<String, Object>> getWeekTrend() {
        List<Map<String, Object>> trend = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("M/d");

        for (int i = 6; i >= 0; i--) {
            LocalDateTime date = now.minusDays(i);
            String dateStr = date.format(formatter);

            // 简化处理,返回模拟数据
            Map<String, Object> dayData = new HashMap<>();
            dayData.put("date", dateStr);
            dayData.put("newCount", new Random().nextInt(5));
            dayData.put("completedCount", new Random().nextInt(4));

            trend.add(dayData);
        }

        return trend;
    }

    @Override
    public List<Map<String, Object>> getTechWorkload() {
        LambdaQueryWrapper<Ticket> wrapper = new LambdaQueryWrapper<>();
        wrapper.isNotNull(Ticket::getAssignee);
        List<Ticket> tickets = ticketMapper.selectList(wrapper);

        Map<String, Map<String, Integer>> workloadMap = new HashMap<>();

        for (Ticket ticket : tickets) {
            String assignee = ticket.getAssignee();
            workloadMap.putIfAbsent(assignee, new HashMap<>());
            Map<String, Integer> stats = workloadMap.get(assignee);

            stats.put("total", stats.getOrDefault("total", 0) + 1);
            stats.put("pending", stats.getOrDefault("pending", 0) + ("pending".equals(ticket.getStatus()) ? 1 : 0));
            stats.put("inProgress", stats.getOrDefault("inProgress", 0) + ("in_progress".equals(ticket.getStatus()) ? 1 : 0));
            stats.put("completed", stats.getOrDefault("completed", 0) + ("completed".equals(ticket.getStatus()) ? 1 : 0));
        }

        List<Map<String, Object>> result = new ArrayList<>();
        for (Map.Entry<String, Map<String, Integer>> entry : workloadMap.entrySet()) {
            Map<String, Object> techData = new HashMap<>();
            techData.put("name", entry.getKey());
            techData.putAll(entry.getValue());
            result.add(techData);
        }

        return result;
    }
}
