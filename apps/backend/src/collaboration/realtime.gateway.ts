import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, Injectable } from '@nestjs/common';

export interface PresencePayload {
  userId: string;
  userName: string;
  workspaceId: string;
  projectId?: string;
  activePath?: string;
}

@Injectable()
@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/realtime',
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(RealtimeGateway.name);
  private activePresences = new Map<string, PresencePayload>(); // socketId -> presence

  handleConnection(client: Socket) {
    const workspaceId = client.handshake.query.workspaceId as string;
    const userId = client.handshake.query.userId as string;

    if (workspaceId) {
      client.join(`workspace:${workspaceId}`);
      this.logger.log(`Client ${client.id} joined workspace room: workspace:${workspaceId} (User: ${userId || 'anonymous'})`);
    } else {
      this.logger.log(`Client ${client.id} connected without initial workspace room`);
    }
    if (userId) {
      client.join(`user:${userId}`);
    }
  }

  handleDisconnect(client: Socket) {
    const presence = this.activePresences.get(client.id);
    if (presence) {
      this.activePresences.delete(client.id);
      this.server.to(`workspace:${presence.workspaceId}`).emit('presence:leave', {
        userId: presence.userId,
        socketId: client.id,
      });
      if (presence.projectId) {
        this.server.to(`project:${presence.projectId}`).emit('presence:leave', {
          userId: presence.userId,
          socketId: client.id,
        });
      }
    }
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join:project')
  handleJoinProject(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { projectId: string; userId: string; userName: string; workspaceId: string },
  ) {
    client.join(`project:${data.projectId}`);
    const presence: PresencePayload = {
      userId: data.userId,
      userName: data.userName,
      workspaceId: data.workspaceId,
      projectId: data.projectId,
    };
    this.activePresences.set(client.id, presence);

    // Broadcast to project room
    this.server.to(`project:${data.projectId}`).emit('presence:join', presence);
    this.logger.debug(`User ${data.userName} joined project room: ${data.projectId}`);

    return { status: 'JOINED', room: `project:${data.projectId}` };
  }

  @SubscribeMessage('leave:project')
  handleLeaveProject(@ConnectedSocket() client: Socket, @MessageBody() data: { projectId: string; userId: string }) {
    client.leave(`project:${data.projectId}`);
    this.server.to(`project:${data.projectId}`).emit('presence:leave', { userId: data.userId, socketId: client.id });
    return { status: 'LEFT', room: `project:${data.projectId}` };
  }

  @SubscribeMessage('join:channel')
  handleJoinChannel(@ConnectedSocket() client: Socket, @MessageBody() data: { channelId: string }) {
    if (data?.channelId) {
      client.join(`channel:${data.channelId}`);
    }
    return { status: 'JOINED', channelId: data?.channelId };
  }

  @SubscribeMessage('leave:channel')
  handleLeaveChannel(@ConnectedSocket() client: Socket, @MessageBody() data: { channelId: string }) {
    if (data?.channelId) {
      client.leave(`channel:${data.channelId}`);
    }
  }

  @SubscribeMessage('chat:typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { channelId: string; userId: string; userName: string; isTyping: boolean },
  ) {
    if (data?.channelId) {
      client.to(`channel:${data.channelId}`).emit('chat:typing', data);
    }
  }

  @SubscribeMessage('chat:read_receipt')
  handleReadReceipt(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { channelId: string; userId: string; lastReadAt: string },
  ) {
    if (data?.channelId && data?.userId) {
      client.to(`channel:${data.channelId}`).emit('chat:read_receipt', data);
      client.to(`user:${data.userId}`).emit('chat:read_sync', data);
    }
  }

  @SubscribeMessage('chat:sync_state')
  handleSyncState(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: string; channelId: string; muted?: boolean; archived?: boolean },
  ) {
    if (data?.userId && data?.channelId) {
      client.to(`user:${data.userId}`).emit('chat:state_synced', data);
    }
  }

  /**
   * Broadcast task mutation across workspace/project collaborators
   */
  broadcastTaskUpdate(workspaceId: string, projectId: string, event: 'task:created' | 'task:updated' | 'task:moved', payload: any) {
    if (!this.server) return;
    this.server.to(`project:${projectId}`).emit(event, payload);
    this.server.to(`workspace:${workspaceId}`).emit(event, payload);
  }

  /**
   * Broadcast deliverable review state transitions to client & internal rooms
   */
  broadcastReviewUpdate(workspaceId: string, deliverableId: string, event: 'deliverable:submitted' | 'deliverable:decision', payload: any) {
    if (!this.server) return;
    this.server.to(`workspace:${workspaceId}`).emit(event, payload);
    this.server.emit(`deliverable:${deliverableId}`, payload);
  }
}
