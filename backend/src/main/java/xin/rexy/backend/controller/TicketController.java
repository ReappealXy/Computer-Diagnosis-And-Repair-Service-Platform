package xin.rexy.backend.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import xin.rexy.backend.common.Result;
import xin.rexy.backend.dto.TicketRequest;
import xin.rexy.backend.entity.Message;
import xin.rexy.backend.entity.Ticket;
import xin.rexy.backend.security.JwtUtil;
import xin.rexy.backend.service.TicketService;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    @Autowired
    private TicketService ticketService;

    @Autowired
    private JwtUtil jwtUtil;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN', 'SUPER_ADMIN')")
    public Result<Map<String, Object>> getTickets(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {

        Page<Ticket> pageResult = ticketService.getTickets(status, search, page, pageSize);

        Map<String, Object> data = new HashMap<>();
        data.put("total", pageResult.getTotal());
        data.put("list", pageResult.getRecords());

        return Result.success(data);
    }

    @GetMapping("/{id}")
    public Result<Ticket> getTicketById(@PathVariable String id) {
        try {
            Ticket ticket = ticketService.getTicketById(id);
            return Result.success(ticket);
        } catch (Exception e) {
            return Result.error(404, e.getMessage());
        }
    }

    @GetMapping("/mine")
    public Result<List<Ticket>> getMyTickets(Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        List<Ticket> tickets = ticketService.getMyTickets(userId);
        return Result.success(tickets);
    }

    @PostMapping
    public Result<Ticket> createTicket(Authentication authentication, @RequestBody TicketRequest request) {
        Long userId = (Long) authentication.getPrincipal();
        Ticket ticket = ticketService.createTicket(userId, request);
        return Result.success("工单提交成功", ticket);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN', 'SUPER_ADMIN')")
    public Result<Ticket> updateTicket(@PathVariable String id, @RequestBody Map<String, String> body) {
        try {
            String status = body.get("status");
            String assignee = body.get("assignee");
            Ticket ticket = ticketService.updateTicket(id, status, assignee);
            return Result.success("工单已更新", ticket);
        } catch (Exception e) {
            return Result.error(404, e.getMessage());
        }
    }

    @PostMapping("/{id}/messages")
    public Result<Message> addMessage(
            @PathVariable String id,
            Authentication authentication,
            @RequestBody Map<String, String> body) {

        Long userId = (Long) authentication.getPrincipal();
        String userType = jwtUtil.getUserTypeFromToken(
                authentication.getCredentials().toString()
        );

        String content = body.get("content");
        Message message = ticketService.addMessage(id, userId, userType, content);

        return Result.success("留言发送成功", message);
    }
}
