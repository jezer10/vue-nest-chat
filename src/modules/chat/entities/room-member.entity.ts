import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { RoomEntity } from './room.entity';

@Entity('rooms_members')
@Unique(['roomId', 'userId'])
@Index(['roomId'])
export class RoomMemberEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @Column({ type: 'uuid' })
  roomId: string;
  @Column({ type: 'uuid' })
  userId: string;
  @CreateDateColumn()
  createdAt: Date;
  @ManyToOne(() => RoomEntity, (re) => re.members, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'roomId' })
  room: RoomEntity;
}
