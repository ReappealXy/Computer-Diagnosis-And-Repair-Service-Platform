package xin.rexy.backend.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import xin.rexy.backend.entity.Announcement;
import xin.rexy.backend.mapper.AnnouncementMapper;
import xin.rexy.backend.service.AnnouncementService;

import java.util.List;

@Service
public class AnnouncementServiceImpl implements AnnouncementService {

    @Autowired
    private AnnouncementMapper announcementMapper;

    @Override
    public List<Announcement> getAnnouncements(String category, String search) {
        LambdaQueryWrapper<Announcement> wrapper = new LambdaQueryWrapper<>();

        if (category != null && !category.isEmpty()) {
            wrapper.eq(Announcement::getCategory, category);
        }

        if (search != null && !search.isEmpty()) {
            wrapper.and(w -> w.like(Announcement::getTitle, search)
                    .or().like(Announcement::getContent, search)
                    .or().like(Announcement::getTags, search));
        }

        wrapper.orderByDesc(Announcement::getPinned)
                .orderByDesc(Announcement::getCreatedAt);

        return announcementMapper.selectList(wrapper);
    }

    @Override
    public Announcement getAnnouncementById(Long id) {
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new RuntimeException("公告不存在");
        }
        return announcement;
    }

    @Override
    public Announcement createAnnouncement(Announcement announcement) {
        announcement.setPinned(false);
        announcementMapper.insert(announcement);
        return announcement;
    }

    @Override
    public Announcement updateAnnouncement(Long id, Announcement announcement) {
        Announcement existingAnnouncement = announcementMapper.selectById(id);
        if (existingAnnouncement == null) {
            throw new RuntimeException("公告不存在");
        }

        if (announcement.getTitle() != null) {
            existingAnnouncement.setTitle(announcement.getTitle());
        }
        if (announcement.getContent() != null) {
            existingAnnouncement.setContent(announcement.getContent());
        }
        if (announcement.getSummary() != null) {
            existingAnnouncement.setSummary(announcement.getSummary());
        }
        if (announcement.getCategory() != null) {
            existingAnnouncement.setCategory(announcement.getCategory());
        }
        if (announcement.getPriority() != null) {
            existingAnnouncement.setPriority(announcement.getPriority());
        }
        if (announcement.getTags() != null) {
            existingAnnouncement.setTags(announcement.getTags());
        }

        announcementMapper.updateById(existingAnnouncement);
        return existingAnnouncement;
    }

    @Override
    public void deleteAnnouncement(Long id) {
        announcementMapper.deleteById(id);
    }

    @Override
    public Announcement togglePin(Long id) {
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new RuntimeException("公告不存在");
        }

        announcement.setPinned(!announcement.getPinned());
        announcementMapper.updateById(announcement);
        return announcement;
    }
}
