import React from 'react';
import { Box, Heading, Text, VStack, HStack, Select, Button } from '@chakra-ui/react';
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
import { Line } from 'react-chartjs-2';
import zoomPlugin from 'chartjs-plugin-zoom';
import 'chartjs-adapter-date-fns';
import type { SwimData } from '../types';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  TimeScale,
  zoomPlugin
);

interface StrokeImprovementProps {
  data: SwimData[];
}

export const StrokeImprovement: React.FC<StrokeImprovementProps> = ({ data }) => {
  const [selectedDistance, setSelectedDistance] = React.useState<number>(50);
  const [selectedStroke, setSelectedStroke] = React.useState<string>('');
  const chartRef = React.useRef<any>(null);
  
  // Convert time string to seconds for proper sorting and Y-axis scaling
  const timeToSeconds = (timeStr: string): number => {
    // Handle formats like "32.14", "1:02.45", "2:15.30"
    const parts = timeStr.split(':');
    if (parts.length === 1) {
      // Format: "32.14" (seconds only)
      return parseFloat(timeStr);
    } else if (parts.length === 2) {
      // Format: "1:02.45" (minutes:seconds)
      const minutes = parseInt(parts[0]);
      const seconds = parseFloat(parts[1]);
      return minutes * 60 + seconds;
    } else if (parts.length === 3) {
      // Format: "1:02:15.30" (hours:minutes:seconds) - rare for swimming
      const hours = parseInt(parts[0]);
      const minutes = parseInt(parts[1]);
      const seconds = parseFloat(parts[2]);
      return hours * 3600 + minutes * 60 + seconds;
    }
    return 0;
  };

  // Get available distances and strokes
  const availableDistances = React.useMemo(() => {
    const distances = [...new Set(data.map(swim => swim.distance))].sort((a, b) => a - b);
    return distances;
  }, [data]);

  const availableStrokes = React.useMemo(() => {
    const strokes = [...new Set(data.map(swim => swim.stroke))].sort();
    return strokes;
  }, [data]);

  // Auto-select first stroke if none selected
  React.useEffect(() => {
    if (!selectedStroke && availableStrokes.length > 0) {
      setSelectedStroke(availableStrokes[0]);
    }
  }, [availableStrokes, selectedStroke]);

  // Process data for the specific stroke and distance - chronological order for performance analysis
  const chartData = React.useMemo(() => {
    if (!selectedStroke) return { datasets: [], labels: [] };

    // Filter data by selected distance and stroke
    const filteredData = data
      .filter(swim => swim.distance === selectedDistance && swim.stroke === selectedStroke)
      .map(swim => {
        const swimDate = new Date(swim.meet_date);
        return {
          date: swimDate,
          dateLabel: swimDate.toLocaleDateString('en-GB', { 
            day: '2-digit', 
            month: 'short', 
            year: '2-digit' 
          }),
          y: timeToSeconds(swim.time), // Convert to seconds for proper Y-axis scaling
          originalTime: swim.time,
          dateString: swim.meet_date,
          venue: swim.venue,
          waPoints: swim.wa_points
        };
      })
      .sort((a, b) => a.date.getTime() - b.date.getTime()); // Sort chronologically for performance tracking

    console.log('Chart data points (chronological):', filteredData); // Debug log

    if (filteredData.length === 0) {
      return { datasets: [], labels: [] };
    }

    const dataset = {
      label: `${selectedDistance}m ${selectedStroke}`,
      data: filteredData.map(item => item.y), // Using time in seconds for proper scaling
      borderColor: '#3182CE',
      backgroundColor: '#3182CE20',
      tension: 0.1,
      pointRadius: 6,
      pointHoverRadius: 8,
      borderWidth: 3,
      pointBackgroundColor: '#3182CE',
      pointBorderColor: '#ffffff',
      pointBorderWidth: 2,
    };

    return {
      labels: filteredData.map(item => item.dateLabel),
      datasets: [dataset],
      rawData: filteredData
    };
  }, [data, selectedDistance, selectedStroke]);

  const resetZoom = () => {
    if (chartRef.current) {
      chartRef.current.resetZoom();
    }
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // Hide legend as we have title
      },
      title: {
        display: true,
        text: `${selectedDistance}m ${selectedStroke} - Performance Graph`,
        font: {
          size: 18,
          weight: 'bold' as const
        },
        padding: 20
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            const rawData = (chartData as any).rawData;
            const dataPoint = rawData[context.dataIndex];
            return `Time: ${dataPoint.originalTime} (${dataPoint.waPoints} points)`;
          },
          afterLabel: function(context: any) {
            const rawData = (chartData as any).rawData;
            const dataPoint = rawData[context.dataIndex];
            return `Venue: ${dataPoint.venue}`;
          },
          title: function(context: any) {
            const rawData = (chartData as any).rawData;
            const dataPoint = rawData[context.dataIndex];
            return new Date(dataPoint.dateString).toLocaleDateString('en-GB');
          }
        },
        backgroundColor: 'rgba(0,0,0,0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: '#3182CE',
        borderWidth: 1
      },
      zoom: {
        pan: {
          enabled: true,
          mode: 'x' as const,
        },
        zoom: {
          wheel: {
            enabled: true,
          },
          pinch: {
            enabled: true
          },
          drag: {
            enabled: true,
            borderColor: '#3182CE',
            borderWidth: 2,
            backgroundColor: 'rgba(49, 130, 206, 0.1)'
          },
          mode: 'x' as const,
        }
      }
    },
    scales: {
      x: {
        type: 'category' as const,
        title: {
          display: true,
          text: 'Date',
          font: {
            size: 14,
            weight: 'bold' as const
          }
        },
        grid: {
          color: 'rgba(0,0,0,0.1)'
        },
        ticks: {
          maxTicksLimit: 8,
          autoSkip: true,
          maxRotation: 45,
          minRotation: 0
        }
      },
      y: {
        title: {
          display: true,
          text: 'Swimming Time',
          font: {
            size: 14,
            weight: 'bold' as const
          }
        },
        ticks: {
          // Convert seconds back to time format for display
          callback: function(value: any) {
            const seconds = parseFloat(value);
            if (seconds < 60) {
              return seconds.toFixed(2) + 's';
            } else if (seconds < 3600) {
              const mins = Math.floor(seconds / 60);
              const secs = (seconds % 60).toFixed(2);
              return `${mins}:${secs.padStart(5, '0')}`;
            } else {
              const hours = Math.floor(seconds / 3600);
              const mins = Math.floor((seconds % 3600) / 60);
              const secs = (seconds % 60).toFixed(2);
              return `${hours}:${mins.toString().padStart(2, '0')}:${secs.padStart(5, '0')}`;
            }
          }
        },
        grid: {
          color: 'rgba(0,0,0,0.1)'
        },
        type: 'linear' as const, // Use linear scale for proper time progression
        reverse: true // Reverse so faster times (lower values) are at the top
      }
    },
    interaction: {
      intersect: false,
      mode: 'nearest' as const,
    },
  };

  // Generate swim data table - chronological order for performance tracking
  const swimData = React.useMemo(() => {
    if (!selectedStroke) return [];

    return data
      .filter(swim => swim.distance === selectedDistance && swim.stroke === selectedStroke)
      .sort((a, b) => new Date(a.meet_date).getTime() - new Date(b.meet_date).getTime()) // Sort chronologically
      .map((swim, index) => ({
        ...swim,
        sequence: index + 1 // Show sequence number (1st swim, 2nd swim, etc.)
      }));
  }, [data, selectedDistance, selectedStroke]);

  return (
    <Box p={6} bg="white" rounded="lg" shadow="md">
      <VStack spacing={6} align="stretch">
        {/* Controls */}
        <HStack justify="space-between" align="center" wrap="wrap" spacing={4}>
          <Heading size="md">Personal Best Times - Performance Analysis 🏊‍♂️</Heading>
          <HStack spacing={3}>
            <Select
              value={selectedDistance}
              onChange={(e) => setSelectedDistance(parseInt(e.target.value))}
              width="auto"
              size="sm"
            >
              {availableDistances.map(distance => (
                <option key={distance} value={distance}>
                  {distance}m
                </option>
              ))}
            </Select>
            <Select
              value={selectedStroke}
              onChange={(e) => setSelectedStroke(e.target.value)}
              width="auto"
              size="sm"
            >
              {availableStrokes.map(stroke => (
                <option key={stroke} value={stroke}>
                  {stroke}
                </option>
              ))}
            </Select>
            <Button size="sm" onClick={resetZoom} colorScheme="blue" variant="outline">
              Reset Zoom
            </Button>
          </HStack>
        </HStack>

        {chartData.datasets.length > 0 && chartData.datasets[0].data.length > 0 ? (
          <>
            {/* Instructions */}
            <Text fontSize="sm" color="gray.600" textAlign="center">
              Drag to Zoom, scroll wheel to zoom, right click to reset
            </Text>

            {/* Chart */}
            <Box height="500px" border="1px" borderColor="gray.200" rounded="md" p={4}>
              <Line ref={chartRef} data={chartData} options={chartOptions} />
            </Box>

            {/* Swim Data Table */}
            <Box>
              <Heading size="sm" mb={4}>Swims in Chronological Order (Performance Over Time)</Heading>
              <Box overflowX="auto">
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f7fafc' }}>
                      <th style={{ padding: '8px', border: '1px solid #e2e8f0', textAlign: 'left' }}>#</th>
                      <th style={{ padding: '8px', border: '1px solid #e2e8f0', textAlign: 'left' }}>Time</th>
                      <th style={{ padding: '8px', border: '1px solid #e2e8f0', textAlign: 'left' }}>Points</th>
                      <th style={{ padding: '8px', border: '1px solid #e2e8f0', textAlign: 'left' }}>Date</th>
                      <th style={{ padding: '8px', border: '1px solid #e2e8f0', textAlign: 'left' }}>Venue</th>
                      <th style={{ padding: '8px', border: '1px solid #e2e8f0', textAlign: 'left' }}>Pool</th>
                    </tr>
                  </thead>
                  <tbody>
                    {swimData.map((swim, index) => (
                      <tr key={index} style={{ backgroundColor: index % 2 === 0 ? 'white' : '#f8f9fa' }}>
                        <td style={{ padding: '8px', border: '1px solid #e2e8f0' }}>{swim.sequence}</td>
                        <td style={{ padding: '8px', border: '1px solid #e2e8f0', fontWeight: 'bold' }}>{swim.time}</td>
                        <td style={{ padding: '8px', border: '1px solid #e2e8f0' }}>{swim.wa_points}</td>
                        <td style={{ padding: '8px', border: '1px solid #e2e8f0' }}>
                          {new Date(swim.meet_date).toLocaleDateString('en-GB')}
                        </td>
                        <td style={{ padding: '8px', border: '1px solid #e2e8f0' }}>{swim.venue}</td>
                        <td style={{ padding: '8px', border: '1px solid #e2e8f0' }}>{swim.pool_type}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Box>
            </Box>

            {swimData.length === 0 && (
              <Text textAlign="center" color="gray.500">
                No swim data available for {selectedDistance}m {selectedStroke}
              </Text>
            )}
          </>
        ) : (
          <Text textAlign="center" color="gray.500">
            No data available for {selectedDistance}m {selectedStroke}
          </Text>
        )}
      </VStack>
    </Box>
  );
};
