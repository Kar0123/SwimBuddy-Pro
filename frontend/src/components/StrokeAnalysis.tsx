import React from 'react';
import { Box, Heading } from '@chakra-ui/react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import type { SwimData } from '../types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface Props {
  data: SwimData[];
}

export const StrokeAnalysis: React.FC<Props> = ({ data }) => {
  // Group data by stroke
  const strokeData = data.reduce((acc, curr) => {
    if (!acc[curr.stroke]) {
      acc[curr.stroke] = [];
    }
    acc[curr.stroke].push(curr.wa_points);
    return acc;
  }, {} as Record<string, number[]>);

  // Calculate average points per stroke
  const strokes = Object.keys(strokeData);
  const averagePoints = strokes.map(stroke => 
    strokeData[stroke].reduce((sum, points) => sum + points, 0) / strokeData[stroke].length
  );

  const chartData = {
    labels: strokes,
    datasets: [
      {
        label: 'Average WA Points by Stroke',
        data: averagePoints,
        backgroundColor: [
          'rgba(255, 99, 132, 0.5)',
          'rgba(54, 162, 235, 0.5)',
          'rgba(255, 206, 86, 0.5)',
          'rgba(75, 192, 192, 0.5)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Average Performance by Stroke'
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Average WA Points'
        }
      }
    }
  };

  return (
    <Box p={4} bg="white" rounded="lg" shadow="md">
      <Heading size="md" mb={4}>Stroke Analysis</Heading>
      <Bar data={chartData} options={options} />
    </Box>
  );
};
