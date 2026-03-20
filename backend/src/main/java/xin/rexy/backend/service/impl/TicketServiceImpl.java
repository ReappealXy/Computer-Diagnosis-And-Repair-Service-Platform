package xin.rexy.backend.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import xin.rexy.backend.dto.TicketRequest;
import xin.rexy.backend.entity.Message;
import xin.rexy.backend.entity.Ticket;
import xin.rexy.backend.entity.User;
import xin.rexy.backend.entity.Admin;
import xin.rexy.backend.mapper.MessageMapper;
import xin.rexy.backend.mapper.TicketMapper;
import xin.rexy.backend.mapper.UserMapper;
import xin.rexy.backend.mapper.AdminMapper;
import xin.rexy.backend.service.TicketService;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Random;

@Service
public class TicketServiceImpl implements TicketService {

    @Autowired
    private TicketMapper ticketMapper;

    @Autowired
    private MessageMapper messageMapper;

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private AdminMapper adminMapper;

    @Override
    public Page<Ticket> getTickets(String status, String search, int page, int pageSize) {
        Page<Ticket> pageParam = new Page<>(page, pageSize);
        LambdaQueryWrapper<Ticket> wrapper = new LambdaQueryWrapper<>();

        if (status != null && !status.isEmpty()) {
            wrapper.eq(Ticket::getStatus, status);
        }

        if (search != null && !search.isEmpty()) {
            wrapper.and(w -> w.like(Ticket::getId, search)
                    .or().like(Ticket::getName, search)
                    .or().like(Ticket::getDescription, search));
        }

        wrapper.orderByDesc(Ticket::getCreatedAt);

        return ticketMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public Ticket getTicketById(String id) {
        Ticket ticket = ticketMapper.selectById(id);
        if (ticket == null) {
            throw new RuntimeException("工单不存在");
        }

        // 获取留言
        LambdaQueryWrapper<Message> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Message::getTicketId, id)
                .orderByAsc(Message::getCreatedAt);
        List<Message> messages = messageMapper.selectList(wrapper);

        // 需要在Ticket中添加messages字段,这里简化处理
        return ticket;
    }

    @Override
    public List<Ticket> getMyTickets(Long userId) {
        LambdaQueryWrapper<Ticket> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Ticket::getUserId, userId)
                .orderByDesc(Ticket::getCreatedAt);
        return ticketMapper.selectList(wrapper);
    }

    @Override
    public Ticket createTicket(Long userId, TicketRequest request) {
        Ticket ticket = new Ticket();
        ticket.setId(generateTicketId());
        ticket.setUserId(userId);
        ticket.setName(request.getName());
        ticket.setStudentId(request.getStudentId());
        ticket.setContactType(request.getContactType());
        ticket.setContact(request.getContact());
        ticket.setDormitory(request.getDormitory());
        ticket.setBrand(request.getBrand());
        ticket.setModel(request.getModel());
        ticket.setOs(request.getOs());
        ticket.setDescription(request.getDescription());
        ticket.setImages(request.getImages());
        ticket.setResolutionMethod(request.getResolutionMethod());
        ticket.setStatus("pending");
        ticket.setCreatedAt(LocalDateTime.now());
        ticket.setUpdatedAt(LocalDateTime.now());

        ticketMapper.insert(ticket);
        return ticket;
    }

    @Override
    public Ticket updateTicket(String id, String status, String assignee) {
        Ticket ticket = ticketMapper.selectById(id);
        if (ticket == null) {
            throw new RuntimeException("工单不存在");
        }

        if (status != null) {
            ticket.setStatus(status);
        }
        if (assignee != null) {
            ticket.setAssignee(assignee.isEmpty() ? null : assignee);
        }
        ticket.setUpdatedAt(LocalDateTime.now());

        ticketMapper.updateById(ticket);
        return ticket;
    }

    @Override
    public Message addMessage(String ticketId, Long userId, String userType, String content) {
        Message message = new Message();
        message.setTicketId(ticketId);
        message.setSender(userType);

        if ("user".equals(userType)) {
            User user = userMapper.selectById(userId);
            message.setSenderName(user.getName());
        } else {
            Admin admin = adminMapper.selectById(userId);
            message.setSenderName(admin.getName());
        }

        message.setContent(content);
        message.setCreatedAt(LocalDateTime.now());

        messageMapper.insert(message);
        return message;
    }

    private String generateTicketId() {
        String date = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String random = String.format("%03d", new Random().nextInt(1000));
        return "WD" + date + random;
    }
}
