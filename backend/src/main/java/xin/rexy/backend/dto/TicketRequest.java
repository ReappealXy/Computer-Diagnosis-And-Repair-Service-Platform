package xin.rexy.backend.dto;

import lombok.Data;
import java.util.List;

@Data
public class TicketRequest {
    private String name;
    private String studentId;
    private String contactType;
    private String contact;
    private String dormitory;
    private String brand;
    private String model;
    private String os;
    private String description;
    private List<String> images;
    private String resolutionMethod;
}
