import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateUserDto } from './dto/create-user.dto';
import { CreateRoomDto } from './dto/create-room.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { User } from '../auth/decorators/user.decorator';

@Controller('chats')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get()
  getChats(): string {
    return 'This action returns all chats';
  }
  @Post('user')
  createUser(@Body() createUserDto: CreateUserDto) {
    return this.chatService.createUser(createUserDto);
  }

  @Get('user/:username')
  getUser(@Param('username') username: string) {
    return this.chatService.getUserByUsername(username);
  }

  @Post('room')
  @UseGuards(AuthGuard)
  createRoom(
    @User('userId') userId: string,
    @Body() createRoomDto: CreateRoomDto,
  ) {
    return this.chatService.createRoom(userId, createRoomDto);
  }

  @Get('room/:roomId/messages')
  @UseGuards(AuthGuard)
  getRoomMessages(
    @User('userId') userId: string,
    @Param('roomId', new ParseUUIDPipe()) roomId: string,
    @Query('limit') limit?: string,
    @Query('before') before?: string,
  ) {
    const parsedLimit = limit ? Number.parseInt(limit, 10) : 50;
    if (!Number.isFinite(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
      throw new BadRequestException('Invalid limit');
    }

    let beforeDate: Date | undefined;
    if (before) {
      const parsed = new Date(before);
      if (Number.isNaN(parsed.getTime())) {
        throw new BadRequestException('Invalid before');
      }
      beforeDate = parsed;
    }

    return this.chatService.getRoomMessages(
      roomId,
      userId,
      parsedLimit,
      beforeDate,
    );
  }
}
