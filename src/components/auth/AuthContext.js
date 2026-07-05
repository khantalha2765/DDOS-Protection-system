import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  
    const register = async (email, password) => {
  try {
    const response = await axios.post(
      "http://localhost:5000/api/register",
      { email, password }
    );

    console.log("Register Success:", response.data);

    localStorage.setItem("user", JSON.stringify({ email }));
    setUser({ email });

    navigate("/verify-email");

    return { success: true };
  } catch (error) {
    console.error("Register Error:", error);
    console.error("Response:", error.response?.data);

    return {
      success: false,
      message:
        error.response?.data?.message ||
        error.message ||
        "Registration failed",
    };
  }
};


  const verifyEmail = async (otp) => {
    try {
      // Simulate OTP verification
      await axios.post('http://localhost:5000/api/verify-email', { otp });
      navigate('/dashboard');
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Verification failed' };
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post('http://localhost:5000/api/login', {
        email,
        password
      });
      
      localStorage.setItem('user', JSON.stringify({ email }));
      localStorage.setItem('token', response.data.token);
      setUser({ email });
      navigate('/dashboard');
      
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Login failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider
  value={{
    user,
    loading,
    isAuthenticated: !!user,
    register,
    login,
    logout,
    verifyEmail,
  }}
>
      {!loading && children}
    </AuthContext.Provider>
  );
};