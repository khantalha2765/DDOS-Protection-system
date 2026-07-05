import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Paper,
  Typography,
  CircularProgress,
  TextField,
  Grid,
  Card,
  CardContent,
  Box,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Tooltip,
  Avatar,
  useTheme,
  useMediaQuery,
  Button,
  Alert,
  AlertTitle,
  Chip
} from '@mui/material';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
  Legend, 
  ResponsiveContainer,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  ZAxis
} from 'recharts';
import { format, subMinutes } from 'date-fns';
import { 
  Refresh as RefreshIcon,
  Security as SecurityIcon,
  Timeline as TimelineIcon,
  People as PeopleIcon,
  ExitToApp as LogoutIcon,
  Warning as WarningIcon,
  Notifications as NotificationsIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../components/auth/AuthContext';
import styled from '@emotion/styled';

// Machine Learning Threat Detection Simulation
const detectThreats = (trafficData) => {
  if (!Array.isArray(trafficData)) return [];
  
  return trafficData.map(entry => {
    // Simulate ML threat detection
    const packetSizeVariation = Math.random();
    const requestFrequency = Math.random();
    const ipReputation = Math.random();
    
    // Calculate threat score (0-1)
    const threatScore = (packetSizeVariation * 0.4) + (requestFrequency * 0.4) + (ipReputation * 0.2);
    
    return {
      ...entry,
      threatScore,
      isThreat: threatScore > 0.7,
      threatType: threatScore > 0.7 
        ? ['SYN Flood', 'UDP Flood', 'HTTP Flood', 'ICMP Flood', 'Slowloris'][Math.floor(Math.random() * 5)]
        : null
    };
  });
};

const AnimatedCard = styled(motion.div)`
  height: 100%;
`;

const Dashboard = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [trafficData, setTrafficData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [timeRange, setTimeRange] = useState('5');
  const [stats, setStats] = useState({
    totalPackets: 0,
    uniqueIPs: 0,
    packetsPerMinute: 0,
    threatsDetected: 0,
    blockedIPs: 0
  });
  const [refreshing, setRefreshing] = useState(false);
  const [activeThreats, setActiveThreats] = useState([]);
  const [showThreatAlert, setShowThreatAlert] = useState(false);

  const generateDemoData = () => {
    const now = new Date();
    return Array.from({ length: 20 }, (_, i) => ({
      ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
      packets: Math.floor(Math.random() * 1000),
      timestamp: subMinutes(now, i).toISOString(),
      geoData: {
        country: ['US', 'UK', 'DE', 'FR', 'CN', 'RU', 'BR', 'IN', 'JP', 'KR'][Math.floor(Math.random() * 10)],
        city: ['New York', 'London', 'Berlin', 'Paris', 'Beijing', 'Moscow', 'São Paulo', 'Mumbai', 'Tokyo', 'Seoul'][Math.floor(Math.random() * 10)]
      }
    }));
  };

  const fetchTraffic = useCallback(async () => {
    try {
      setIsLoading(true);
      setRefreshing(true);
      
      // In a real app, you would use the token from AuthContext
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/traffic', {
        params: { minutes: timeRange },
        headers: { Authorization: `Bearer ${token}` },
        timeout: 5000
      });
      
      if (!res.data) {
        throw new Error('No data received');
      }
      
      const data = Array.isArray(res.data) ? res.data : [];
      const dataWithThreats = detectThreats(data);
      setTrafficData(dataWithThreats);
      calculateStats(dataWithThreats);
      setError(null);
      
      // Check for new threats
      const newThreats = dataWithThreats.filter(item => item.isThreat);
      if (newThreats.length > 0) {
        setActiveThreats(newThreats);
        setShowThreatAlert(true);
      }
      
    } catch (err) {
      console.error('API Error:', err);
      setError(err.response?.data?.message || err.message || 'API request failed');
      
      if (process.env.NODE_ENV === 'development') {
        const demoData = generateDemoData();
        const demoDataWithThreats = detectThreats(demoData);
        setTrafficData(demoDataWithThreats);
        calculateStats(demoDataWithThreats);
      } else {
        setTrafficData([]);
      }
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [timeRange]);

  const calculateStats = (data) => {
    if (!Array.isArray(data)) {
      setStats({
        totalPackets: 0,
        uniqueIPs: 0,
        packetsPerMinute: 0,
        threatsDetected: 0,
        blockedIPs: 0
      });
      return;
    }

    const totalPackets = data.reduce((sum, entry) => sum + (entry?.packets || 0), 0);
    const uniqueIPs = new Set(data.map(entry => entry?.ip).filter(Boolean)).size;
    
    const threatsDetected = data.filter(entry => entry?.isThreat).length;
    const blockedIPs = Math.floor(threatsDetected * 0.7); // Simulate 70% blocked
    
    const now = new Date();
    const fiveMinutesAgo = subMinutes(now, 5);
    const recentData = data.filter(entry => 
      entry?.timestamp && new Date(entry.timestamp) > fiveMinutesAgo
    );
    const recentPackets = recentData.reduce((sum, entry) => sum + (entry?.packets || 0), 0);
    const packetsPerMinute = recentPackets / 5;
    
    setStats({
      totalPackets,
      uniqueIPs,
      packetsPerMinute: Math.round(packetsPerMinute),
      threatsDetected,
      blockedIPs
    });
  };

  useEffect(() => {
    fetchTraffic();
    const interval = setInterval(fetchTraffic, 15000); // Refresh every 15 seconds
    return () => clearInterval(interval);
  }, [fetchTraffic]);

  const filteredData = useMemo(() => {
    return Array.isArray(trafficData) 
      ? trafficData.filter(entry => 
          entry?.ip?.toLowerCase().includes(searchTerm.toLowerCase()))
      : [];
  }, [trafficData, searchTerm]);

  const prepareChartData = () => {
    if (!Array.isArray(trafficData)) return [];

    const now = new Date();
    const timeSlots = Array.from({ length: 6 }, (_, i) => 
      format(subMinutes(now, 5 - i), 'HH:mm')
    );
    
    const ipGroups = {};
    
    trafficData.forEach(entry => {
      if (!entry?.timestamp) return;
      
      const entryTime = new Date(entry.timestamp);
      const minutesDiff = Math.floor((now - entryTime) / (1000 * 60));
      
      if (minutesDiff >= 0 && minutesDiff < 5) {
        const timeSlot = timeSlots[minutesDiff];
        
        if (!ipGroups[entry.ip]) {
          ipGroups[entry.ip] = Array(5).fill(0);
        }
        
        ipGroups[entry.ip][minutesDiff] += entry.packets || 0;
      }
    });
    
    return timeSlots.map((time, index) => {
      const dataPoint = { time };
      
      Object.entries(ipGroups).forEach(([ip, packets]) => {
        dataPoint[ip] = packets[index];
      });
      
      return dataPoint;
    });
  };

  const chartData = prepareChartData();
  
  const topIPs = useMemo(() => {
    if (!Array.isArray(trafficData)) return [];
    
    const ipMap = {};
    trafficData.forEach(entry => {
      if (!entry.ip) return;
      if (!ipMap[entry.ip]) {
        ipMap[entry.ip] = 0;
      }
      ipMap[entry.ip] += entry.packets || 0;
    });
    
    return Object.entries(ipMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([ip, packets]) => ({ ip, packets }));
  }, [trafficData]);

  const threatScatterData = useMemo(() => {
    return trafficData
      .filter(entry => entry.threatScore !== undefined)
      .map(entry => ({
        ip: entry.ip,
        x: entry.packets,
        y: entry.threatScore * 100,
        z: entry.isThreat ? 20 : 10,
        threatType: entry.threatType
      }));
  }, [trafficData]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getThreatLevelColor = (threatScore) => {
    if (!threatScore) return theme.palette.success.main;
    if (threatScore > 0.7) return theme.palette.error.main;
    if (threatScore > 0.4) return theme.palette.warning.main;
    return theme.palette.success.main;
  };

  const getRandomColor = () => {
    const colors = [
      theme.palette.primary.main,
      theme.palette.secondary.main,
      '#4caf50',
      '#f44336',
      '#ff9800',
      '#9c27b0'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  return (
    <Box sx={{ padding: isMobile ? 2 : 3 }}>
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        mb: 3
      }}>
        <Typography variant="h4" component="h1" sx={{ 
          fontWeight: 'bold',
          background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          display: 'inline-block'
        }}>
          DDoS Shield Pro
        </Typography>
        
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography variant="subtitle1" sx={{ mr: 2 }}>
            Welcome, {user?.email}
          </Typography>
          <Tooltip title="Logout">
            <IconButton onClick={handleLogout} color="inherit">
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
      
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          <Alert severity="error" sx={{ mb: 2 }}>
            <AlertTitle>Error</AlertTitle>
            {error}
          </Alert>
        </motion.div>
      )}
      
      {showThreatAlert && activeThreats.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          <Alert 
            severity="error" 
            icon={<WarningIcon fontSize="inherit" />}
            onClose={() => setShowThreatAlert(false)}
            sx={{ mb: 2 }}
          >
            <AlertTitle>Threat Detected!</AlertTitle>
            {activeThreats.length} potential DDoS attacks detected from IPs: {' '}
            {activeThreats.slice(0, 3).map(t => t.ip).join(', ')}
            {activeThreats.length > 3 ? ' and more...' : ''}
          </Alert>
        </motion.div>
      )}
      
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {[
          { 
            title: 'Total Packets', 
            value: stats.totalPackets.toLocaleString(), 
            icon: <TimelineIcon fontSize="large" />,
            color: theme.palette.primary.main
          },
          { 
            title: 'Unique IPs', 
            value: stats.uniqueIPs.toLocaleString(), 
            icon: <PeopleIcon fontSize="large" />,
            color: theme.palette.secondary.main
          },
          { 
            title: 'Threats Detected', 
            value: stats.threatsDetected, 
            icon: <SecurityIcon fontSize="large" />,
            color: '#f44336'
          },
          { 
            title: 'Blocked IPs', 
            value: stats.blockedIPs, 
            icon: <SecurityIcon fontSize="large" />,
            color: '#ff9800'
          }
        ].map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <AnimatedCard
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card sx={{ 
                height: '100%',
                borderLeft: `4px solid ${stat.color}`,
                boxShadow: theme.shadows[3]
              }}>
                <CardContent>
                  <Box sx={{ 
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <Box>
                      <Typography color="textSecondary" gutterBottom>
                        {stat.title}
                      </Typography>
                      <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                        {stat.value}
                      </Typography>
                    </Box>
                    <Avatar sx={{ 
                      bgcolor: `${stat.color}20`,
                      color: stat.color,
                      width: 56,
                      height: 56
                    }}>
                      {stat.icon}
                    </Avatar>
                  </Box>
                </CardContent>
              </Card>
            </AnimatedCard>
          </Grid>
        ))}
      </Grid>
      
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} lg={8}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <Paper sx={{ 
              p: 2,
              borderRadius: 3,
              boxShadow: theme.shadows[2],
              height: '100%'
            }}>
              <Box sx={{ 
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2
              }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Traffic Over Time
                </Typography>
                <Tooltip title="Refresh Data">
                  <IconButton onClick={fetchTraffic} disabled={refreshing}>
                    <RefreshIcon className={refreshing ? 'spin' : ''} />
                  </IconButton>
                </Tooltip>
              </Box>
              
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                    <XAxis dataKey="time" stroke={theme.palette.text.secondary} />
                    <YAxis stroke={theme.palette.text.secondary} />
                    <ChartTooltip 
                      contentStyle={{
                        borderRadius: 8,
                        boxShadow: theme.shadows[3],
                        border: 'none'
                      }}
                    />
                    <Legend />
                    {chartData.length > 0 && Object.keys(chartData[0]).filter(key => key !== 'time').map((ip, i) => (
                      <Line
                        key={ip}
                        type="monotone"
                        dataKey={ip}
                        stroke={getRandomColor()}
                        strokeWidth={2}
                        activeDot={{ r: 8 }}
                        dot={{ r: 2 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </motion.div>
        </Grid>
        
        <Grid item xs={12} lg={4}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <Paper sx={{ 
              p: 2,
              borderRadius: 3,
              boxShadow: theme.shadows[2],
              height: '100%'
            }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                Threat Analysis
              </Typography>
              
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                    <XAxis 
                      type="number" 
                      dataKey="x" 
                      name="Packets" 
                      label={{ value: 'Packets', position: 'insideBottomRight', offset: 0 }}
                      stroke={theme.palette.text.secondary}
                    />
                    <YAxis 
                      type="number" 
                      dataKey="y" 
                      name="Threat Score" 
                      label={{ value: 'Threat Score (%)', angle: -90, position: 'insideLeft' }}
                      stroke={theme.palette.text.secondary}
                    />
                    <ZAxis type="number" dataKey="z" range={[60, 400]} />
                    <ChartTooltip 
                      formatter={(value, name, props) => [
                        `${props.payload.ip}`,
                        `Packets: ${props.payload.x}`,
                        `Threat Score: ${props.payload.y}%`,
                        props.payload.threatType ? `Threat Type: ${props.payload.threatType}` : 'No threat detected'
                      ]}
                      contentStyle={{
                        borderRadius: 8,
                        boxShadow: theme.shadows[3],
                        border: 'none'
                      }}
                    />
                    <Scatter 
                      name="IP Addresses" 
                      data={threatScatterData} 
                      fill={theme.palette.primary.main} 
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </motion.div>
        </Grid>
      </Grid>
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <Paper sx={{ 
          p: 2,
          mb: 2,
          borderRadius: 3,
          boxShadow: theme.shadows[2]
        }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Search by IP"
                variant="outlined"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  sx: { borderRadius: 2 }
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <FormControl fullWidth>
                <InputLabel>Time Range</InputLabel>
                <Select
                  value={timeRange}
                  label="Time Range"
                  onChange={(e) => setTimeRange(e.target.value)}
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="5">Last 5 minutes</MenuItem>
                  <MenuItem value="15">Last 15 minutes</MenuItem>
                  <MenuItem value="30">Last 30 minutes</MenuItem>
                  <MenuItem value="60">Last hour</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <Button
                fullWidth
                variant="contained"
                color="primary"
                onClick={fetchTraffic}
                disabled={refreshing}
                startIcon={<RefreshIcon className={refreshing ? 'spin' : ''} />}
                sx={{ py: 1.5, borderRadius: 2 }}
              >
                {refreshing ? 'Refreshing...' : 'Refresh Data'}
              </Button>
            </Grid>
          </Grid>
        </Paper>
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        <Paper sx={{ 
          borderRadius: 3,
          overflow: 'hidden',
          boxShadow: theme.shadows[3]
        }}>
          <Box sx={{ 
            p: 2,
            background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            color: 'white'
          }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              Traffic Details
            </Typography>
          </Box>
          
          <Box sx={{ overflowX: 'auto' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: theme.palette.grey[100] }}>
                  <TableCell sx={{ fontWeight: 'bold' }}>IP Address</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 'bold' }}>Packets</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Location</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Timestamp</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Threat Level</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <AnimatePresence>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        <CircularProgress />
                      </TableCell>
                    </TableRow>
                  ) : filteredData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        No traffic data found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredData.map((entry, index) => (
                      <motion.tr
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        exit={{ opacity: 0 }}
                        layout
                      >
                        <TableCell>{entry.ip || 'N/A'}</TableCell>
                        <TableCell align="right">{entry.packets?.toLocaleString() || '0'}</TableCell>
                        <TableCell>
                          {entry.geoData?.city}, {entry.geoData?.country}
                        </TableCell>
                        <TableCell>
                          {entry.timestamp ? format(new Date(entry.timestamp), 'PPpp') : 'N/A'}
                        </TableCell>
                        <TableCell>
                          <Box sx={{ 
                            display: 'flex',
                            alignItems: 'center'
                          }}>
                            {entry.threatScore !== undefined && (
                              <>
                                <Box sx={{ 
                                  width: '100%',
                                  mr: 1,
                                  height: 8,
                                  borderRadius: 4,
                                  bgcolor: theme.palette.grey[200],
                                  overflow: 'hidden'
                                }}>
                                  <Box sx={{ 
                                    width: `${entry.threatScore * 100}%`,
                                    height: '100%',
                                    bgcolor: getThreatLevelColor(entry.threatScore)
                                  }} />
                                </Box>
                                <Typography variant="body2" sx={{ minWidth: 40 }}>
                                  {Math.round(entry.threatScore * 100)}%
                                </Typography>
                              </>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          {entry.isThreat ? (
                            <Chip
                              label="Block"
                              color="error"
                              size="small"
                              onClick={() => console.log(`Blocking ${entry.ip}`)}
                            />
                          ) : (
                            <Chip
                              label="Monitor"
                              color="primary"
                              size="small"
                              variant="outlined"
                            />
                          )}
                        </TableCell>
                      </motion.tr>
                    ))
                  )}
                </AnimatePresence>
              </TableBody>
            </Table>
          </Box>
        </Paper>
      </motion.div>
    </Box>
  );
};

export default Dashboard;