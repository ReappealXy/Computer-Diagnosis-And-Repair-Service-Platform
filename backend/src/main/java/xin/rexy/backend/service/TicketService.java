package xin.rexy.backend.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import xin.rexy.backend.dto.TicketRequest;
import xin.rexy.backend.entity.Ticket;
import xin.rexy.backend.entity.Message;

import java.util.List;

public interface TicketService {
    Page<Ticket> getTickets(String status, String search, int page, int pageSize);
    Ticket getTicketById(String id);
    List<Ticket> getMyTickets(Long userId);
    Ticket createTicket(Long userId, TicketRequest request);
    Ticket updateTicket(String id, String status, String assignee);
    Message addMessage(String ticketId, Long userId, String userType, String content);
}
