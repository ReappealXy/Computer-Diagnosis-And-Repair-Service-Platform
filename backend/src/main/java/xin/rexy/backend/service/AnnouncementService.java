package xin.rexy.backend.service;

import xin.rexy.backend.entity.Announcement;
import java.util.List;

public interface AnnouncementService {
    List<Announcement> getAnnouncements(String category, String search);
    Announcement getAnnouncementById(Long id);
    Announcement createAnnouncement(Announcement announcement);
    Announcement updateAnnouncement(Long id, Announcement announcement);
    void deleteAnnouncement(Long id);
    Announcement togglePin(Long id);
}
