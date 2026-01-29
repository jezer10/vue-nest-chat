import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatGateway } from './ws/chat.gateway';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoomMemberEntity } from './entities/room-member.entity';
import { RoomEntity } from './entities/room.entity';
import { MessageEntity } from './entities/message.entity';
import { ChatController } from './chat.controller';
import { UserEntity } from './entities/user.entity';

@Module({
  controllers: [ChatController],
  exports: [],
  providers: [ChatService, ChatGateway],
  imports: [
    TypeOrmModule.forFeature([
      RoomEntity,
      RoomMemberEntity,
      MessageEntity,
      UserEntity,
    ]),
  ],
})
export class ChatModule {
  constructor() {}
}
