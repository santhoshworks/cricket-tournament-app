import { io, Socket } from 'socket.io-client';

class WebSocketService {
  private socket: Socket | null = null;
  private connected: boolean = false;

  connect(url: string, token?: string) {
    if (this.socket?.connected) {
      console.log('[WebSocket] Already connected');
      return;
    }

    this.socket = io(url, {
      auth: {
        token,
      },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('[WebSocket] Connected');
      this.connected = true;
    });

    this.socket.on('disconnect', () => {
      console.log('[WebSocket] Disconnected');
      this.connected = false;
    });

    this.socket.on('error', (error) => {
      console.error('[WebSocket] Error:', error);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
    }
  }

  // Join a match room for live updates
  joinMatch(matchId: string) {
    if (!this.socket) return;
    this.socket.emit('join:match', matchId);
  }

  // Leave a match room
  leaveMatch(matchId: string) {
    if (!this.socket) return;
    this.socket.emit('leave:match', matchId);
  }

  // Subscribe to match updates
  onMatchUpdate(callback: (data: any) => void) {
    if (!this.socket) return;
    this.socket.on('match:update', callback);
  }

  // Subscribe to score updates
  onScoreUpdate(callback: (data: any) => void) {
    if (!this.socket) return;
    this.socket.on('score:update', callback);
  }

  // Subscribe to wicket events
  onWicket(callback: (data: any) => void) {
    if (!this.socket) return;
    this.socket.on('wicket', callback);
  }

  // Unsubscribe from events
  off(event: string, callback?: (data: any) => void) {
    if (!this.socket) return;
    this.socket.off(event, callback);
  }

  // Check connection status
  isConnected(): boolean {
    return this.connected && this.socket?.connected === true;
  }

  // Get socket instance (for custom events)
  getSocket(): Socket | null {
    return this.socket;
  }
}

export const websocketService = new WebSocketService();
