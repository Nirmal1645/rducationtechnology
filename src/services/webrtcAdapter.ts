// WebRTC Architecture Abstraction (Ready for signaling server & ICE/TURN config)

export interface WebRTCConnectionConfig {
  roomId: string;
  localStream: MediaStream | null;
  iceServers: RTCIceServer[];
}

export class WebRTCSessionAdapter {
  private peerConnection: RTCPeerConnection | null = null;
  private localStream: MediaStream | null = null;

  public readonly iceServers: RTCIceServer[] = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ];

  async acquireLocalMedia(audio: boolean, video: boolean): Promise<MediaStream | null> {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return null;
    }
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({ audio, video });
      return this.localStream;
    } catch {
      return null;
    }
  }

  initPeerConnection(): RTCPeerConnection | null {
    if (typeof RTCPeerConnection === 'undefined') return null;
    this.peerConnection = new RTCPeerConnection({ iceServers: this.iceServers });
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        this.peerConnection?.addTrack(track, this.localStream!);
      });
    }
    return this.peerConnection;
  }

  cleanup(): void {
    this.localStream?.getTracks().forEach((t) => t.stop());
    this.localStream = null;
    this.peerConnection?.close();
    this.peerConnection = null;
  }
}
