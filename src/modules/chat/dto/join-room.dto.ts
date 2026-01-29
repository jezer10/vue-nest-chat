import { IsNotEmpty, IsUUID, MaxLength } from 'class-validator';

export class JoinRoomDto {
  @IsNotEmpty()
  @MaxLength(20)
  code: string;
}
