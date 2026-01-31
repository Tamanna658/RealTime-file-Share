module.exports = [
"[externals]/react/jsx-dev-runtime [external] (react/jsx-dev-runtime, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("react/jsx-dev-runtime", () => require("react/jsx-dev-runtime"));

module.exports = mod;
}),
"[project]/Documents/RealTime-file-Share/pages/index.js [ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "default",
    ()=>Home
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/react/jsx-dev-runtime [external] (react/jsx-dev-runtime, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/react [external] (react, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$socket$2e$io$2d$client__$5b$external$5d$__$28$socket$2e$io$2d$client$2c$__esm_import$2c$__$5b$project$5d2f$Documents$2f$RealTime$2d$file$2d$Share$2f$node_modules$2f$socket$2e$io$2d$client$29$__ = __turbopack_context__.i("[externals]/socket.io-client [external] (socket.io-client, esm_import, [project]/Documents/RealTime-file-Share/node_modules/socket.io-client)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$externals$5d2f$socket$2e$io$2d$client__$5b$external$5d$__$28$socket$2e$io$2d$client$2c$__esm_import$2c$__$5b$project$5d2f$Documents$2f$RealTime$2d$file$2d$Share$2f$node_modules$2f$socket$2e$io$2d$client$29$__
]);
[__TURBOPACK__imported__module__$5b$externals$5d2f$socket$2e$io$2d$client__$5b$external$5d$__$28$socket$2e$io$2d$client$2c$__esm_import$2c$__$5b$project$5d2f$Documents$2f$RealTime$2d$file$2d$Share$2f$node_modules$2f$socket$2e$io$2d$client$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
function Home() {
    const [roomId, setRoomId] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])("");
    const [status, setStatus] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])("Not connected");
    const [logs, setLogs] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])([]);
    const [file, setFile] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])(null);
    const socketRef = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useRef"])(null);
    const pcRef = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useRef"])(null);
    const channelRef = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useRef"])(null);
    const myIdRef = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useRef"])(null);
    const peerIdRef = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useRef"])(null);
    // For receiving file chunks
    const recvBuffersRef = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useRef"])([]);
    const recvMetaRef = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useRef"])(null);
    async function loadLogs() {
        const res = await fetch("/api/logs");
        const data = await res.json();
        setLogs(data.logs || []);
    }
    (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useEffect"])(()=>{
        loadLogs();
    }, []);
    function createPeerConnection() {
        const pc = new RTCPeerConnection({
            iceServers: [
                {
                    urls: "stun:stun.l.google.com:19302"
                }
            ]
        });
        pc.onicecandidate = (event)=>{
            if (event.candidate && socketRef.current) {
                socketRef.current.emit("ice-candidate", {
                    roomId,
                    candidate: event.candidate
                });
            }
        };
        pc.ondatachannel = (event)=>{
            channelRef.current = event.channel;
            setupChannel(event.channel);
        };
        return pc;
    }
    function setupChannel(channel) {
        channel.onopen = ()=>setStatus("Connected ✅ (ready to send file)");
        channel.onclose = ()=>setStatus("Channel closed");
        channel.onerror = ()=>setStatus("Channel error");
        channel.onmessage = (event)=>{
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
        const socket = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$socket$2e$io$2d$client__$5b$external$5d$__$28$socket$2e$io$2d$client$2c$__esm_import$2c$__$5b$project$5d2f$Documents$2f$RealTime$2d$file$2d$Share$2f$node_modules$2f$socket$2e$io$2d$client$29$__["default"])();
        socketRef.current = socket;
        socket.on("connect", ()=>{
            myIdRef.current = socket.id;
            setStatus("Socket connected. Joining room...");
            socket.emit("join-room", {
                roomId
            });
        });
        // If another person joins, we create offer (caller)
        socket.on("peer-joined", async ({ peerId })=>{
            peerIdRef.current = peerId;
            setStatus("Peer joined. Creating offer...");
            const pc = createPeerConnection();
            pcRef.current = pc;
            const channel = pc.createDataChannel("file");
            channelRef.current = channel;
            setupChannel(channel);
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            socket.emit("offer", {
                roomId,
                offer
            });
        });
        // If we receive offer, we answer (receiver)
        socket.on("offer", async ({ offer, from })=>{
            peerIdRef.current = from;
            setStatus("Offer received. Creating answer...");
            const pc = createPeerConnection();
            pcRef.current = pc;
            await pc.setRemoteDescription(offer);
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            socket.emit("answer", {
                roomId,
                answer
            });
        });
        socket.on("answer", async ({ answer })=>{
            setStatus("Answer received. Connecting...");
            await pcRef.current.setRemoteDescription(answer);
        });
        socket.on("ice-candidate", async ({ candidate })=>{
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
        channel.send(JSON.stringify({
            type: "meta",
            fileName: file.name,
            fileSize: file.size
        }));
        const chunkSize = 16 * 1024;
        let offset = 0;
        while(offset < file.size){
            const slice = file.slice(offset, offset + chunkSize);
            const buf = await slice.arrayBuffer();
            channel.send(buf);
            offset += chunkSize;
            if (channel.bufferedAmount > 5 * 1024 * 1024) {
                await new Promise((r)=>setTimeout(r, 50));
            }
        }
        channel.send(JSON.stringify({
            type: "done"
        }));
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
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
        style: {
            maxWidth: 900,
            margin: "40px auto",
            fontFamily: "Arial"
        },
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("h1", {
                children: "Real-Time File Sharing (WebRTC + Socket.io)"
            }, void 0, false, {
                fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                lineNumber: 190,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                style: {
                    padding: 16,
                    border: "1px solid #ddd",
                    borderRadius: 10
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("p", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("b", {
                                children: "Status:"
                            }, void 0, false, {
                                fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                                lineNumber: 193,
                                columnNumber: 12
                            }, this),
                            " ",
                            status
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                        lineNumber: 193,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                        style: {
                            display: "flex",
                            gap: 8
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("input", {
                                value: roomId,
                                onChange: (e)=>setRoomId(e.target.value),
                                placeholder: "Room ID (same on both browsers)",
                                style: {
                                    flex: 1,
                                    padding: 10
                                }
                            }, void 0, false, {
                                fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                                lineNumber: 196,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("button", {
                                onClick: connect,
                                style: {
                                    padding: "10px 14px"
                                },
                                children: "Connect"
                            }, void 0, false, {
                                fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                                lineNumber: 202,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                        lineNumber: 195,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                        style: {
                            marginTop: 12
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("input", {
                                type: "file",
                                onChange: (e)=>setFile(e.target.files[0])
                            }, void 0, false, {
                                fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                                lineNumber: 206,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("button", {
                                onClick: sendFile,
                                style: {
                                    marginLeft: 10,
                                    padding: "8px 12px"
                                },
                                children: "Send File"
                            }, void 0, false, {
                                fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                                lineNumber: 207,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                        lineNumber: 205,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                lineNumber: 192,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("h2", {
                style: {
                    marginTop: 24
                },
                children: "Transfer Logs (MongoDB)"
            }, void 0, false, {
                fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                lineNumber: 213,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                style: {
                    border: "1px solid #ddd",
                    borderRadius: 10,
                    padding: 12
                },
                children: logs.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("p", {
                    children: "No logs yet."
                }, void 0, false, {
                    fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                    lineNumber: 216,
                    columnNumber: 11
                }, this) : logs.map((l)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                        style: {
                            borderBottom: "1px solid #eee",
                            padding: 10
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("b", {
                                        children: l.fileName
                                    }, void 0, false, {
                                        fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                                        lineNumber: 220,
                                        columnNumber: 20
                                    }, this),
                                    " (",
                                    l.fileSize,
                                    " bytes)"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                                lineNumber: 220,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                children: [
                                    "Room: ",
                                    l.roomId
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                                lineNumber: 221,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                                style: {
                                    fontSize: 12,
                                    opacity: 0.7
                                },
                                children: new Date(l.createdAt).toLocaleString()
                            }, void 0, false, {
                                fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                                lineNumber: 222,
                                columnNumber: 15
                            }, this)
                        ]
                    }, l._id, true, {
                        fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                        lineNumber: 219,
                        columnNumber: 13
                    }, this))
            }, void 0, false, {
                fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                lineNumber: 214,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("p", {
                style: {
                    marginTop: 12,
                    fontSize: 12,
                    opacity: 0.7
                },
                children: "Tip: Open the app in Chrome + Edge and use the same Room ID."
            }, void 0, false, {
                fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
                lineNumber: 230,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Documents/RealTime-file-Share/pages/index.js",
        lineNumber: 189,
        columnNumber: 5
    }, this);
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__d65cadc9._.js.map