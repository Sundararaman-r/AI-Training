import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "./App";
import Home from "./pages/Home";
import Models from "./pages/Models";
import Playground from "./pages/Playground";
import Recommender from "./pages/Recommender";
import Chatbot from "./pages/Chatbot";
import Knowledge from "./pages/Knowledge";
import ArticlePage from "./pages/ArticlePage";
import "./styles.css";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: "knowledge", element: <Knowledge /> },
      { path: "knowledge/:slug", element: <ArticlePage /> },
      { path: "models", element: <Models /> },
      { path: "playground", element: <Playground /> },
      { path: "recommender", element: <Recommender /> },
      { path: "chatbot", element: <Chatbot /> },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
