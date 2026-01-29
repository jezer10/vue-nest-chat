import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { RoomEntity } from './room.entity';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @Column({ type: 'varchar', length: 20, unique: true })
  username: string;
  //   @Column({ type: 'varchar', length: 100 })
  //   password: string;
  @Column({ type: 'varchar', length: 20 })
  displayName: string;

  @OneToMany(() => RoomEntity, (r) => r.admin, {})
  rooms: RoomEntity[];
}
