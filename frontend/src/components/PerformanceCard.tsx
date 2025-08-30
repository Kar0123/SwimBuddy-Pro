import React from 'react';
import { Box, Text, SimpleGrid, Stat, StatLabel, StatNumber } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import type { SwimData } from '../types';

const MotionBox = motion(Box);

interface Props {
  data: SwimData[];
}

const PerformanceCard: React.FC<Props> = ({ data }) => {
  const getPersonalBests = () => {
    const bests: Record<string, SwimData> = {};
    
    data.forEach(performance => {
      const key = `${performance.stroke}-${performance.distance}`;
      if (!bests[key] || performance.wa_points > bests[key].wa_points) {
        bests[key] = performance;
      }
    });
    
    return Object.values(bests);
  };

  return (
    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
      {getPersonalBests().map((best, index) => (
        <MotionBox
          key={index}
          p={5}
          bg="white"
          rounded="lg"
          shadow="md"
          whileHover={{ scale: 1.02 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
        >
          <Stat>
            <StatLabel fontSize="lg">
              {best.distance}m {best.stroke}
            </StatLabel>
            <StatNumber fontSize="2xl">{best.time}</StatNumber>
            <Text mt={2} color="gray.600">
              WA Points: {best.wa_points}
            </Text>
            <Text fontSize="sm" color="gray.500">
              {new Date(best.meet_date).toLocaleDateString()}
            </Text>
          </Stat>
        </MotionBox>
      ))}
    </SimpleGrid>
  );
};

export default PerformanceCard;
