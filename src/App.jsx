import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./auth/ProtectedRoute";
import CatalogProvider from "./components/CatalogProvider";
import Home from "./pages/Home";
import Explore from "./pages/Explore";
import Category from "./pages/Category";
import World from "./pages/World";
import Learn from "./pages/Learn";
import Contact from "./pages/Contact";
import Password from "./pages/Password";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route element={<ProtectedRoute />}>
          <Route path="explore" element={<CatalogProvider />}>
            <Route index element={<Explore />} />
            <Route path=":categoryId" element={<Category />} />
            <Route path=":categoryId/:objectId" element={<World />} />
          </Route>
          <Route path="learn" element={<Learn />} />
          <Route path="contact" element={<Contact />} />
          <Route path="password" element={<Password />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}
