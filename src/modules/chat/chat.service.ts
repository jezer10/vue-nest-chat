import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoomMemberEntity } from './entities/room-member.entity';
import { MessageEntity } from './entities/message.entity';
import { RoomEntity } from './entities/room.entity';
import { UserEntity } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { CreateRoomDto } from './dto/create-room.dto';
const SNAKE_LOWER_REGEX = /^[a-z_][a-z0-9_]*$/;
const LOWER_ALNUM_NOLEAD_DIGIT = /^[a-z][a-z0-9]*$/;

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(RoomMemberEntity)
    private readonly roomMemberRepository: Repository<RoomMemberEntity>,
    @InjectRepository(MessageEntity)
    private readonly messageRepository: Repository<MessageEntity>,
    @InjectRepository(RoomEntity)
    private readonly roomRepository: Repository<RoomEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async createUser(createUserDto: CreateUserDto) {
    const { displayName, username } = createUserDto;

    if (!SNAKE_LOWER_REGEX.test(username)) {
      throw new BadRequestException('Nombre de usuario invalido');
    }

    const existingUser = await this.userRepository.findOneBy({ username });
    if (existingUser) {
      return {
        existing: true,
        user: existingUser,
      };
    }

    const newUser = this.userRepository.create({
      username,
      displayName,
    });
    const savedUser = await this.userRepository.save(newUser);

    return {
      existing: false,
      user: savedUser,
    };
  }

  async getUserByUsername(username: string) {
    const user = await this.userRepository.findOneBy({ username });
    if (!user) {
      throw new NotFoundException();
    }
    return user;
  }

  async assertMember(roomId: string, userId: string): Promise<void> {
    const isMember = await this.roomMemberRepository.exists({
      where: { roomId, userId },
    });

    if (!isMember) {
      throw new Error('User is not a member of the room');
    }
  }

  async ensureMember(roomId: string, userId: string): Promise<void> {
    const isMember = await this.roomMemberRepository.exists({
      where: { roomId, userId },
    });

    if (isMember) {
      return;
    }

    const member = this.roomMemberRepository.create({ roomId, userId });
    await this.roomMemberRepository.save(member);
  }

  async assertUser(userId: string) {
    return await this.userRepository.exists({
      where: {
        id: userId,
      },
    });
  }

  async getRoomCodeById(roomId: string): Promise<string> {
    const room = await this.roomRepository.findOne({
      where: { id: roomId },
      select: ['code'],
    });

    if (!room) {
      throw new Error('Room not found');
    }

    return room.code;
  }

  async getRoomIdByCode(code: string): Promise<string> {
    const room = await this.roomRepository.findOne({
      where: { code },
      select: ['id'],
    });
    if (!room) {
      throw new Error('Room not found');
    }
    return room.id;
  }

  async createMessage(
    roomId: string,
    userId: string,
    content: string,
  ): Promise<MessageEntity> {
    await this.assertMember(roomId, userId);

    const message = this.messageRepository.create({ roomId, content, userId });
    return this.messageRepository.save(message);
  }

  async createRoom(userId: string, createRoomDto: CreateRoomDto) {
    const { code, name } = createRoomDto;

    const room = await this.roomRepository.findOne({
      where: { code },
      loadEagerRelations: true,
    });
    if (room) {
      return room;
    }

    if (!LOWER_ALNUM_NOLEAD_DIGIT.test(code)) {
      throw new BadRequestException();
    }

    const newRoom = this.roomRepository.create({
      code,
      name,
      admin: { id: userId },
    });

    const createdRoom = await this.roomRepository.save(newRoom, {});
    return createdRoom;
  }

  async getRoomMessages(
    roomId: string,
    userId: string,
    limit: number,
    before?: Date,
  ) {
    await this.assertMember(roomId, userId);

    const query = this.messageRepository
      .createQueryBuilder('message')
      .where('message.roomId = :roomId', { roomId })
      .orderBy('message.createdAt', 'DESC')
      .take(limit);

    if (before) {
      query.andWhere('message.createdAt < :before', { before });
    }

    return query.getMany();
  }
}
