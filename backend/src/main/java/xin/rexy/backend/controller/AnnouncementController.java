package xin.rexy.backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import xin.rexy.backend.common.Result;
import xin.rexy.backend.entity.Announcement;
import xin.rexy.backend.entity.Admin;
import xin.rexy.backend.mapper.AdminMapper;
import xin.rexy.backend.service.AnnouncementService;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/announcements")
public class AnnouncementController {

    @Autowired
    private AnnouncementService announcementService;

    @Autowired
    private AdminMapper adminMapper;

    @GetMapping
    public Result<List<Announcement>> getAnnouncements(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search) {

        List<Announcement> announcements = announcementService.getAnnouncements(category, search);
        return Result.success(announcements);
    }

    @GetMapping("/{id}")
    public Result<Announcement> getAnnouncementById(@PathVariable Long id) {
        try {
            Announcement announcement = announcementService.getAnnouncementById(id);
            return Result.success(announcement);
        } catch (Exception e) {
            return Result.error(404, e.getMessage());
        }
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN', 'SUPER_ADMIN')")
    public Result<Announcement> createAnnouncement(
            Authentication authentication,
            @RequestBody Announcement announcement) {

        Long adminId = (Long) authentication.getPrincipal();
        Admin admin = adminMapper.selectById(adminId);

        announcement.setPublishedBy(admin.getName());
        announcement.setCreatedAt(LocalDateTime.now());

        Announcement createdAnnouncement = announcementService.createAnnouncement(announcement);
        return Result.success("公告发布成功", createdAnnouncement);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN', 'SUPER_ADMIN')")
    public Result<Announcement> updateAnnouncement(@PathVariable Long id, @RequestBody Announcement announcement) {
        try {
            Announcement updatedAnnouncement = announcementService.updateAnnouncement(id, announcement);
            return Result.success("公告已更新", updatedAnnouncement);
        } catch (Exception e) {
            return Result.error(404, e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN', 'SUPER_ADMIN')")
    public Result<Void> deleteAnnouncement(@PathVariable Long id) {
        announcementService.deleteAnnouncement(id);
        return Result.success("公告已删除", null);
    }

    @PostMapping("/{id}/toggle-pin")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN', 'SUPER_ADMIN')")
    public Result<Announcement> togglePin(@PathVariable Long id) {
        try {
            Announcement announcement = announcementService.togglePin(id);
            String message = announcement.getPinned() ? "已置顶" : "已取消置顶";
            return Result.success(message, announcement);
        } catch (Exception e) {
            return Result.error(404, e.getMessage());
        }
    }
}
