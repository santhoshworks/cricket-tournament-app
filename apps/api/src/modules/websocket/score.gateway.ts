import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

interface ScoreUpdate {
  matchId: string;
  inningsId: string;
  inningsNumber: number;
  totalRuns: number;
  wickets: number;
  overs: number;
  currentBatsmen: {
    striker: { id: string; name: string; runs: number; balls: number };
    nonStriker: { id: string; name: string; runs: number; balls: number };
  };
  currentBowler: { id: string; name: string; overs: number; runs: number; wickets: number };
  lastBall?: {
    runs: number;
    extras?: string;
    isWicket: boolean;
    commentary?: string;
  };
  target?: number;
  requiredRunRate?: number;
  currentRunRate?: number;
}

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/scoring',
})
export class ScoreGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ScoreGateway.name);
  private matchSubscriptions: Map<string, Set<string>> = new Map();

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    // Remove client from all match subscriptions
    this.matchSubscriptions.forEach((clients, matchId) => {
      clients.delete(client.id);
      if (clients.size === 0) {
        this.matchSubscriptions.delete(matchId);
      }
    });
  }

  @SubscribeMessage('subscribe:match')
  handleSubscribeMatch(
    @ConnectedSocket() client: Socket,
    @MessageBody() matchId: string,
  ) {
    client.join(`match:${matchId}`);

    if (!this.matchSubscriptions.has(matchId)) {
      this.matchSubscriptions.set(matchId, new Set());
    }
    this.matchSubscriptions.get(matchId)!.add(client.id);

    this.logger.log(`Client ${client.id} subscribed to match ${matchId}`);
    return { event: 'subscribed', matchId };
  }

  @SubscribeMessage('unsubscribe:match')
  handleUnsubscribeMatch(
    @ConnectedSocket() client: Socket,
    @MessageBody() matchId: string,
  ) {
    client.leave(`match:${matchId}`);

    const clients = this.matchSubscriptions.get(matchId);
    if (clients) {
      clients.delete(client.id);
      if (clients.size === 0) {
        this.matchSubscriptions.delete(matchId);
      }
    }

    this.logger.log(`Client ${client.id} unsubscribed from match ${matchId}`);
    return { event: 'unsubscribed', matchId };
  }

  // Called by ScoringService after recording a ball
  broadcastScoreUpdate(matchId: string, update: ScoreUpdate) {
    this.server.to(`match:${matchId}`).emit('score:update', update);
    this.logger.debug(`Broadcast score update for match ${matchId}`);
  }

  // Called when a wicket falls
  broadcastWicket(matchId: string, wicketDetails: any) {
    this.server.to(`match:${matchId}`).emit('score:wicket', wicketDetails);
  }

  // Called at end of over
  broadcastOverEnd(matchId: string, overSummary: any) {
    this.server.to(`match:${matchId}`).emit('score:over-end', overSummary);
  }

  // Called at end of innings
  broadcastInningsEnd(matchId: string, inningsSummary: any) {
    this.server.to(`match:${matchId}`).emit('score:innings-end', inningsSummary);
  }

  // Called when match ends
  broadcastMatchEnd(matchId: string, matchResult: any) {
    this.server.to(`match:${matchId}`).emit('score:match-end', matchResult);
  }

  // Get count of clients watching a match
  getMatchViewerCount(matchId: string): number {
    return this.matchSubscriptions.get(matchId)?.size || 0;
  }
}
