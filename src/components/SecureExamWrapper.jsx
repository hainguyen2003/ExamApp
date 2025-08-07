import React, { useEffect } from "react";


const SecureExamWrapper = ({ children }) => {
  useEffect(() => {
    // Chặn chuột phải
    const handleContextMenu = (e) => e.preventDefault();

    // Chặn copy, inspect
    const handleKeyDown = (e) => {
      if (
        (e.ctrlKey &&
          (e.key.toLowerCase() === "c" || e.key.toLowerCase() === "u")) || // Ctrl+C, Ctrl+U
        (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "i") || // Ctrl+Shift+I
        e.key === "F12" // F12
      ) {
        e.preventDefault();
        e.stopPropagation();
        console.warn("🚫 Phím tắt bị chặn:", e.key);
      }
    };

    // Chặn PrintScreen
    const handleKeyUp = (e) => {
      if (e.key === "PrintScreen") {
        alert("🚫 Không được chụp màn hình trong khi thi.");
        document.body.style.filter = "blur(8px)";
        setTimeout(() => {
          document.body.style.filter = "none";
        }, 3000);
      }
    };

    // Chặn bôi đen 
    const preventSelectStart = (e) => e.preventDefault();
    const preventDragStart = (e) => e.preventDefault();

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    document.addEventListener("selectstart", preventSelectStart);
    document.addEventListener("dragstart", preventDragStart);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      document.removeEventListener("selectstart", preventSelectStart);
      document.removeEventListener("dragstart", preventDragStart);
    };
  }, []);

  return (
    <div
      style={{
        userSelect: "none",
        WebkitUserSelect: "none",
        msUserSelect: "none",
      }}
    >
      {children}
    </div>
  );
};

export default SecureExamWrapper;
