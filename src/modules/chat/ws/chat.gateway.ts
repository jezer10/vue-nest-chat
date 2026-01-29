import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
} from '@nestjs/websockets';
import {} from '@nestjs/platform-socket.io';
import { ChatService } from '../chat.service';
import { Server, Socket } from 'socket.io';
import { ChatEvents } from '../chat.events';
import { SendMessageDto } from '../dto/send-message.dto';
import { JoinRoomDto } from '../dto/join-room.dto';

@WebSocketGateway({
  namespace: 'chat',
  cors: {
    origin: true,
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  constructor(private readonly chatService: ChatService) {}

  async handleConnection(client: Socket, ...args: any[]) {
    const userId = client.handshake.auth.userId as string | undefined;

    if (!userId) {
      client.disconnect(true);
      return;
    }

    if (!(await this.chatService.assertUser(userId))) {
      client.disconnect(true);
      return;
    }

    // “persistes” el userId en el socket
    client.data.userId = userId;
  }

  @SubscribeMessage(ChatEvents.JOIN)
  async join(
    @ConnectedSocket() client: Socket,
    @MessageBody() dto: JoinRoomDto,
  ) {
    const userId = client.handshake.auth.userId;

    const roomId = await this.chatService.getRoomIdByCode(dto.code);

    await this.chatService.ensureMember(roomId, userId);

    client.join(roomId);
    return { ok: true, roomId };
  }

  @SubscribeMessage(ChatEvents.SEND)
  async handleSend(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: SendMessageDto,
  ) {
    const userId = client.handshake.auth.userId;
    const msg = await this.chatService.createMessage(
      data.roomId,
      userId,
      data.content,
    );
    this.server.to(data.roomId).emit(ChatEvents.NEW, msg);
  }
}
