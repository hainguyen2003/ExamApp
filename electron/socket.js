import { io } from "socket.io-client";

// CMD/Terminal → gõ: `ipconfig` (Windows) hoặc `ifconfig` (Linux/macOS)
//  "IPv4 Address",: 192.168.1.100
const SERVER_IP = "192.168.100.119";

//  Kết nối với server socket.io của giáo viên
const socket = io(`http://${SERVER_IP}:3000`, {
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
  timeout: 5000,
});

//  Kết nối thành công
socket.on("connect", () => {
  console.log("✅ [SOCKET] Đã kết nối đến server:", socket.id);
});

//  Mất kết nối
socket.on("disconnect", (reason) => {
  console.warn("⚠️ [SOCKET] Mất kết nối:", reason);
});

//  Lỗi kết nối
socket.on("connect_error", (error) => {
  console.error(" [SOCKET] Lỗi kết nối:", error.message);
});

/**
 * Gửi mã sinh viên sau khi login thành công
 * @param {string} studentId
 */
export const registerStudent = (studentId) => {
  if (!studentId) return;
  socket.emit("register", studentId);
  console.log(` [SOCKET] Gửi register(${studentId})`);
};

export default socket;
