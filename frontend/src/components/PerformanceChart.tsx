import React from 'react';
import { Box, Heading } from '@chakra-ui/react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import type { SwimData } from '../types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface Props {
  data: SwimData[];
}

export const PerformanceChart: React.FC<Props> = ({ data }) => {
  const chartData = {
    labels: data.map(d => new Date(d.meet_date).toLocaleDateString()),
    datasets: [
      {
        label: 'WA Points',
        data: data.map(d => d.wa_points),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.1
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Performance Progression'
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'WA Points'
        }
      }
    }
  };

  return (
    <Box p={4} bg="white" rounded="lg" shadow="md">
      <Heading size="md" mb={4}>Performance Progression</Heading>
      <Line data={chartData} options={options} />
    </Box>
  );
};
