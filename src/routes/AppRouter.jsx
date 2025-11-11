import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate} from 'react-router-dom';

import LoginPage from "../pages/LoginPage";
import DashboardPage from "../pages/DashboardPage"

const PrivateRoute = ({children}) => {
    const isAuthenticated = localStorage.getItem(authToken);
    return isAuthenticated ? children : <Navigate to= "/login"/>
};

const AppRouter = () => {
    return (
        <Router>
            <Routes>

                <Route path="/login" element= {<LoginPage/>} />

                <Route
                    path= "/dashboard"
                    element={
                        <PrivateRoute>
                            <DashboardPage/>
                        </PrivateRoute>
                    }
                />

                <Route path="*" element={<Navigate to = "/login"/>} />
            </Routes>
        </Router>
    );
};

export default AppRouter;