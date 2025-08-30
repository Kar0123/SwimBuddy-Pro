import React from 'react';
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
import { Box, Heading } from '@chakra-ui/react';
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

const TimelineChart: React.FC<Props> = ({ data }) => {
  const processData = () => {
    const sortedData = [...data].sort(
      (a, b) => new Date(a.meet_date).getTime() - new Date(b.meet_date).getTime()
    );

    return {
      labels: sortedData.map(d => new Date(d.meet_date).toLocaleDateString()),
      datasets: [{
        label: 'Meet Performance',
        data: sortedData.map(d => d.wa_points),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.1,
        pointRadius: 6,
        pointHoverRadius: 8
      }]
    };
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const
      },
      title: {
        display: true,
        text: 'Performance Timeline'
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const dataPoint = data[context.dataIndex];
            return [
              `WA Points: ${context.raw}`,
              `${dataPoint.event_name}`,
              `Venue: ${dataPoint.venue}`
            ];
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'WA Points'
        }
      },
      x: {
        title: {
          display: true,
          text: 'Meet Date'
        }
      }
    }
  };

  return (
    <Box p={4} bg="white" rounded="lg" shadow="md">
      <Heading size="md" mb={4}>Performance Timeline</Heading>
      <Line options={options} data={processData()} />
    </Box>
  );
};

export default TimelineChart;
