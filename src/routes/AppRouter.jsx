import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate} from 'react-router-dom';

import LoginPage from "../pages/LoginPage";
import DashboardPage from "../pages/DashboardPage"
import Layout from "../components/Layout";
import AccountPage from "../pages/AccountPage";
import EventListPage from "../pages/EventListPage";
import CreateEventPage from "../pages/CreateEventPage";

const IS_DEV_MODE = false;
const AUTH_KEY = 'authToken';

const PrivateRoute = ({children}) => {

    if (IS_DEV_MODE){
        return children;
    }

    const isAuthenticated = localStorage.getItem(AUTH_KEY);
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />; 
    }

    return children;
};

const AppRouter = () => {
    return (
        <Router>
            <Routes>

                <Route path="/login" element= {<LoginPage/>} />

                <Route path= "/dashboard" element={<PrivateRoute> <Layout/> </PrivateRoute>}>
                    
                    <Route index element={<EventListPage />}/>
                    <Route path="eventos" element={<EventListPage />}/>
                    <Route path="cuenta" element={<AccountPage />}/>
                    <Route path="crear-evento" element={<CreateEventPage/>}/>
                </Route>

                <Route path="*" element={<Navigate to = "/login"/>} />
            </Routes>
        </Router>
    );
};

export default AppRouter;