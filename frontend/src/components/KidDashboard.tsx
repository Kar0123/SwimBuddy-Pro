import { useState, useEffect } from 'react';
import { 
  Box, 
  Heading, 
  Button, 
  SimpleGrid, 
  Text, 
  Spinner, 
  Alert, 
  AlertIcon,
  Badge,
  VStack,
  HStack,
  Select,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer,
  useToast
} from '@chakra-ui/react';
import { DownloadIcon } from '@chakra-ui/icons';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  TimeScale,
} from 'chart.js';
import 'chartjs-adapter-date-fns';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  TimeScale
);

interface SwimRecord {
  event_name: string;
  stroke: string;
  distance: number;
  pool_type: string;
  time: string;
  meet_date: string;
  venue: string;
  wa_points: number;
  meet_name?: string;
  round_type?: string;
}

const KidDashboard = () => {
  const [swimData, setSwimData] = useState<SwimRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedStroke, setSelectedStroke] = useState<string>('');
  const [selectedDistance, setSelectedDistance] = useState<string>('');
  const [selectedPoolType, setSelectedPoolType] = useState<string>('');
  const toast = useToast();

  const loadSwimData = async () => {
    setLoading(true);
    setError('');
    
    try {
      console.log('🏊‍♀️ Loading swim data...');
      
      // Try multiple paths to support both dev and Electron environments
      const possiblePaths = [
        '/swimming-data.json',           // Development (Vite serves from public)
        './swimming-data.json',          // Electron relative path
        '../public/swimming-data.json',  // Electron relative to dist
        './public/swimming-data.json'    // Another possible Electron path
      ];
      
      let response = null;
      let lastError = null;
      
      for (const path of possiblePaths) {
        try {
          console.log(`🔍 Trying path: ${path}`);
          response = await fetch(path, {
            headers: { 'Accept': 'application/json' }
          });
          
          if (response.ok) {
            console.log(`✅ Successfully loaded from: ${path}`);
            break;
          } else {
            console.log(`❌ Failed to load from ${path}: ${response.status}`);
          }
        } catch (err) {
          console.log(`❌ Error with path ${path}:`, err);
          lastError = err;
        }
      }
      
      if (!response || !response.ok) {
        throw lastError || new Error('Could not load data from any path');
      }
      
      const result = await response.json();
      console.log('✅ Got swim data:', result);
      console.log('📊 Data summary:', {
        totalRecords: result.data?.length || 0,
        sampleRecord: result.data?.[0],
        distances: [...new Set((result.data || []).map((r: any) => r.distance))],
        strokes: [...new Set((result.data || []).map((r: any) => r.stroke))]
      });
      
      setSwimData(result.data || []);
      
    } catch (err) {
      console.error('💥 Error loading data:', err);
      setError('Could not load swim data. Please try again!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSwimData();
  }, []);

  // Auto-select first available stroke, distance, and pool type when data loads
  useEffect(() => {
    if (swimData.length > 0 && !selectedStroke && !selectedDistance && !selectedPoolType) {
      const strokes = getAvailableStrokes();
      const distances = getAvailableDistances();
      const poolTypes = getAvailablePoolTypes();
      
      console.log('🔄 Auto-selecting:', { strokes, distances, poolTypes });
      
      if (strokes.length > 0) setSelectedStroke(strokes[0]);
      if (distances.length > 0) setSelectedDistance(distances[0]);
      if (poolTypes.length > 0) setSelectedPoolType(poolTypes[0]);
    }
  }, [swimData]);

  const getStrokeColor = (stroke: string) => {
    const colors = {
      'Freestyle': 'blue',
      'Backstroke': 'purple', 
      'Breaststroke': 'green',
      'Butterfly': 'orange',
      'Individual Medley': 'red'
    };
    return colors[stroke as keyof typeof colors] || 'gray';
  };

  const getStrokeEmoji = (stroke: string) => {
    const emojis = {
      'Freestyle': '🏊‍♀️',
      'Backstroke': '🏊‍♂️',
      'Breaststroke': '🤽‍♀️',
      'Butterfly': '🦋',
      'Individual Medley': '🏅'
    };
    return emojis[stroke as keyof typeof emojis] || '🏊‍♀️';
  };

  const getBestTimes = () => {
    // Get best time for each stroke/distance combination
    const bestTimes: { [key: string]: SwimRecord } = {};
    
    swimData.forEach(record => {
      const key = `${record.stroke}-${record.distance}m`;
      if (!bestTimes[key] || record.wa_points > bestTimes[key].wa_points) {
        bestTimes[key] = record;
      }
    });
    
    return Object.values(bestTimes).sort((a, b) => {
      // Sort by stroke first, then by distance
      if (a.stroke !== b.stroke) {
        const strokeOrder = ['Freestyle', 'Backstroke', 'Breaststroke', 'Butterfly'];
        return strokeOrder.indexOf(a.stroke) - strokeOrder.indexOf(b.stroke);
      }
      return a.distance - b.distance;
    });
  };

  const getLongCourseResults = () => {
    return swimData.filter((record: SwimRecord) => record.pool_type === 'LC')
      .sort((a: SwimRecord, b: SwimRecord) => {
        // Sort by date (newest first), then stroke, then distance
        const dateA = new Date(a.meet_date).getTime();
        const dateB = new Date(b.meet_date).getTime();
        if (dateA !== dateB) {
          return dateB - dateA; // Newest first
        }
        // If same date, sort by stroke, then distance
        if (a.stroke !== b.stroke) {
          const strokeOrder = ['Freestyle', 'Backstroke', 'Breaststroke', 'Butterfly'];
          return strokeOrder.indexOf(a.stroke) - strokeOrder.indexOf(b.stroke);
        }
        return a.distance - b.distance;
      });
  };

  const getShortCourseResults = () => {
    return swimData.filter((record: SwimRecord) => record.pool_type === 'SC')
      .sort((a: SwimRecord, b: SwimRecord) => {
        // Sort by date (newest first), then stroke, then distance
        const dateA = new Date(a.meet_date).getTime();
        const dateB = new Date(b.meet_date).getTime();
        if (dateA !== dateB) {
          return dateB - dateA; // Newest first
        }
        // If same date, sort by stroke, then distance
        if (a.stroke !== b.stroke) {
          const strokeOrder = ['Freestyle', 'Backstroke', 'Breaststroke', 'Butterfly'];
          return strokeOrder.indexOf(a.stroke) - strokeOrder.indexOf(b.stroke);
        }
        return a.distance - b.distance;
      });
  };

  const downloadResultsCSV = () => {
    // Use filtered data if Quick Filters are applied, otherwise use all data
    const lcResults = (selectedStroke || selectedDistance || selectedPoolType) 
      ? getQuickFilteredData().filter(r => r.pool_type === 'LC')
      : getLongCourseResults();
    const scResults = (selectedStroke || selectedDistance || selectedPoolType) 
      ? getQuickFilteredData().filter(r => r.pool_type === 'SC')
      : getShortCourseResults();
    
    let csvContent = "Course,Event,Stroke,Distance,Time,WA Points,Date,Meet Name,Venue,Round Type\n";
    
    // Add Long Course results
    lcResults.forEach((record: SwimRecord) => {
      const roundType = record.round_type === 'F' ? 'Final' : 
                       record.round_type === 'H' ? 'Heat' : 
                       record.round_type === 'SF' ? 'Semi' : 
                       record.round_type || 'Event';
      csvContent += `LC,${record.distance}m ${record.stroke},${record.stroke},${record.distance},${record.time},${record.wa_points},${record.meet_date},"${record.meet_name || record.event_name}","${record.venue}","${roundType}"\n`;
    });
    
    // Add Short Course results
    scResults.forEach((record: SwimRecord) => {
      const roundType = record.round_type === 'F' ? 'Final' : 
                       record.round_type === 'H' ? 'Heat' : 
                       record.round_type === 'SF' ? 'Semi' : 
                       record.round_type || 'Event';
      csvContent += `SC,${record.distance}m ${record.stroke},${record.stroke},${record.distance},${record.time},${record.wa_points},${record.meet_date},"${record.meet_name || record.event_name}","${record.venue}","${roundType}"\n`;
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `swimming_results_detailed_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: 'Download Complete',
        description: 'Swimming results downloaded as CSV file',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const downloadResultsPDF = () => {
    // For PDF, we'll create a print-friendly version
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const lcResults = getLongCourseResults();
    const scResults = getShortCourseResults();
    
    let htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Swimming Results - Khushi Rohit</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #2D3748; text-align: center; }
          h2 { color: #4A5568; margin-top: 30px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; font-weight: bold; }
          .stroke-badge { 
            padding: 2px 6px; 
            border-radius: 4px; 
            font-size: 12px; 
            font-weight: bold; 
            margin-right: 5px;
          }
          .freestyle { background-color: #BEE3F8; color: #2B6CB0; }
          .backstroke { background-color: #C6F6D5; color: #2F855A; }
          .breaststroke { background-color: #E9D8FD; color: #6B46C1; }
          .butterfly { background-color: #FED7D7; color: #C53030; }
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <h1>🏊‍♀️ Swimming Results - Khushi Rohit</h1>
        <p style="text-align: center; color: #666;">Generated on ${new Date().toLocaleDateString('en-GB')}</p>
        
        <h2>🏊‍♀️ Long Course (50m Pool) - Personal Bests</h2>
        <table>
          <thead>
            <tr>
              <th>Event</th>
              <th>Time</th>
              <th>WA Points</th>
              <th>Date</th>
              <th>Meet</th>
              <th>Venue</th>
            </tr>
          </thead>
          <tbody>
    `;
    
    lcResults.forEach((record: SwimRecord) => {
      const strokeClass = record.stroke.toLowerCase();
      htmlContent += `
        <tr>
          <td><span class="stroke-badge ${strokeClass}">${record.stroke}</span>${record.distance}m</td>
          <td><strong>${record.time}</strong></td>
          <td>${record.wa_points}</td>
          <td>${new Date(record.meet_date).toLocaleDateString('en-GB')}</td>
          <td>${record.event_name}</td>
          <td>${record.venue}</td>
        </tr>
      `;
    });
    
    htmlContent += `
          </tbody>
        </table>
        
        <h2>🏊‍♀️ Short Course (25m Pool) - Personal Bests</h2>
        <table>
          <thead>
            <tr>
              <th>Event</th>
              <th>Time</th>
              <th>WA Points</th>
              <th>Date</th>
              <th>Meet</th>
              <th>Venue</th>
            </tr>
          </thead>
          <tbody>
    `;
    
    scResults.forEach((record: SwimRecord) => {
      const strokeClass = record.stroke.toLowerCase();
      htmlContent += `
        <tr>
          <td><span class="stroke-badge ${strokeClass}">${record.stroke}</span>${record.distance}m</td>
          <td><strong>${record.time}</strong></td>
          <td>${record.wa_points}</td>
          <td>${new Date(record.meet_date).toLocaleDateString('en-GB')}</td>
          <td>${record.event_name}</td>
          <td>${record.venue}</td>
        </tr>
      `;
    });
    
    htmlContent += `
          </tbody>
        </table>
        
        <div style="margin-top: 50px; text-align: center; color: #666; font-size: 12px;">
          <p>Generated by SwimBuddy Pro Dashboard</p>
        </div>
      </body>
      </html>
    `;
    
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    
    toast({
      title: 'PDF Ready',
      description: 'Print dialog opened for PDF creation',
      status: 'success',
      duration: 3000,
      isClosable: true,
    });
  };

  const getAvailableStrokes = () => {
    const strokes = new Set(swimData.map(record => record.stroke));
    return Array.from(strokes).sort();
  };

  const getAvailableDistances = () => {
    const distances = new Set(swimData.map(record => record.distance.toString()));
    return Array.from(distances).sort((a, b) => parseInt(a) - parseInt(b));
  };

  const getAvailablePoolTypes = () => {
    const poolTypes = new Set(swimData.map(record => record.pool_type));
    return Array.from(poolTypes).sort(); // LC first, then SC
  };

  const getFilteredData = () => {
    if (!selectedStroke || !selectedDistance || !selectedPoolType) return [];
    return swimData.filter(record => 
      record.stroke === selectedStroke && 
      record.distance.toString() === selectedDistance &&
      record.pool_type === selectedPoolType
    );
  };

  // For Quick Filters - more flexible filtering
  const getQuickFilteredData = () => {
    return swimData.filter(record => {
      let matches = true;
      
      if (selectedStroke && selectedStroke !== '') {
        matches = matches && record.stroke === selectedStroke;
      }
      
      if (selectedDistance && selectedDistance !== '') {
        matches = matches && record.distance.toString() === selectedDistance;
      }
      
      if (selectedPoolType && selectedPoolType !== '') {
        matches = matches && record.pool_type === selectedPoolType;
      }
      
      return matches;
    });
  };

  const convertTimeToSeconds = (timeStr: string): number => {
    // Handle formats like "1:30.45" or "30.45"
    const parts = timeStr.split(':');
    if (parts.length === 2) {
      const minutes = parseFloat(parts[0]);
      const seconds = parseFloat(parts[1]);
      return minutes * 60 + seconds;
    } else {
      return parseFloat(timeStr);
    }
  };

  const formatSecondsToTime = (seconds: number): string => {
    if (seconds >= 60) {
      const mins = Math.floor(seconds / 60);
      const secs = (seconds % 60).toFixed(2);
      return `${mins}:${secs.padStart(5, '0')}`;
    } else {
      return seconds.toFixed(2);
    }
  };

  const getPerformanceChartData = () => {
    const filteredData = getFilteredData();
    
    if (filteredData.length === 0) {
      return { datasets: [] };
    }

    // Sort by date to show progression over time
    const allRecords = filteredData
      .map(record => ({
        x: record.meet_date,
        y: convertTimeToSeconds(record.time),
        originalTime: record.time,
        poolType: record.pool_type,
        venue: record.venue,
        stroke: record.stroke,
        meetName: record.meet_name,
        waPoints: record.wa_points
      }))
      .sort((a, b) => new Date(a.x).getTime() - new Date(b.x).getTime());

    const datasets = [];

    // Create one clean dataset for the selected pool type
    if (allRecords.length > 0) {
      const poolTypeLabel = selectedPoolType === 'LC' ? '🏊‍♀️ Long Course (50m Pool)' : '🏊‍♂️ Short Course (25m Pool)';
      const strokeEmoji = getStrokeEmoji(selectedStroke);
      datasets.push({
        label: `${strokeEmoji} ${selectedDistance}m ${selectedStroke} - ${poolTypeLabel}`,
        data: allRecords,
        borderColor: selectedPoolType === 'LC' ? '#3182CE' : '#E53E3E',
        backgroundColor: selectedPoolType === 'LC' ? 'rgba(49, 130, 206, 0.1)' : 'rgba(229, 62, 62, 0.1)',
        tension: 0.2,
        pointRadius: 6,
        pointHoverRadius: 8,
        pointBackgroundColor: selectedPoolType === 'LC' ? '#3182CE' : '#E53E3E',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointHoverBackgroundColor: selectedPoolType === 'LC' ? '#2C5282' : '#C53030',
        pointHoverBorderColor: '#ffffff',
        pointHoverBorderWidth: 3,
        fill: false,
        borderWidth: 3
      });
    }

    return { datasets };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
            family: 'Inter, system-ui, sans-serif'
          }
        }
      },
      title: {
        display: true,
        text: selectedStroke && selectedDistance && selectedPoolType 
          ? `🏊‍♀️ ${selectedDistance}m ${selectedStroke} Swimming Performance Progress (${selectedPoolType === 'LC' ? 'Long Course 50m Pool' : 'Short Course 25m Pool'})` 
          : '📊 Select Distance, Swimming Stroke, and Pool Type to View Performance Chart',
        font: {
          size: 16,
          weight: 'bold' as const,
          family: 'Inter, system-ui, sans-serif'
        },
        color: '#2B6CB0',
        padding: {
          top: 10,
          bottom: 20
        }
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#2D3748',
        bodyColor: '#4A5568',
        borderColor: '#E2E8F0',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function(context: any) {
            const dataPoint = context.raw;
            const time = dataPoint.originalTime || formatSecondsToTime(context.parsed.y);
            const poolType = dataPoint.poolType === 'LC' ? 'Long Course (50m)' : 'Short Course (25m)';
            const venue = dataPoint.venue || 'Unknown venue';
            const meetName = dataPoint.meetName || 'Swimming Meet';
            return [
              `⏱️ Swim Time: ${time}`,
              `🏊‍♀️ Swimming Stroke: ${dataPoint.stroke}`,
              `📏 Pool Type: ${poolType}`,
              `🏟️ Venue: ${venue}`,
              `🏆 Meet: ${meetName}`
            ];
          },
          title: function(context: any) {
            return `📅 Competition Date: ${context[0].label}`;
          }
        }
      }
    },
    scales: {
      x: {
        type: 'category' as const,
        title: {
          display: true,
          text: '📅 Competition Date',
          font: {
            size: 14,
            weight: 'bold' as const,
            family: 'Inter, system-ui, sans-serif'
          },
          color: '#2D3748'
        },
        grid: {
          color: 'rgba(226, 232, 240, 0.6)',
          lineWidth: 1
        },
        ticks: {
          font: {
            size: 11,
            family: 'Inter, system-ui, sans-serif'
          },
          color: '#4A5568',
          maxRotation: 45
        }
      },
      y: {
        type: 'linear' as const,
        title: {
          display: true,
          text: '⏱️ Swimming Time (faster times lower on graph = improvement ⬇️)',
          font: {
            size: 14,
            weight: 'bold' as const,
            family: 'Inter, system-ui, sans-serif'
          },
          color: '#2D3748'
        },
        grid: {
          color: 'rgba(226, 232, 240, 0.6)',
          lineWidth: 1
        },
        ticks: {
          font: {
            size: 11,
            family: 'Inter, system-ui, sans-serif'
          },
          color: '#4A5568',
          callback: function(value: any) {
            return formatSecondsToTime(value);
          }
        }
      },
    },
    elements: {
      point: {
        radius: 6,
        hoverRadius: 8,
        borderWidth: 2,
        backgroundColor: 'rgba(255, 255, 255, 0.8)'
      },
      line: {
        tension: 0.2,
        borderWidth: 3
      }
    },
    interaction: {
      intersect: false,
      mode: 'index' as const
    }
  };

  return (
    <Box bg="gray.50" minH="100vh" p={6}>
      {/* Enhanced Header with Glass Effect */}
      <Box 
        bg="rgba(255, 255, 255, 0.95)" 
        backdropFilter="blur(10px)"
        borderRadius="xl" 
        p={8} 
        mb={8} 
        boxShadow="0 10px 40px rgba(0, 0, 0, 0.08)"
        border="1px solid rgba(255, 255, 255, 0.3)"
        position="relative"
        overflow="hidden"
        _before={{
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          bgGradient: 'linear(to-r, blue.400, cyan.400, teal.400)',
        }}
        maxW="1200px" 
        mx="auto"
      >
        <VStack spacing={4} align="center">
          <Heading 
            size="2xl" 
            bgGradient="linear(to-r, blue.600, cyan.500)" 
            bgClip="text"
            textAlign="center"
            fontWeight="bold"
            letterSpacing="tight"
          >
            ⭐ Khushi's Swimming Dashboard ⭐
          </Heading>
          <Text 
            fontSize="lg" 
            color="gray.600" 
            textAlign="center"
            fontWeight="medium"
          >
            Track your amazing swimming progress!
          </Text>
          
          <Button 
            colorScheme="blue" 
            onClick={loadSwimData}
            isLoading={loading}
            loadingText="Loading..."
            size="lg"
            borderRadius="xl"
            boxShadow="lg"
            _hover={{
              transform: "translateY(-2px)",
              boxShadow: "xl"
            }}
            transition="all 0.2s"
          >
            🔄 Refresh Data
          </Button>
        </VStack>
      </Box>

      <Box maxW="1200px" mx="auto">

      {/* Error Message */}
      {error && (
        <Alert status="error" mb={6} borderRadius="md">
          <AlertIcon />
          {error}
        </Alert>
      )}

      {/* Loading State */}
      {loading && (
        <VStack spacing={4} py={10}>
          <Spinner size="xl" color="blue.500" />
          <Text>Loading your swim times...</Text>
        </VStack>
      )}

      {/* Data Display */}
      {!loading && swimData.length > 0 && (
        <VStack spacing={8}>
          
          {/* Enhanced Performance Summary Stats */}
          <Box 
            w="full" 
            bg="white"
            p={8} 
            borderRadius="xl"
            boxShadow="0 8px 32px rgba(0, 0, 0, 0.12)"
            border="1px solid"
            borderColor="gray.100"
            position="relative"
            overflow="hidden"
            _before={{
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              bgGradient: 'linear(to-r, blue.400, purple.400, teal.400)',
            }}
          >
            <VStack spacing={6}>
              <Heading 
                size="lg" 
                bgGradient="linear(to-r, blue.600, purple.500, teal.500)" 
                bgClip="text"
                fontWeight="bold"
                textAlign="center"
              >
                📊 Performance Summary
              </Heading>
              
              <SimpleGrid columns={{ base: 1, md: 3 }} spacing={8} w="full">
                <VStack spacing={3} p={6} bg="blue.50" borderRadius="xl" border="1px solid" borderColor="blue.100">
                  <Box bg="blue.100" p={3} borderRadius="full">
                    <Text fontSize="2xl">🏊‍♀️</Text>
                  </Box>
                  <Text fontSize="3xl" fontWeight="bold" color="blue.600">
                    {swimData.length}
                  </Text>
                  <Text color="blue.700" fontWeight="bold">Total Swims</Text>
                  <Text fontSize="sm" color="blue.600" textAlign="center">
                    Races competed across all events
                  </Text>
                </VStack>

                <VStack spacing={3} p={6} bg="purple.50" borderRadius="xl" border="1px solid" borderColor="purple.100">
                  <Box bg="purple.100" p={3} borderRadius="full">
                    <Text fontSize="2xl">🏆</Text>
                  </Box>
                  <Text fontSize="3xl" fontWeight="bold" color="purple.600">
                    {new Set(swimData.map(r => r.stroke)).size}
                  </Text>
                  <Text color="purple.700" fontWeight="bold">Different Strokes</Text>
                  <Text fontSize="sm" color="purple.600" textAlign="center">
                    Swimming styles mastered
                  </Text>
                </VStack>

                <VStack spacing={3} p={6} bg="teal.50" borderRadius="xl" border="1px solid" borderColor="teal.100">
                  <Box bg="teal.100" p={3} borderRadius="full">
                    <Text fontSize="2xl">⭐</Text>
                  </Box>
                  <Text fontSize="3xl" fontWeight="bold" color="teal.600">
                    {getBestTimes().length}
                  </Text>
                  <Text color="teal.700" fontWeight="bold">Personal Bests</Text>
                  <Text fontSize="sm" color="teal.600" textAlign="center">
                    Outstanding achievements
                  </Text>
                </VStack>
              </SimpleGrid>

              {/* Additional Performance Metrics */}
              <Box w="full" pt={4} borderTop="1px solid" borderColor="gray.100">
                <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4}>
                  <VStack spacing={1}>
                    <Text fontSize="lg" fontWeight="bold" color="green.600">
                      {Math.max(...swimData.map(r => r.wa_points))}
                    </Text>
                    <Text fontSize="xs" color="gray.600" textAlign="center">
                      Best WA Points
                    </Text>
                  </VStack>
                  <VStack spacing={1}>
                    <Text fontSize="lg" fontWeight="bold" color="orange.600">
                      {new Set(swimData.map(r => `${r.distance}m`)).size}
                    </Text>
                    <Text fontSize="xs" color="gray.600" textAlign="center">
                      Distances
                    </Text>
                  </VStack>
                  <VStack spacing={1}>
                    <Text fontSize="lg" fontWeight="bold" color="pink.600">
                      {new Set(swimData.map(r => r.venue)).size}
                    </Text>
                    <Text fontSize="xs" color="gray.600" textAlign="center">
                      Venues
                    </Text>
                  </VStack>
                  <VStack spacing={1}>
                    <Text fontSize="lg" fontWeight="bold" color="cyan.600">
                      {new Set(swimData.map(r => r.meet_name)).size}
                    </Text>
                    <Text fontSize="xs" color="gray.600" textAlign="center">
                      Meets
                    </Text>
                  </VStack>
                </SimpleGrid>
              </Box>
            </VStack>
          </Box>

          {/* Enhanced Personal Best Times */}
          <Box w="full">
            <Heading 
              size="lg" 
              mb={6} 
              bgGradient="linear(to-r, green.600, teal.500)" 
              bgClip="text"
              fontWeight="bold"
            >
              🏆 Your Best Times
            </Heading>
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
              {getBestTimes().map((record, index) => (
                <Box 
                  key={index}
                  bg="white"
                  p={6}
                  borderRadius="xl"
                  boxShadow="0 4px 20px rgba(0, 0, 0, 0.08)"
                  border="1px solid"
                  borderColor="gray.100"
                  position="relative"
                  overflow="hidden"
                  transition="all 0.3s ease"
                  _hover={{ 
                    transform: "translateY(-4px)", 
                    boxShadow: "0 8px 30px rgba(0, 0, 0, 0.12)",
                    borderColor: `${getStrokeColor(record.stroke)}.200`
                  }}
                  _before={{
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '3px',
                    bg: `${getStrokeColor(record.stroke)}.400`,
                  }}
                >
                  <VStack align="start" spacing={3}>
                    <HStack justify="space-between" w="full">
                      <Badge 
                        colorScheme={getStrokeColor(record.stroke)}
                        fontSize="sm"
                        px={3}
                        py={1}
                        borderRadius="lg"
                        fontWeight="bold"
                      >
                        {getStrokeEmoji(record.stroke)} {record.stroke}
                      </Badge>
                      <Badge 
                        variant="outline" 
                        colorScheme="gray" 
                        fontSize="xs"
                        borderRadius="lg"
                        fontWeight="medium"
                      >
                        {record.pool_type}
                      </Badge>
                    </HStack>
                    
                    <Box>
                      <Text 
                        fontSize="2xl" 
                        fontWeight="bold" 
                        color="gray.700"
                        lineHeight="1"
                      >
                        {record.distance}m
                      </Text>
                      <Text fontSize="sm" color="gray.500" fontWeight="medium">
                        Distance
                      </Text>
                    </Box>
                    
                    <Box>
                      <Text 
                        fontSize="3xl" 
                        fontWeight="bold" 
                        color={`${getStrokeColor(record.stroke)}.600`}
                        lineHeight="1"
                      >
                        {record.time}
                      </Text>
                      <Text fontSize="sm" color="gray.500" fontWeight="medium">
                        Personal Best
                      </Text>
                    </Box>
                    
                    <HStack justify="space-between" w="full" pt={2}>
                      <VStack align="start" spacing={0}>
                        <Text fontSize="lg" fontWeight="bold" color={`${getStrokeColor(record.stroke)}.600`}>
                          {record.wa_points}
                        </Text>
                        <Text fontSize="xs" color="gray.500" fontWeight="medium">
                          WA Points
                        </Text>
                      </VStack>
                      <VStack align="end" spacing={0}>
                        <Text fontSize="sm" color="gray.700" fontWeight="bold">
                          {new Date(record.meet_date).toLocaleDateString('en-GB')}
                        </Text>
                        <Text fontSize="xs" color="gray.500">
                          Date
                        </Text>
                      </VStack>
                    </HStack>
                    
                    <Box bg="gray.50" p={3} borderRadius="lg" mt={2}>
                      <Text fontSize="xs" color="gray.600" fontWeight="medium" noOfLines={2}>
                        📍 {record.venue}
                      </Text>
                    </Box>
                  </VStack>
                </Box>
              ))}
            </SimpleGrid>
          </Box>

          {/* Enhanced Performance Chart Section */}
          <Box w="full">
            <Heading 
              size="lg" 
              mb={6} 
              bgGradient="linear(to-r, purple.600, pink.500)" 
              bgClip="text"
              fontWeight="bold"
            >
              📈 Performance Progress
            </Heading>
            
            <Box
              bg="white"
              p={8}
              borderRadius="xl"
              boxShadow="0 4px 20px rgba(0, 0, 0, 0.08)"
              border="1px solid"
              borderColor="gray.100"
              position="relative"
              overflow="hidden"
              _before={{
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '3px',
                bgGradient: 'linear(to-r, purple.400, pink.400)',
              }}
            >
              <VStack align="start" spacing={6}>
                <Box 
                  bg="purple.50" 
                  p={4} 
                  borderRadius="lg" 
                  w="full"
                  border="1px solid"
                  borderColor="purple.100"
                >
                  <Text fontSize="sm" color="purple.700" fontWeight="medium">
                    🏊‍♀️ Performance progression over time - Select specific pool type for cleaner view
                    <br />
                    📈 Graph shows improvement: downward trend means getting faster!
                  </Text>
                </Box>
                
                <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6} w="full">
                  <VStack align="start" spacing={3}>
                    <Text fontWeight="bold" color="gray.700" fontSize="md">📏 Distance:</Text>
                    <Select
                      value={selectedDistance}
                      onChange={(e) => setSelectedDistance(e.target.value)}
                      placeholder="Select distance"
                      borderColor="purple.200"
                      focusBorderColor="purple.500"
                      borderRadius="lg"
                      bg="white"
                      fontWeight="medium"
                      _hover={{ borderColor: "purple.300" }}
                    >
                      {getAvailableDistances().map(distance => (
                        <option key={distance} value={distance}>
                          {distance}m
                        </option>
                      ))}
                    </Select>
                  </VStack>
                  
                  <VStack align="start" spacing={3}>
                    <Text fontWeight="bold" color="gray.700" fontSize="md">🏊‍♀️ Stroke:</Text>
                    <Select
                      value={selectedStroke}
                      onChange={(e) => setSelectedStroke(e.target.value)}
                      placeholder="Select stroke"
                      borderColor="purple.200"
                      focusBorderColor="purple.500"
                      borderRadius="lg"
                      bg="white"
                      fontWeight="medium"
                      _hover={{ borderColor: "purple.300" }}
                    >
                      {getAvailableStrokes().map(stroke => (
                        <option key={stroke} value={stroke}>
                          {stroke}
                        </option>
                      ))}
                    </Select>
                  </VStack>
                  
                  <VStack align="start" spacing={3}>
                    <Text fontWeight="bold" color="gray.700" fontSize="md">🏊‍♀️ Pool Type:</Text>
                    <Select
                      value={selectedPoolType}
                      onChange={(e) => setSelectedPoolType(e.target.value)}
                      placeholder="Select pool type"
                      borderColor="purple.200"
                      focusBorderColor="purple.500"
                      borderRadius="lg"
                      bg="white"
                      fontWeight="medium"
                      _hover={{ borderColor: "purple.300" }}
                    >
                      {getAvailablePoolTypes().map(poolType => (
                        <option key={poolType} value={poolType}>
                          {poolType === 'LC' ? 'Long Course (LC)' : 'Short Course (SC)'}
                        </option>
                      ))}
                    </Select>
                  </VStack>
                </SimpleGrid>
                
                {/* Enhanced Selection Status Display */}
                <Box 
                  p={5} 
                  bg="gradient(to-r, blue.50, purple.50)" 
                  borderRadius="xl" 
                  border="1px solid"
                  borderColor="blue.100"
                  position="relative"
                  overflow="hidden"
                >
                  <VStack spacing={3} align="start">
                    <Text color="gray.700" fontWeight="bold" fontSize="md">
                      📊 Current Selection
                    </Text>
                    <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4} w="full">
                      <HStack>
                        <Badge colorScheme="blue" fontSize="xs" px={2} py={1} borderRadius="md">
                          Distance
                        </Badge>
                        <Text fontWeight="bold" color="blue.700">
                          {selectedDistance ? `${selectedDistance}m` : 'None'}
                        </Text>
                      </HStack>
                      <HStack>
                        <Badge colorScheme="purple" fontSize="xs" px={2} py={1} borderRadius="md">
                          Stroke
                        </Badge>
                        <Text fontWeight="bold" color="purple.700">
                          {selectedStroke || 'None'}
                        </Text>
                      </HStack>
                      <HStack>
                        <Badge colorScheme="teal" fontSize="xs" px={2} py={1} borderRadius="md">
                          Pool
                        </Badge>
                        <Text fontWeight="bold" color="teal.700">
                          {selectedPoolType || 'None'}
                        </Text>
                      </HStack>
                    </SimpleGrid>
                    
                    <HStack spacing={6} wrap="wrap">
                      <HStack>
                        <Text fontSize="sm" color="gray.600">📈 Records Found:</Text>
                        <Badge colorScheme="green" fontSize="sm" px={2} py={1}>
                          {getFilteredData().length}
                        </Badge>
                      </HStack>
                      <Text color="gray.500" fontSize="xs">
                        Available: {getAvailableDistances().length} distances, {getAvailableStrokes().length} strokes
                      </Text>
                    </HStack>
                  </VStack>
                </Box>

                {selectedStroke && selectedDistance && selectedPoolType ? (
                  <VStack spacing={6} w="100%">
                    <Box 
                      p={4} 
                      bg="blue.50" 
                      borderRadius="xl" 
                      border="1px solid"
                      borderColor="blue.100"
                      w="full"
                    >
                      <Text fontSize="md" color="blue.700" fontWeight="bold" textAlign="center">
                        📊 {getFilteredData().length} records for {selectedDistance}m {selectedStroke} ({selectedPoolType === 'LC' ? 'Long Course' : 'Short Course'})
                        {getFilteredData().length > 0 && (
                          <Text fontSize="sm" color="blue.600" mt={1}>
                            Time range: {Math.min(...getFilteredData().map(r => convertTimeToSeconds(r.time))).toFixed(1)}s to {Math.max(...getFilteredData().map(r => convertTimeToSeconds(r.time))).toFixed(1)}s
                          </Text>
                        )}
                      </Text>
                    </Box>
                    
                    <Box 
                      w="100%" 
                      h="450px" 
                      bg="white" 
                      p={6} 
                      borderRadius="xl"
                      boxShadow="0 4px 20px rgba(0, 0, 0, 0.08)"
                      border="1px solid"
                      borderColor="gray.100"
                    >
                      <Line data={getPerformanceChartData()} options={chartOptions} />
                    </Box>
                  </VStack>
                ) : (
                  <Box
                    w="100%"
                    h="400px" 
                    display="flex" 
                    alignItems="center" 
                    justifyContent="center"
                    bg="gray.50"
                    borderRadius="xl"
                    border="2px dashed"
                    borderColor="gray.300"
                  >
                    <VStack spacing={4}>
                      <Text fontSize="6xl">📊</Text>
                      <Text color="gray.600" fontSize="lg" fontWeight="bold">
                        Performance Chart Ready!
                      </Text>
                      <Text color="gray.500" fontSize="md" textAlign="center">
                        Please select distance, stroke, and pool type above to view your progress chart
                      </Text>
                      <HStack spacing={2} fontSize="sm" color="gray.400">
                        <Text>📏 Distance</Text>
                        <Text>+</Text>
                        <Text>🏊‍♀️ Stroke</Text>
                        <Text>+</Text>
                        <Text>🏊‍♂️ Pool Type</Text>
                      </HStack>
                    </VStack>
                  </Box>
                )}
              </VStack>
            </Box>
          </Box>

          {/* Time Comparison Block */}
          {getFilteredData().length > 1 && (
            <Box w="full">
              <Box
                bg="rgba(255, 255, 255, 0.1)"
                backdropFilter="blur(20px)"
                borderRadius="2xl"
                border="1px solid rgba(255, 255, 255, 0.2)"
                p={8}
                boxShadow="0 25px 45px rgba(0, 0, 0, 0.1)"
                _hover={{
                  transform: "translateY(-5px)",
                  boxShadow: "0 35px 55px rgba(0, 0, 0, 0.15)",
                }}
                transition="all 0.3s ease"
              >
                <VStack spacing={6}>
                  <Heading 
                    size="lg" 
                    bgGradient="linear(to-r, blue.400, purple.500, pink.400)" 
                    bgClip="text"
                    fontWeight="bold"
                    textAlign="center"
                  >
                    ⏱️ Recent Performance Comparison
                  </Heading>
                  
                  {(() => {
                    // Get the most recent and previous swim times
                    const filteredData = getFilteredData();
                    const sortedData = [...filteredData].sort((a, b) => 
                      new Date(a.meet_date).getTime() - new Date(b.meet_date).getTime()
                    );
                    const mostRecent = sortedData[sortedData.length - 1];
                    const previous = sortedData[sortedData.length - 2];
                    
                    if (!mostRecent || !previous) return null;
                    
                    // Convert time strings to seconds for comparison
                    const parseTimeToSeconds = (timeStr: string): number => {
                      const parts = timeStr.split(':');
                      if (parts.length === 2) {
                        // Format "MM:SS.ss"
                        const minutes = parseInt(parts[0]);
                        const seconds = parseFloat(parts[1]);
                        return minutes * 60 + seconds;
                      } else {
                        // Format "SS.ss"
                        return parseFloat(timeStr);
                      }
                    };
                    
                    const recentTime = parseTimeToSeconds(mostRecent.time);
                    const previousTime = parseTimeToSeconds(previous.time);
                    const timeDifference = recentTime - previousTime;
                    const isImprovement = timeDifference < 0; // Negative means faster (improvement)
                    const percentageChange = Math.abs(timeDifference / previousTime * 100);
                    
                    const formatTime = (seconds: number) => {
                      const mins = Math.floor(seconds / 60);
                      const secs = (seconds % 60).toFixed(2);
                      return mins > 0 ? `${mins}:${secs.padStart(5, '0')}` : `${secs}s`;
                    };
                    
                    return (
                      <Box
                        w="full"
                        p={6}
                        bg={isImprovement ? "rgba(72, 187, 120, 0.1)" : "rgba(245, 101, 101, 0.1)"}
                        borderRadius="xl"
                        border="2px solid"
                        borderColor={isImprovement ? "green.300" : "red.300"}
                      >
                        <VStack spacing={4}>
                          <HStack spacing={8} justify="center" flexWrap="wrap">
                            {/* Previous Time */}
                            <VStack spacing={2}>
                              <Text fontSize="sm" color="gray.600" fontWeight="semibold">
                                Previous Swim
                              </Text>
                              <Text fontSize="xl" fontWeight="bold" color="gray.700">
                                {formatTime(previousTime)}
                              </Text>
                              <Text fontSize="xs" color="gray.500">
                                {new Date(previous.meet_date).toLocaleDateString()}
                              </Text>
                            </VStack>
                            
                            {/* Arrow */}
                            <Box fontSize="3xl" color={isImprovement ? "green.500" : "red.500"}>
                              {isImprovement ? "📈" : "📉"}
                            </Box>
                            
                            {/* Recent Time */}
                            <VStack spacing={2}>
                              <Text fontSize="sm" color="gray.600" fontWeight="semibold">
                                Most Recent Swim
                              </Text>
                              <Text fontSize="xl" fontWeight="bold" color="gray.700">
                                {formatTime(recentTime)}
                              </Text>
                              <Text fontSize="xs" color="gray.500">
                                {new Date(mostRecent.meet_date).toLocaleDateString()}
                              </Text>
                            </VStack>
                          </HStack>
                          
                          {/* Time difference and improvement status */}
                          <Box textAlign="center">
                            <Text 
                              fontSize="lg" 
                              fontWeight="bold" 
                              color={isImprovement ? "green.600" : "red.600"}
                            >
                              {isImprovement ? "🎉 Improved by " : "⚠️ Slower by "}
                              {Math.abs(timeDifference).toFixed(2)}s
                            </Text>
                            <Text 
                              fontSize="md" 
                              color={isImprovement ? "green.500" : "red.500"}
                              fontWeight="semibold"
                            >
                              ({percentageChange.toFixed(1)}% {isImprovement ? "faster" : "slower"})
                            </Text>
                            
                            {/* Motivational message */}
                            <Text 
                              fontSize="sm" 
                              color="gray.600" 
                              mt={2}
                              fontStyle="italic"
                            >
                              {isImprovement 
                                ? "🌟 Great progress! Keep up the excellent work!" 
                                : "💪 Every swim is progress. Focus on technique and you'll improve!"
                              }
                            </Text>
                          </Box>
                          
                          {/* Current selection info */}
                          <Box 
                            mt={4} 
                            p={3} 
                            bg="rgba(255, 255, 255, 0.1)" 
                            borderRadius="lg"
                            w="full"
                          >
                            <Text fontSize="xs" color="gray.600" textAlign="center">
                              📊 Comparing: {selectedDistance} • {selectedStroke} • {selectedPoolType}
                            </Text>
                          </Box>
                        </VStack>
                      </Box>
                    );
                  })()}
                </VStack>
              </Box>
            </Box>
          )}

          {/* Performance Insights Section */}
          <Box w="full">
            <Heading 
              size="lg" 
              mb={6} 
              bgGradient="linear(to-r, purple.600, pink.500, orange.400)" 
              bgClip="text"
              fontWeight="bold"
            >
              🧠 Performance Insights & Analysis
            </Heading>
            
            <VStack spacing={6}>
              {/* Key Insights Cards */}
              <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6} w="full">
                {/* Best Performance Insight */}
                <Box
                  bg="gradient(to-br, green.50, teal.50)"
                  p={6}
                  borderRadius="xl"
                  border="1px solid"
                  borderColor="green.200"
                  position="relative"
                  _before={{
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    bg: 'green.400',
                  }}
                >
                  <VStack align="start" spacing={3}>
                    <HStack>
                      <Box bg="green.100" p={2} borderRadius="lg">
                        <Text fontSize="xl">🏆</Text>
                      </Box>
                      <Text fontWeight="bold" color="green.700">
                        Best Performance
                      </Text>
                    </HStack>
                    <Text fontSize="lg" fontWeight="bold" color="green.800">
                      {getBestTimes().length > 0 ? (
                        `${getBestTimes()[0]?.stroke} ${getBestTimes()[0]?.distance}m`
                      ) : 'No records yet'}
                    </Text>
                    <Text fontSize="sm" color="green.700">
                      {getBestTimes().length > 0 ? (
                        `${getBestTimes()[0]?.wa_points} WA Points - Your strongest event!`
                      ) : 'Start swimming to see insights'}
                    </Text>
                  </VStack>
                </Box>

                {/* Improvement Trend */}
                <Box
                  bg="gradient(to-br, blue.50, purple.50)"
                  p={6}
                  borderRadius="xl"
                  border="1px solid"
                  borderColor="blue.200"
                  position="relative"
                  _before={{
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    bg: 'blue.400',
                  }}
                >
                  <VStack align="start" spacing={3}>
                    <HStack>
                      <Box bg="blue.100" p={2} borderRadius="lg">
                        <Text fontSize="xl">📈</Text>
                      </Box>
                      <Text fontWeight="bold" color="blue.700">
                        Recent Trend
                      </Text>
                    </HStack>
                    <Text fontSize="lg" fontWeight="bold" color="blue.800">
                      {swimData.length >= 3 ? 'Improving' : 'Building Experience'}
                    </Text>
                    <Text fontSize="sm" color="blue.700">
                      {swimData.length >= 3 
                        ? 'Consistent performance across meets'
                        : `${swimData.length} races completed - keep swimming!`
                      }
                    </Text>
                  </VStack>
                </Box>

                {/* Versatility Score */}
                <Box
                  bg="gradient(to-br, purple.50, pink.50)"
                  p={6}
                  borderRadius="xl"
                  border="1px solid"
                  borderColor="purple.200"
                  position="relative"
                  _before={{
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    bg: 'purple.400',
                  }}
                >
                  <VStack align="start" spacing={3}>
                    <HStack>
                      <Box bg="purple.100" p={2} borderRadius="lg">
                        <Text fontSize="xl">⭐</Text>
                      </Box>
                      <Text fontWeight="bold" color="purple.700">
                        Versatility
                      </Text>
                    </HStack>
                    <Text fontSize="lg" fontWeight="bold" color="purple.800">
                      {new Set(swimData.map(r => r.stroke)).size} Strokes
                    </Text>
                    <Text fontSize="sm" color="purple.700">
                      {new Set(swimData.map(r => r.stroke)).size >= 3 
                        ? 'Well-rounded swimmer!' 
                        : 'Try more swimming styles'
                      }
                    </Text>
                  </VStack>
                </Box>
              </SimpleGrid>

              {/* Detailed Analysis */}
              <Box
                w="full"
                bg="white"
                p={8}
                borderRadius="xl"
                boxShadow="0 4px 20px rgba(0, 0, 0, 0.08)"
                border="1px solid"
                borderColor="gray.100"
              >
                <VStack spacing={6} align="start">
                  <Heading size="md" color="gray.700">
                    📊 Detailed Performance Analysis
                  </Heading>
                  
                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={8} w="full">
                    {/* Performance Metrics */}
                    <VStack align="start" spacing={4}>
                      <Text fontWeight="bold" color="gray.700" fontSize="lg">
                        🎯 Key Metrics
                      </Text>
                      <VStack align="start" spacing={3} w="full">
                        <HStack justify="space-between" w="full">
                          <Text fontSize="sm" color="gray.600">Total Races:</Text>
                          <Badge colorScheme="blue" px={3} py={1} borderRadius="lg">
                            {swimData.length}
                          </Badge>
                        </HStack>
                        <HStack justify="space-between" w="full">
                          <Text fontSize="sm" color="gray.600">Swimming Styles:</Text>
                          <Badge colorScheme="purple" px={3} py={1} borderRadius="lg">
                            {new Set(swimData.map(r => r.stroke)).size}
                          </Badge>
                        </HStack>
                        <HStack justify="space-between" w="full">
                          <Text fontSize="sm" color="gray.600">Different Distances:</Text>
                          <Badge colorScheme="green" px={3} py={1} borderRadius="lg">
                            {new Set(swimData.map(r => r.distance)).size}
                          </Badge>
                        </HStack>
                        <HStack justify="space-between" w="full">
                          <Text fontSize="sm" color="gray.600">Competition Venues:</Text>
                          <Badge colorScheme="orange" px={3} py={1} borderRadius="lg">
                            {new Set(swimData.map(r => r.venue)).size}
                          </Badge>
                        </HStack>
                      </VStack>
                    </VStack>

                    {/* Recommendations */}
                    <VStack align="start" spacing={4}>
                      <Text fontWeight="bold" color="gray.700" fontSize="lg">
                        💡 Recommendations
                      </Text>
                      <VStack align="start" spacing={3} w="full">
                        {new Set(swimData.map(r => r.stroke)).size < 4 && (
                          <Box p={3} bg="blue.50" borderRadius="lg" w="full">
                            <Text fontSize="sm" color="blue.700" fontWeight="medium">
                              🏊‍♀️ Try more swimming strokes to become more versatile
                            </Text>
                          </Box>
                        )}
                        {swimData.length < 10 && (
                          <Box p={3} bg="green.50" borderRadius="lg" w="full">
                            <Text fontSize="sm" color="green.700" fontWeight="medium">
                              🎯 Compete in more events to track progress
                            </Text>
                          </Box>
                        )}
                        {getBestTimes().length > 0 && (
                          <Box p={3} bg="purple.50" borderRadius="lg" w="full">
                            <Text fontSize="sm" color="purple.700" fontWeight="medium">
                              ⭐ Focus on your strongest stroke: {getBestTimes()[0]?.stroke}
                            </Text>
                          </Box>
                        )}
                        <Box p={3} bg="orange.50" borderRadius="lg" w="full">
                          <Text fontSize="sm" color="orange.700" fontWeight="medium">
                            📈 Use the performance chart to track improvement trends
                          </Text>
                        </Box>
                      </VStack>
                    </VStack>
                  </SimpleGrid>
                </VStack>
              </Box>
            </VStack>
          </Box>

          {/* Enhanced Recent Swims */}
          <Box w="full">
            <Heading 
              size="lg" 
              mb={6} 
              bgGradient="linear(to-r, blue.600, teal.500)" 
              bgClip="text"
              fontWeight="bold"
            >
              🏊‍♀️ Recent Swims
            </Heading>
            <VStack spacing={3}>
              {swimData
                .sort((a, b) => new Date(b.meet_date).getTime() - new Date(a.meet_date).getTime())
                .slice(0, 8)
                .map((record, index) => (
                <Box 
                  key={index}
                  w="full"
                  bg="white"
                  p={5}
                  borderRadius="xl"
                  boxShadow="0 2px 10px rgba(0, 0, 0, 0.05)"
                  border="1px solid"
                  borderColor="gray.100"
                  transition="all 0.3s ease"
                  _hover={{ 
                    transform: "translateY(-2px)", 
                    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
                    borderColor: "blue.200"
                  }}
                >
                  <HStack justify="space-between" wrap="wrap">
                    <HStack spacing={3}>
                      <Badge colorScheme={getStrokeColor(record.stroke)}>
                        {getStrokeEmoji(record.stroke)} {record.stroke}
                      </Badge>
                      <Text fontWeight="bold">
                        {record.distance}m
                      </Text>
                      <Text fontSize="lg" fontWeight="bold" color="blue.600">
                        {record.time}
                      </Text>
                    </HStack>
                    
                    <VStack align="end" spacing={0}>
                      <Text fontSize="sm" color="gray.600">
                        {record.meet_date}
                      </Text>
                      <Text fontSize="xs" color="gray.500">
                        {record.venue}
                      </Text>
                    </VStack>
                  </HStack>
                </Box>
              ))}
            </VStack>
          </Box>

          {/* Detailed Swimming Results */}
          <Box w="full">
            <HStack justify="space-between" align="center" mb={4}>
              <VStack align="start">
                <Heading size="lg" color="teal.600">
                  📊 Detailed Swimming Results
                </Heading>
                <Text color="gray.600" fontSize="sm">
                  Comprehensive race history with professional details
                </Text>
              </VStack>
              <HStack spacing={2}>
                <Button
                  leftIcon={<DownloadIcon />}
                  colorScheme="teal"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    downloadResultsCSV();
                    const filterCount = getQuickFilteredData().length;
                    const totalCount = [...getLongCourseResults(), ...getShortCourseResults()].length;
                    if (selectedStroke || selectedDistance || selectedPoolType) {
                      toast({
                        title: "Filtered Data Downloaded",
                        description: `Downloaded ${filterCount} filtered records (${filterCount} of ${totalCount} total)`,
                        status: "success",
                        duration: 3000,
                        isClosable: true,
                      });
                    } else {
                      toast({
                        title: "Data Downloaded",
                        description: `Downloaded complete race history (${totalCount} records)`,
                        status: "success",
                        duration: 3000,
                        isClosable: true,
                      });
                    }
                  }}
                >
                  {(selectedStroke || selectedDistance || selectedPoolType) ? 'CSV (Filtered)' : 'CSV'}
                </Button>
                <Button
                  leftIcon={<DownloadIcon />}
                  colorScheme="teal"
                  variant="outline"
                  size="sm"
                  onClick={() => downloadResultsPDF()}
                >
                  PDF
                </Button>
              </HStack>
            </HStack>

            {/* Enhanced Pool Type Statistics Summary */}
            <Box mb={8}>
              <Heading 
                size="md" 
                mb={6}
                bgGradient="linear(to-r, blue.600, purple.500)" 
                bgClip="text"
                fontWeight="bold"
                textAlign="center"
              >
                📋 Pool Type Statistics
              </Heading>
              
              <SimpleGrid columns={{ base: 2, md: 4 }} spacing={6}>
                <Box
                  bg="white" 
                  p={6} 
                  borderRadius="xl" 
                  boxShadow="0 4px 20px rgba(0, 0, 0, 0.08)"
                  border="1px solid"
                  borderColor="blue.100"
                  position="relative"
                  _before={{
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '3px',
                    bg: 'blue.400',
                  }}
                >
                  <VStack spacing={2}>
                    <Text fontSize="2xl">🏊‍♀️</Text>
                    <Text fontSize="xs" color="blue.600" fontWeight="bold">Long Course</Text>
                    <Text fontSize="2xl" fontWeight="bold" color="blue.600">
                      {getLongCourseResults().length}
                    </Text>
                    <Text fontSize="xs" color="gray.600">races</Text>
                  </VStack>
                </Box>

                <Box
                  bg="white" 
                  p={6} 
                  borderRadius="xl" 
                  boxShadow="0 4px 20px rgba(0, 0, 0, 0.08)"
                  border="1px solid"
                  borderColor="purple.100"
                  position="relative"
                  _before={{
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '3px',
                    bg: 'purple.400',
                  }}
                >
                  <VStack spacing={2}>
                    <Text fontSize="2xl">🏊‍♂️</Text>
                    <Text fontSize="xs" color="purple.600" fontWeight="bold">Short Course</Text>
                    <Text fontSize="2xl" fontWeight="bold" color="purple.600">
                      {getShortCourseResults().length}
                    </Text>
                    <Text fontSize="xs" color="gray.600">races</Text>
                  </VStack>
                </Box>

                <Box
                  bg="white" 
                  p={6} 
                  borderRadius="xl" 
                  boxShadow="0 4px 20px rgba(0, 0, 0, 0.08)"
                  border="1px solid"
                  borderColor="orange.100"
                  position="relative"
                  _before={{
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '3px',
                    bg: 'orange.400',
                  }}
                >
                  <VStack spacing={2}>
                    <Text fontSize="2xl">🎯</Text>
                    <Text fontSize="xs" color="orange.600" fontWeight="bold">Total Events</Text>
                    <Text fontSize="2xl" fontWeight="bold" color="orange.600">
                      {new Set([...getLongCourseResults(), ...getShortCourseResults()].map(r => `${r.distance}m ${r.stroke}`)).size}
                    </Text>
                    <Text fontSize="xs" color="gray.600">unique events</Text>
                  </VStack>
                </Box>

                <Box
                  bg="white" 
                  p={6} 
                  borderRadius="xl" 
                  boxShadow="0 4px 20px rgba(0, 0, 0, 0.08)"
                  border="1px solid"
                  borderColor="green.100"
                  position="relative"
                  _before={{
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '3px',
                    bg: 'green.400',
                  }}
                >
                  <VStack spacing={2}>
                    <Text fontSize="2xl">⭐</Text>
                    <Text fontSize="xs" color="green.600" fontWeight="bold">Best WA Points</Text>
                    <Text fontSize="2xl" fontWeight="bold" color="green.600">
                      {Math.max(...[...getLongCourseResults(), ...getShortCourseResults()].map(r => r.wa_points))}
                    </Text>
                    <Text fontSize="xs" color="gray.600">highest score</Text>
                  </VStack>
                </Box>
              </SimpleGrid>
            </Box>

            {/* Quick Filters */}
            <Box mb={6} bg="white" p={4} borderRadius="md" boxShadow="sm">
              <VStack spacing={3} align="start">
                <HStack justify="space-between" w="full">
                  <Text fontWeight="bold" color="gray.700">🔍 Quick Filters</Text>
                  <Text fontSize="xs" color="gray.500" fontStyle="italic">
                    Click multiple buttons to combine filters
                  </Text>
                </HStack>
                
                <VStack spacing={4} align="start" w="full">
                  <HStack spacing={3} wrap="wrap">
                  <Button 
                    size="sm" 
                    variant={!selectedStroke && !selectedDistance && !selectedPoolType ? "solid" : "outline"}
                    colorScheme={!selectedStroke && !selectedDistance && !selectedPoolType ? "blue" : "gray"}
                    onClick={() => { setSelectedStroke(''); setSelectedDistance(''); setSelectedPoolType(''); }}
                    transition="all 0.2s"
                    _hover={{ transform: "scale(1.05)" }}
                  >
                    All Events ({swimData.length})
                  </Button>
                  <Button 
                    size="sm" 
                    variant={selectedStroke === 'Freestyle' ? "solid" : "outline"}
                    colorScheme="blue" 
                    onClick={() => { 
                      setSelectedStroke(selectedStroke === 'Freestyle' ? '' : 'Freestyle');
                    }}
                    transition="all 0.2s"
                    _hover={{ transform: "scale(1.05)" }}
                  >
                    🏊‍♀️ Freestyle ({swimData.filter(r => r.stroke === 'Freestyle').length})
                  </Button>
                  <Button 
                    size="sm" 
                    variant={selectedStroke === 'Backstroke' ? "solid" : "outline"}
                    colorScheme="green" 
                    onClick={() => { 
                      setSelectedStroke(selectedStroke === 'Backstroke' ? '' : 'Backstroke');
                    }}
                  >
                    🏊‍♂️ Backstroke ({swimData.filter(r => r.stroke === 'Backstroke').length})
                  </Button>
                  <Button 
                    size="sm" 
                    variant={selectedStroke === 'Breaststroke' ? "solid" : "outline"}
                    colorScheme="yellow" 
                    onClick={() => { 
                      setSelectedStroke(selectedStroke === 'Breaststroke' ? '' : 'Breaststroke');
                    }}
                  >
                    🤽‍♀️ Breaststroke ({swimData.filter(r => r.stroke === 'Breaststroke').length})
                  </Button>
                  <Button 
                    size="sm" 
                    variant={selectedStroke === 'Butterfly' ? "solid" : "outline"}
                    colorScheme="purple" 
                    onClick={() => { 
                      setSelectedStroke(selectedStroke === 'Butterfly' ? '' : 'Butterfly');
                    }}
                  >
                    🦋 Butterfly ({swimData.filter(r => r.stroke === 'Butterfly').length})
                  </Button>
                  <Button 
                    size="sm" 
                    variant={selectedStroke === 'Individual Medley' ? "solid" : "outline"}
                    colorScheme="red" 
                    onClick={() => { 
                      setSelectedStroke(selectedStroke === 'Individual Medley' ? '' : 'Individual Medley');
                    }}
                  >
                    🏅 Individual Medley ({swimData.filter(r => r.stroke === 'Individual Medley').length})
                  </Button>
                </HStack>
                <HStack spacing={3} wrap="wrap">
                  <Text fontSize="sm" fontWeight="medium" color="gray.600">Distance:</Text>
                  <Button 
                    size="sm" 
                    variant={selectedDistance === '50' ? "solid" : "outline"}
                    colorScheme="teal" 
                    onClick={() => { 
                      setSelectedDistance(selectedDistance === '50' ? '' : '50');
                    }}
                  >
                    ⚡ 50m Sprint ({swimData.filter(r => r.distance === 50).length})
                  </Button>
                  <Button 
                    size="sm" 
                    variant={selectedDistance === '100' ? "solid" : "outline"}
                    colorScheme="teal" 
                    onClick={() => { 
                      setSelectedDistance(selectedDistance === '100' ? '' : '100');
                    }}
                  >
                    🏃‍♀️ 100m Events ({swimData.filter(r => r.distance === 100).length})
                  </Button>
                  <Button 
                    size="sm" 
                    variant={selectedDistance === '200' ? "solid" : "outline"}
                    colorScheme="teal" 
                    onClick={() => { 
                      setSelectedDistance(selectedDistance === '200' ? '' : '200');
                    }}
                  >
                    🏃‍♂️ 200m Events ({swimData.filter(r => r.distance === 200).length})
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    colorScheme="orange" 
                    onClick={() => { 
                      setSelectedStroke(''); 
                      setSelectedDistance(''); 
                      setSelectedPoolType(''); 
                      // Show 400m+ events in the detailed results
                      const longDistanceEvents = swimData.filter(r => r.distance >= 400);
                      if (longDistanceEvents.length > 0) {
                        toast({
                          title: "Long Distance Events",
                          description: `Found ${longDistanceEvents.length} races of 400m+. Check the detailed results below!`,
                          status: "info",
                          duration: 3000,
                          isClosable: true,
                        });
                      }
                    }}
                  >
                    🏃‍♀️‍➡️ 400m+ Distance ({swimData.filter(r => r.distance >= 400).length})
                  </Button>
                </HStack>
                <HStack spacing={3} wrap="wrap">
                  <Text fontSize="sm" fontWeight="medium" color="gray.600">Pool Type:</Text>
                  <Button 
                    size="sm" 
                    variant={selectedPoolType === 'LC' ? "solid" : "outline"}
                    colorScheme="cyan" 
                    onClick={() => { 
                      setSelectedPoolType(selectedPoolType === 'LC' ? '' : 'LC');
                    }}
                  >
                    🏊‍♀️ Long Course ({swimData.filter(r => r.pool_type === 'LC').length})
                  </Button>
                  <Button 
                    size="sm" 
                    variant={selectedPoolType === 'SC' ? "solid" : "outline"}
                    colorScheme="pink" 
                    onClick={() => { 
                      setSelectedPoolType(selectedPoolType === 'SC' ? '' : 'SC');
                    }}
                  >
                    🏊‍♂️ Short Course ({swimData.filter(r => r.pool_type === 'SC').length})
                  </Button>
                </HStack>
                
                {/* Current Filter Status */}
                {(selectedStroke || selectedDistance || selectedPoolType) && (
                  <Box p={3} bg="blue.50" borderRadius="md" border="1px solid" borderColor="blue.200" w="full">
                    <HStack spacing={2} align="center">
                      <Text fontSize="sm" fontWeight="medium" color="blue.700">
                        📊 Current Filter: 
                      </Text>
                      <Text fontSize="sm" color="blue.600">
                        {selectedStroke && `${selectedStroke} • `}
                        {selectedDistance && `${selectedDistance}m • `}
                        {selectedPoolType && `${selectedPoolType === 'LC' ? 'Long Course' : 'Short Course'} • `}
                        {getQuickFilteredData().length} results
                      </Text>
                      <Button size="xs" colorScheme="blue" variant="ghost" onClick={() => { setSelectedStroke(''); setSelectedDistance(''); setSelectedPoolType(''); }}>
                        Clear All
                      </Button>
                    </HStack>
                  </Box>
                )}
              </VStack>
            </VStack>
            </Box>

            {/* Long Course Results */}
            <Box mb={8}>
              <HStack justify="space-between" align="center" mb={4}>
                <Heading size="md" color="blue.600">
                  🏊‍♀️ Long Course (50m Pool)
                </Heading>
                {(selectedStroke || selectedDistance || selectedPoolType) && (
                  <Badge colorScheme="blue" fontSize="sm" px={3} py={1}>
                    {getQuickFilteredData().filter(r => r.pool_type === 'LC').length} of {getLongCourseResults().length} results
                  </Badge>
                )}
              </HStack>
              <TableContainer bg="white" borderRadius="lg" boxShadow="md" overflowX="auto">
                <Table variant="striped" size="sm">
                  <Thead bg="blue.50">
                    <Tr>
                      <Th>Event</Th>
                      <Th>Time</Th>
                      <Th>WA Points</Th>
                      <Th>Date</Th>
                      <Th>Meet Name</Th>
                      <Th>Venue</Th>
                      <Th>Round</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {((selectedStroke || selectedDistance || selectedPoolType) 
                      ? getQuickFilteredData().filter(r => r.pool_type === 'LC')
                      : getLongCourseResults()
                    ).map((record, index) => (
                      <Tr key={index} _hover={{ bg: "blue.25" }}>
                        <Td fontWeight="medium">
                          <VStack align="start" spacing={1}>
                            <HStack>
                              <Badge colorScheme={getStrokeColor(record.stroke)} size="sm">
                                {getStrokeEmoji(record.stroke)} {record.stroke}
                              </Badge>
                              <Text fontWeight="bold">{record.distance}m</Text>
                            </HStack>
                          </VStack>
                        </Td>
                        <Td>
                          <Text fontWeight="bold" color="blue.600" fontSize="lg">
                            {record.time}
                          </Text>
                        </Td>
                        <Td>
                          <Badge colorScheme="orange" variant="solid">
                            {record.wa_points}
                          </Badge>
                        </Td>
                        <Td fontSize="sm" fontWeight="medium">
                          {new Date(record.meet_date).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: '2-digit',
                            year: '2-digit'
                          })}
                        </Td>
                        <Td fontSize="xs" maxW="180px">
                          <Text isTruncated title={record.meet_name || record.event_name}>
                            {record.meet_name || record.event_name}
                          </Text>
                        </Td>
                        <Td fontSize="sm" fontWeight="medium">
                          <HStack spacing={1}>
                            <Text>📍</Text>
                            <Text>{record.venue}</Text>
                          </HStack>
                        </Td>
                        <Td fontSize="xs">
                          <Badge 
                            colorScheme={record.round_type === 'F' ? 'green' : record.round_type === 'H' ? 'yellow' : 'gray'} 
                            variant="outline"
                          >
                            {record.round_type === 'F' ? 'Final' : 
                             record.round_type === 'H' ? 'Heat' : 
                             record.round_type === 'SF' ? 'Semi' : 
                             record.round_type || 'Event'}
                          </Badge>
                        </Td>
                      </Tr>
                    ))}
                  </Tbody>
                </Table>
              </TableContainer>
              {getLongCourseResults().length === 0 && (
                <Text textAlign="center" py={4} color="gray.500">
                  No Long Course results available
                </Text>
              )}
            </Box>

            {/* Short Course Results */}
            <Box>
              <HStack justify="space-between" align="center" mb={4}>
                <Heading size="md" color="purple.600">
                  🏊‍♀️ Short Course (25m Pool)
                </Heading>
                {(selectedStroke || selectedDistance || selectedPoolType) && (
                  <Badge colorScheme="purple" fontSize="sm" px={3} py={1}>
                    {getQuickFilteredData().filter(r => r.pool_type === 'SC').length} of {getShortCourseResults().length} results
                  </Badge>
                )}
              </HStack>
              <TableContainer bg="white" borderRadius="lg" boxShadow="md" overflowX="auto">
                <Table variant="striped" size="sm">
                  <Thead bg="purple.50">
                    <Tr>
                      <Th>Event</Th>
                      <Th>Time</Th>
                      <Th>WA Points</Th>
                      <Th>Date</Th>
                      <Th>Meet Name</Th>
                      <Th>Venue</Th>
                      <Th>Round</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {((selectedStroke || selectedDistance || selectedPoolType) 
                      ? getQuickFilteredData().filter(r => r.pool_type === 'SC')
                      : getShortCourseResults()
                    ).map((record, index) => (
                      <Tr key={index} _hover={{ bg: "purple.25" }}>
                        <Td fontWeight="medium">
                          <VStack align="start" spacing={1}>
                            <HStack>
                              <Badge colorScheme={getStrokeColor(record.stroke)} size="sm">
                                {getStrokeEmoji(record.stroke)} {record.stroke}
                              </Badge>
                              <Text fontWeight="bold">{record.distance}m</Text>
                            </HStack>
                          </VStack>
                        </Td>
                        <Td>
                          <Text fontWeight="bold" color="purple.600" fontSize="lg">
                            {record.time}
                          </Text>
                        </Td>
                        <Td>
                          <Badge colorScheme="orange" variant="solid">
                            {record.wa_points}
                          </Badge>
                        </Td>
                        <Td fontSize="sm" fontWeight="medium">
                          {new Date(record.meet_date).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: '2-digit',
                            year: '2-digit'
                          })}
                        </Td>
                        <Td fontSize="xs" maxW="180px">
                          <Text isTruncated title={record.meet_name || record.event_name}>
                            {record.meet_name || record.event_name}
                          </Text>
                        </Td>
                        <Td fontSize="sm" fontWeight="medium">
                          <HStack spacing={1}>
                            <Text>📍</Text>
                            <Text>{record.venue}</Text>
                          </HStack>
                        </Td>
                        <Td fontSize="xs">
                          <Badge 
                            colorScheme={record.round_type === 'F' ? 'green' : record.round_type === 'H' ? 'yellow' : 'gray'} 
                            variant="outline"
                          >
                            {record.round_type === 'F' ? 'Final' : 
                             record.round_type === 'H' ? 'Heat' : 
                             record.round_type === 'SF' ? 'Semi' : 
                             record.round_type || 'Event'}
                          </Badge>
                        </Td>
                      </Tr>
                    ))}
                  </Tbody>
                </Table>
              </TableContainer>
              {getShortCourseResults().length === 0 && (
                <Text textAlign="center" py={4} color="gray.500">
                  No Short Course results available
                </Text>
              )}
            </Box>
          </Box>
        </VStack>
      )}

      {/* No Data State */}
      {!loading && swimData.length === 0 && !error && (
        <VStack spacing={4} py={10}>
          <Text fontSize="lg" color="gray.500">
            No swim data found. Try refreshing!
          </Text>
        </VStack>
      )}
      </Box>
    </Box>
  );
};

export default KidDashboard;
