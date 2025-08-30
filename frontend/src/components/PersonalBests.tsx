import React, { useEffect } from 'react';
import { Box, Heading, Text, SimpleGrid, VStack, HStack, Badge } from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import type { SwimData } from '../types';

const MotionBox = motion(Box);

interface Props {
  data: SwimData[];
  previousData?: SwimData[];
}

export const PersonalBests: React.FC<Props> = ({ data, previousData = [] }) => {
  // First, deduplicate the data by creating a unique key for each swim
  const uniqueData = data.filter((swim, index, arr) => {
    const uniqueKey = `${swim.stroke}-${swim.distance}m-${swim.time}-${swim.wa_points}-${swim.meet_date}`;
    return arr.findIndex(s => `${s.stroke}-${s.distance}m-${s.time}-${s.wa_points}-${s.meet_date}` === uniqueKey) === index;
  });

  // Group by stroke+distance combination and find best times (fastest time = highest WA points)
  const personalBests = uniqueData.reduce((acc, curr) => {
    const key = `${curr.stroke}-${curr.distance}m`;
    if (!acc[key] || curr.wa_points > acc[key].wa_points) {
      acc[key] = curr;
    }
    return acc;
  }, {} as Record<string, SwimData>);

  // Debug: Log the personal bests to see if there are duplicates
  console.log('Unique swim data count:', uniqueData.length);
  console.log('Original swim data count:', data.length);
  console.log('Personal Bests Keys:', Object.keys(personalBests));

  // Check for new personal bests
  useEffect(() => {
    const uniquePreviousData = previousData.filter((swim, index, arr) => {
      const uniqueKey = `${swim.stroke}-${swim.distance}m-${swim.time}-${swim.wa_points}-${swim.meet_date}`;
      return arr.findIndex(s => `${s.stroke}-${s.distance}m-${s.time}-${s.wa_points}-${s.meet_date}` === uniqueKey) === index;
    });

    const previousBests = uniquePreviousData.reduce((acc, curr) => {
      const key = `${curr.stroke}-${curr.distance}m`;
      if (!acc[key] || curr.wa_points > acc[key].wa_points) {
        acc[key] = curr;
      }
      return acc;
    }, {} as Record<string, SwimData>);

    // Celebrate new personal bests
    Object.entries(personalBests).forEach(([key, current]) => {
      const previous = previousBests[key];
      if (!previous || current.wa_points > previous.wa_points) {
        celebrateNewPB();
      }
    });
  }, [data, previousData, personalBests]);

  const celebrateNewPB = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  // Sort personal bests by stroke type and distance for better organization
  const sortedPersonalBests = Object.entries(personalBests).sort(([, a], [, b]) => {
    // First sort by stroke type
    if (a.stroke !== b.stroke) {
      const strokeOrder = ['Freestyle', 'Backstroke', 'Breaststroke', 'Butterfly'];
      return strokeOrder.indexOf(a.stroke) - strokeOrder.indexOf(b.stroke);
    }
    // Then sort by distance
    return a.distance - b.distance;
  });

  return (
    <Box>
      <Heading size="md" mb={4}>Personal Bests 🏆</Heading>
      <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={4}>
        <AnimatePresence>
          {sortedPersonalBests.map(([key, pb]) => (
            <MotionBox
              key={key}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.3 }}
              p={4}
              bg="white"
              rounded="lg"
              shadow="md"
              border="2px solid"
              borderColor={
                pb.stroke === 'Freestyle' ? 'blue.400' :
                pb.stroke === 'Backstroke' ? 'green.400' :
                pb.stroke === 'Breaststroke' ? 'purple.400' :
                pb.stroke === 'Butterfly' ? 'orange.400' :
                'yellow.400'
              }
              _hover={{ transform: 'scale(1.02)', transition: 'all 0.2s ease' }}
            >
              <VStack align="start" spacing={2}>
                <HStack justify="space-between" w="full">
                  <Heading size="sm" color={
                    pb.stroke === 'Freestyle' ? 'blue.600' :
                    pb.stroke === 'Backstroke' ? 'green.600' :
                    pb.stroke === 'Breaststroke' ? 'purple.600' :
                    pb.stroke === 'Butterfly' ? 'orange.600' :
                    'gray.600'
                  }>
                    {pb.distance}m {pb.stroke}
                  </Heading>
                  <Badge colorScheme={
                    pb.stroke === 'Freestyle' ? 'blue' :
                    pb.stroke === 'Backstroke' ? 'green' :
                    pb.stroke === 'Breaststroke' ? 'purple' :
                    pb.stroke === 'Butterfly' ? 'orange' :
                    'gray'
                  }>
                    {pb.pool_type}
                  </Badge>
                </HStack>
                
                <Text fontSize="2xl" fontWeight="bold" color={
                  pb.stroke === 'Freestyle' ? 'blue.700' :
                  pb.stroke === 'Backstroke' ? 'green.700' :
                  pb.stroke === 'Breaststroke' ? 'purple.700' :
                  pb.stroke === 'Butterfly' ? 'orange.700' :
                  'gray.700'
                }>
                  {pb.time}
                </Text>
                
                <HStack justify="space-between" w="full">
                  <Text fontSize="sm" fontWeight="bold" color={
                    pb.stroke === 'Freestyle' ? 'blue.600' :
                    pb.stroke === 'Backstroke' ? 'green.600' :
                    pb.stroke === 'Breaststroke' ? 'purple.600' :
                    pb.stroke === 'Butterfly' ? 'orange.600' :
                    'purple.600'
                  }>
                    {pb.wa_points} pts
                  </Text>
                  <Text fontSize="xs" color="gray.500">
                    {new Date(pb.meet_date).toLocaleDateString('en-GB')}
                  </Text>
                </HStack>
                
                <Text fontSize="xs" color="gray.600" fontWeight="medium" noOfLines={2}>
                  📍 {pb.venue}
                </Text>
              </VStack>
            </MotionBox>
          ))}
        </AnimatePresence>
      </SimpleGrid>
    </Box>
  );
};
