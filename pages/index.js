import { useRef, useState, useEffect } from "react";
import io from "socket.io-client";

export default function Home() {
  const [roomId, setRoomId] = useState("");
  const [status, setStatus] = useState("Not connected");
  const [logs, setLogs] = useState([]);
  const [file, setFile] = useState(null);

  const socketRef = useRef(null);
  const pcRef = useRef(null);
  const channelRef = useRef(null);

  const myIdRef = useRef(null);
  const peerIdRef = useRef(null);

  // For receiving file chunks
  const recvBuffersRef = useRef([]);
  const recvMetaRef = useRef(null);

  async function loadLogs() {
    const res = await fetch("/api/logs");
    const data = await res.json();
    setLogs(data.logs || []);
  }

  useEffect(() => {
    loadLogs();
  }, []);

  function createPeerConnection() {
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
    });

    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current) {
        socketRef.current.emit("ice-candidate", {
          roomId,
          candidate: event.candidate
        });
      }
    };

    pc.ondatachannel = (event) => {
      channelRef.current = event.channel;
      setupChannel(event.channel);
    };

    return pc;
  }

  function setupChannel(channel) {
    channel.onopen = () => setStatus("Connected ✅ (ready to send file)");
    channel.onclose = () => setStatus("Channel closed");
    channel.onerror = () => setStatus("Channel error");

    channel.onmessage = (event) => {
      // string messages = metadata or done
      if (typeof event.data === "string") {
        const msg = JSON.parse(event.data);

        if (msg.type === "meta") {
          recvMetaRef.current = msg;
          recvBuffersRef.current = [];
          setStatus(`Receiving ${msg.fileName}...`);
        }

        if (msg.type === "done") {
          const blob = new Blob(recvBuffersRef.current);
          const url = URL.createObjectURL(blob);

          const a = document.createElement("a");
          a.href = url;
          a.download = recvMetaRef.current.fileName;
          a.click();

          setStatus("File received ✅");
          loadLogs();
        }
        return;
      }

      // binary chunk
      recvBuffersRef.current.push(event.data);
    };
  }

  async function connect() {
    if (!roomId.trim()) {
      setStatus("Enter a room ID first");
      return;
    }

    const socket = io();
    socketRef.current = socket;

    socket.on("connect", () => {
      myIdRef.current = socket.id;
      setStatus("Socket connected. Joining room...");
      socket.emit("join-room", { roomId });
    });

    // If another person joins, we create offer (caller)
    socket.on("peer-joined", async ({ peerId }) => {
      peerIdRef.current = peerId;
      setStatus("Peer joined. Creating offer...");

      const pc = createPeerConnection();
      pcRef.current = pc;

      const channel = pc.createDataChannel("file");
      channelRef.current = channel;
      setupChannel(channel);

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      socket.emit("offer", { roomId, offer });
    });

    // If we receive offer, we answer (receiver)
    socket.on("offer", async ({ offer, from }) => {
      peerIdRef.current = from;
      setStatus("Offer received. Creating answer...");

      const pc = createPeerConnection();
      pcRef.current = pc;

      await pc.setRemoteDescription(offer);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      socket.emit("answer", { roomId, answer });
    });

    socket.on("answer", async ({ answer }) => {
      setStatus("Answer received. Connecting...");
      await pcRef.current.setRemoteDescription(answer);
    });

    socket.on("ice-candidate", async ({ candidate }) => {
      try {
        await pcRef.current.addIceCandidate(candidate);
      } catch (e) {}
    });
  }

  async function sendFile() {
    if (!file) return setStatus("Pick a file first");
    const channel = channelRef.current;
    if (!channel || channel.readyState !== "open") {
      return setStatus("Not connected yet");
    }

    setStatus("Sending file...");

    channel.send(JSON.stringify({ type: "meta", fileName: file.name, fileSize: file.size }));

    const chunkSize = 16 * 1024;
    let offset = 0;

    while (offset < file.size) {
      const slice = file.slice(offset, offset + chunkSize);
      const buf = await slice.arrayBuffer();
      channel.send(buf);
      offset += chunkSize;

      if (channel.bufferedAmount > 5 * 1024 * 1024) {
        await new Promise((r) => setTimeout(r, 50));
      }
    }

    channel.send(JSON.stringify({ type: "done" }));

    socketRef.current.emit("transfer-complete", {
      roomId,
      fileName: file.name,
      fileSize: file.size,
      senderId: myIdRef.current,
      receiverId: peerIdRef.current
    });

    setStatus("File sent ✅");
    loadLogs();
  }

  return (
    <div style={{ maxWidth: 900, margin: "40px auto", fontFamily: "Arial" }}>
      <h1>Real-Time File Sharing (WebRTC + Socket.io)</h1>

      <div style={{ padding: 16, border: "1px solid #ddd", borderRadius: 10 }}>
        <p><b>Status:</b> {status}</p>

        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            placeholder="Room ID (same on both browsers)"
            style={{ flex: 1, padding: 10 }}
          />
          <button onClick={connect} style={{ padding: "10px 14px" }}>Connect</button>
        </div>

        <div style={{ marginTop: 12 }}>
          <input type="file" onChange={(e) => setFile(e.target.files[0])} />
          <button onClick={sendFile} style={{ marginLeft: 10, padding: "8px 12px" }}>
            Send File
          </button>
        </div>
      </div>

      <h2 style={{ marginTop: 24 }}>Transfer Logs (MongoDB)</h2>
      <div style={{ border: "1px solid #ddd", borderRadius: 10, padding: 12 }}>
        {logs.length === 0 ? (
          <p>No logs yet.</p>
        ) : (
          logs.map((l) => (
            <div key={l._id} style={{ borderBottom: "1px solid #eee", padding: 10 }}>
              <div><b>{l.fileName}</b> ({l.fileSize} bytes)</div>
              <div>Room: {l.roomId}</div>
              <div style={{ fontSize: 12, opacity: 0.7 }}>
                {new Date(l.createdAt).toLocaleString()}
              </div>
            </div>
          ))
        )}
      </div>

      <p style={{ marginTop: 12, fontSize: 12, opacity: 0.7 }}>
        Tip: Open the app in Chrome + Edge and use the same Room ID.
      </p>
    </div>
  );
}
