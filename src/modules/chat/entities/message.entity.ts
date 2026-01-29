import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { RoomEntity } from './room.entity';

@Entity('messages')
@Index(['roomId', 'createdAt'])
export class MessageEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  roomId: string;
  @Column({ type: 'uuid' })
  userId: string;
  @Column({ type: 'varchar', length: 255 })
  content: string;

  @ManyToOne(() => RoomEntity, (r) => r.messages, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'roomId' })
  room: RoomEntity;

  @CreateDateColumn()
  createdAt: Date;
}
