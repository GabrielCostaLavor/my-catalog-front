import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { DashboardLayout } from "./components/DashboardLayout";
import { AdminLayout } from "./components/AdminLayout";
import LoginAdmin from "./pages/LoginAdmin";
import SelectWorkspace from "./pages/SelectWorkspace";
import AdminCompanies from "./pages/admin/companies";
import AdminCompanyDetails from "./pages/admin/companies/details";
import AdminCatalogList, { AdminCatalogOverview } from "./pages/admin/catalog";
import { BaseContextProvider } from "./shared/contexts/base-context";
import { CompanyProvider } from "./shared/contexts/company-context";
import Analytics from "./pages/Analytics";
import Users from "./pages/dashboard/users";
import Categories from "./pages/dashboard/category";
import AddCategory from "./pages/dashboard/category/new";
import EditCategory from "./pages/dashboard/category/edit";
import Products from "./pages/dashboard/products";
import AddProduct from "./pages/dashboard/products/new";
import EditProduct from "./pages/dashboard/products/edit";
import Models from "./pages/dashboard/models";
import AddModel from "./pages/dashboard/models/new";
import EditModel from "./pages/dashboard/models/edit";
import SalesDetail from "./pages/dashboard/sales/detail";
import Brands from "./pages/dashboard/brands";
import AddBrand from "./pages/dashboard/brands/new";
import EditBrand from "./pages/dashboard/brands/edit";
import Tags from "./pages/dashboard/tags";
import AddTag from "./pages/dashboard/tags/new";
import EditTag from "./pages/dashboard/tags/edit";
import Characteristics from "./pages/dashboard/characteristics";
import AddCharacteristic from "./pages/dashboard/characteristics/new";
import EditCharacteristic from "./pages/dashboard/characteristics/edit";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import ClientsPage from "./pages/dashboard/clients";
import ClientRequestsPage from "./pages/dashboard/clients/requests";
import SalesPage from "./pages/dashboard/sales";
import AboutUs from "./pages/AboutUs";
import { initFacebookPixelFromApi } from "./lib/fbm";

// Animamoto Hub pages
import Index from "./pages/Index";
import Vehicles from "./pages/Vehicles";
import VehicleDetails from "./pages/VehicleDetails";
import About from "./pages/About";
import GoogleTagManager from "./pages/GoogleTagManager";
import { initGoogleTagManagerFromApi } from "./lib/gtm";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    initGoogleTagManagerFromApi();
    initFacebookPixelFromApi();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <CompanyProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<Analytics />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="categories" element={<Categories />}></Route>
                <Route path="categories/add" element={<AddCategory />} />
                <Route path="categories/edit/:id" element={<EditCategory />} />
                <Route path="products" element={<Products />} />
                <Route path="products/add" element={<AddProduct />} />
                <Route path="products/edit/:id" element={<EditProduct />} />
                <Route path="sales/:id" element={<SalesDetail />} />
                <Route path="models" element={<Models />} />
                <Route path="models/add" element={<AddModel />} />
                <Route path="models/edit/:id" element={<EditModel />} />
                <Route path="brands" element={<Brands />} />
                <Route path="brands/add" element={<AddBrand />} />
                <Route path="brands/edit/:id" element={<EditBrand />} />
                <Route path="tags" element={<Tags />} />
                <Route path="tags/add" element={<AddTag />} />
                <Route path="tags/edit/:id" element={<EditTag />} />
                <Route path="characteristics" element={<Characteristics />} />
                <Route path="characteristics/add" element={<AddCharacteristic />} />
                <Route path="characteristics/edit/:id" element={<EditCharacteristic />} />
                <Route path="clients" element={<ClientsPage />} />
                <Route path="clients/requests" element={<ClientRequestsPage />} />
                <Route path="sales" element={<SalesPage />} />
                <Route path="users" element={<Users />} />
                <Route path="settings" element={<Settings />} />
                <Route path="*" element={<NotFound />} />
              </Route>
              <Route
                path="/login"
                element={
                  <BaseContextProvider>
                    <Login />
                  </BaseContextProvider>
                }
              />
              <Route path="/login-admin" element={<LoginAdmin />} />
              <Route path="/select-workspace" element={<SelectWorkspace />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="/admin/dashboard/companies" replace />} />
                <Route path="dashboard">
                  <Route index element={<Navigate to="/admin/dashboard/companies" replace />} />
                  <Route path="companies" element={<AdminCompanies />} />
                  <Route path="companies/:companyId" element={<AdminCompanyDetails />} />
                  <Route path="catalog" element={<AdminCatalogOverview />} />
                  <Route path="catalog/:resource" element={<AdminCatalogList />} />
                </Route>
              </Route>
              <Route path="/" element={<Index />} />
              <Route path="/vehicles" element={<Vehicles />} />
              <Route path="/vehicles/:id" element={<VehicleDetails />} />
              <Route path="/aboutus" element={<AboutUs />} />
              <Route path="/google-tag-manager" element={<GoogleTagManager />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </CompanyProvider>
    </QueryClientProvider>
  );
};

export default App;
