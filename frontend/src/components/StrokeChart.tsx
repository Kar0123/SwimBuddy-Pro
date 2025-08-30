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

const StrokeChart: React.FC<Props> = ({ data }) => {
  const processData = () => {
    const strokes = Array.from(new Set(data.map(d => d.stroke)));
    const datasets = strokes.map(stroke => {
      const strokeData = data
        .filter(d => d.stroke === stroke)
        .sort((a, b) => new Date(a.meet_date).getTime() - new Date(b.meet_date).getTime());

      return {
        label: stroke,
        data: strokeData.map(d => d.wa_points),
        borderColor: getStrokeColor(stroke),
        tension: 0.1
      };
    });

    const labels = data
      .map(d => new Date(d.meet_date).toLocaleDateString())
      .filter((date, index, self) => self.indexOf(date) === index);

    return { labels, datasets };
  };

  const getStrokeColor = (stroke: string): string => {
    const colors: Record<string, string> = {
      Freestyle: 'rgb(255, 99, 132)',
      Backstroke: 'rgb(54, 162, 235)',
      Breaststroke: 'rgb(75, 192, 192)',
      Butterfly: 'rgb(153, 102, 255)',
      Medley: 'rgb(255, 159, 64)'
    };
    return colors[stroke] || 'rgb(201, 203, 207)';
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const
      },
      title: {
        display: true,
        text: 'WA Points Progression by Stroke'
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  return (
    <Box p={4} bg="white" rounded="lg" shadow="md">
      <Heading size="md" mb={4}>Performance by Stroke</Heading>
      <Line options={options} data={processData()} />
    </Box>
  );
};

export default StrokeChart;
