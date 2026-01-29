import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { RoomMemberEntity } from './room-member.entity';
import { MessageEntity } from './message.entity';
import { UserEntity } from './user.entity';

@Entity('rooms')
export class RoomEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @Column({ type: 'varchar', length: 20 })
  name: string;
  @Column({ type: 'varchar', length: 20, unique: true })
  code: string;

  @OneToMany(() => RoomMemberEntity, (rm) => rm.room)
  members: RoomMemberEntity[];

  @OneToMany(() => MessageEntity, (m) => m.room)
  messages: MessageEntity[];

  @ManyToOne(() => UserEntity, (u) => u.rooms, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({
    name: 'createdBy',
  })
  admin: UserEntity;
}
