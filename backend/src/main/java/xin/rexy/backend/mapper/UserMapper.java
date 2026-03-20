package xin.rexy.backend.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;
import xin.rexy.backend.entity.User;

@Mapper
public interface UserMapper extends BaseMapper<User> {
}
