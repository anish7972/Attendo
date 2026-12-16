import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import AppRoutes from './routes/AppRoutes';

function App() {
    return (
        <AuthProvider>
            <Router>
                <AppRoutes />
            </Router>
            <ToastContainer position="bottom-right" autoClose={3000} />
        </AuthProvider>
    );
}

export default App;
