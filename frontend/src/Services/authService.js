import API from "../api/axios";

// Register User
export const registerUser = async (userData) => {
  try {
    const { data } = await API.post("/auth/register", userData);
    return data;
  } catch (error) {
    throw error.response?.data || { message: "Registration failed" };
  }
};

// Login User
export const loginUser = async (userData) => {
  try {
    const { data } = await API.post("/auth/login", userData);

    // Save token and user
    if (data.token) {
      localStorage.setItem("token", data.token);
    }

    if (data.user) {
      localStorage.setItem("user", JSON.stringify(data.user));
    }

    return data;
  } catch (error) {
    throw error.response?.data || { message: "Login failed" };
  }
};

// Forgot Password
export const forgotPassword = async (email) => {
  try {
    const { data } = await API.post("/auth/forgot-password", { email });
    return data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to send OTP" };
  }
};

// Verify OTP
export const verifyOTP = async (email, otp) => {
  try {
    const { data } = await API.post("/auth/verify-otp", {
      email,
      otp,
    });

    return data;
  } catch (error) {
    throw error.response?.data || { message: "OTP verification failed" };
  }
};

// Reset Password using Email
export const resetPassword = async (email, newPassword) => {
  try {
    const { data } = await API.post("/auth/reset-password", {
      email,
      newPassword,
    });

    return data;
  } catch (error) {
    throw error.response?.data || { message: "Password reset failed" };
  }
};

// Reset Password using Token (Email Link)
export const resetPasswordWithToken = async (token, newPassword) => {
  try {
    const { data } = await API.post("/auth/reset-password", {
      token,
      newPassword,
    });

    return data;
  } catch (error) {
    throw error.response?.data || { message: "Password reset failed" };
  }
};

// Logout
export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};