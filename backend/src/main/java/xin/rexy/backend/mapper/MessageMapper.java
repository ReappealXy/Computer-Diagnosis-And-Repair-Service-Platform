package xin.rexy.backend.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;
import xin.rexy.backend.entity.Message;

@Mapper
public interface MessageMapper extends BaseMapper<Message> {
}
