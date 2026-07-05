import React, { useState, useContext } from 'react';
import { 
  Box, 
  Typography, 
  TextField, 
  Button, 
  Paper, 
  Grid,
  Avatar,
  useTheme,
  Alert,
  CircularProgress
} from '@mui/material';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import { AuthContext } from '../../components/auth/AuthContext';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';

const VerifyEmail = () => {
  const theme = useTheme();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resent, setResent] = useState(false);
  const { verifyEmail } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (otp.length !== 6) {
      return setError("OTP must be 6 digits");
    }

    try {
      setLoading(true);
      setError('');
      const result = await verifyEmail(otp);
      
      if (!result.success) {
        setError(result.message);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      // In a real app, you would call an API to resend OTP
      setResent(true);
      setTimeout(() => setResent(false), 5000);
    } catch (err) {
      setError('Failed to resend OTP');
    }
  };

  return (
    <Grid container component="main" sx={{ height: '100vh' }}>
      <Grid
        item
        xs={false}
        sm={4}
        md={7}
        sx={{
          backgroundImage: 'url(https://source.unsplash.com/random?email)',
          backgroundRepeat: 'no-repeat',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <Grid item xs={12} sm={8} md={5} component={Paper} elevation={6} square>
        <Box
          sx={{
            my: 8,
            mx: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Avatar sx={{ m: 1, bgcolor: theme.palette.primary.main }}>
              <MarkEmailReadOutlinedIcon />
            </Avatar>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Typography component="h1" variant="h5" sx={{ mb: 1 }}>
              Verify Your Email
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
              We've sent a 6-digit code to {email || 'your email'}
            </Typography>
          </motion.div>
          
          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
                {error}
              </Alert>
            </motion.div>
          )}
          
          {resent && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Alert severity="success" sx={{ width: '100%', mb: 2 }}>
                New OTP sent successfully!
              </Alert>
            </motion.div>
          )}
          
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <TextField
                margin="normal"
                required
                fullWidth
                id="otp"
                label="6-digit OTP"
                name="otp"
                autoComplete="off"
                autoFocus
                value={otp}
                onChange={(e) => {
                  if (e.target.value.length <= 6) {
                    setOtp(e.target.value.replace(/\D/g, ''));
                  }
                }}
                inputProps={{ maxLength: 6 }}
                sx={{ mb: 2 }}
              />
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                sx={{ mt: 3, mb: 2, py: 1.5 }}
              >
                {loading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  'Verify Email'
                )}
              </Button>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <Typography variant="body2" align="center" sx={{ mt: 2 }}>
                Didn't receive the code?{' '}
                <Button 
                  variant="text" 
                  size="small" 
                  onClick={handleResendOtp}
                  disabled={resent}
                >
                  Resend OTP
                </Button>
              </Typography>
            </motion.div>
          </Box>
        </Box>
      </Grid>
    </Grid>
  );
};

export default VerifyEmail;