import React from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ToastRoot = () => (
  <ToastContainer
    position="top-right"
    autoClose={3000}
    newestOnTop
    pauseOnFocusLoss
    pauseOnHover
    draggable
    closeOnClick
    theme="dark"
  />
);

export default ToastRoot;
