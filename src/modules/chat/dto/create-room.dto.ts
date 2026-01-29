import { IsNotEmpty, IsUUID, MaxLength } from 'class-validator';

export class CreateRoomDto {
  @IsNotEmpty()
  @MaxLength(20)
  name: string;
  @IsNotEmpty()
  @MaxLength(20)
  code: string;
}
