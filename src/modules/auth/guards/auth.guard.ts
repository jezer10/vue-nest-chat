import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { isUUID } from 'class-validator';
import { ChatService } from 'src/modules/chat/chat.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private chatService: ChatService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const userId = request?.headers?.['user-id'] as string;
    console.log({ userId });
    if (!isUUID(userId)) {
      throw new UnauthorizedException();
    }

    const exists = await this.chatService.assertUser(userId);
    if (!exists) {
      throw new UnauthorizedException();
    }

    request.userId = userId;
    return exists;
  }
}
