import { useState, useEffect } from 'react';
import { Box, Grid, Heading, useToast, Text, Spinner, Center, Button } from '@chakra-ui/react';
import type { SwimData } from '../types';
import { PersonalBests } from './PersonalBests';
import { PerformanceChart } from './PerformanceChart';
import { StrokeAnalysis } from './StrokeAnalysis';
import { StrokeImprovement } from './StrokeImprovement';

const API_BASE_URL = 'http://localhost:8000';

const Dashboard = () => {
  const [swimData, setSwimData] = useState<SwimData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  const loadData = async () => {
    try {
      console.log('Starting loadData...');
      setIsLoading(true);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout
      
      console.log('Making request to:', `${API_BASE_URL}/swimmer/1507205`);
      const response = await fetch(`${API_BASE_URL}/swimmer/1507205`, {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json'
        }
      });
      
      clearTimeout(timeoutId);
      console.log('Response received:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Response not ok:', response.status, errorText);
        if (response.status === 404) {
          throw new Error('Swimmer data not found. Please check the swimmer ID.');
        } else if (response.status >= 500) {
          throw new Error('Server error. Please try again later.');
        } else {
          throw new Error(`Failed to fetch data: ${response.status} - ${errorText || response.statusText}`);
        }
      }

      const data = await response.json();
      console.log('Received data:', data);
      if (!Array.isArray(data)) {
        console.error('Data is not an array:', data);
        throw new Error('Invalid data format received from server');
      }
      console.log('Setting swim data with', data.length, 'items');
      setSwimData(data);
      
      toast({
        title: 'Data loaded successfully',
        description: `Loaded ${data.length} swim records`,
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      
    } catch (error) {
      console.error('Error in loadData:', error);
      toast({
        title: 'Error loading data',
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      console.log('Setting loading to false');
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (isLoading) {
    return (
      <Center h="100vh">
        <Spinner size="xl" />
      </Center>
    );
  }

  return (
    <Box>
      <Box mb={6} display="flex" justifyContent="space-between" alignItems="center">
        <Heading size="lg">SwimBuddy Pro Dashboard 🏊‍♂️</Heading>
        <Button 
          colorScheme="blue"
          onClick={loadData}
          isLoading={isLoading}
          loadingText="Loading..."
        >
          Refresh Data
        </Button>
      </Box>

      {swimData.length === 0 ? (
        <Center>
          <Text>No swimming data available</Text>
        </Center>
      ) : (
        <Grid templateColumns="1fr" gap={8}>
          {/* Personal Bests Section */}
          <Box>
            <PersonalBests data={swimData} />
          </Box>

          {/* Performance Charts */}
          <Grid templateColumns={{ base: "1fr", lg: "repeat(2, 1fr)" }} gap={6}>
            <PerformanceChart data={swimData} />
            <StrokeAnalysis data={swimData} />
          </Grid>

          {/* Stroke Improvement Section */}
          <Box>
            <StrokeImprovement data={swimData} />
          </Box>

          {/* Recent Performances */}
          <Box>
            <Heading size="md" mb={4}>Recent Performances 📊</Heading>
            <Grid templateColumns="repeat(auto-fit, minmax(300px, 1fr))" gap={6}>
              {(() => {
                // Show only the most recent swim for each unique stroke+distance combination
                const eventMap = new Map<string, SwimData>();
                
                // Sort all swims by date (newest first)
                const sortedData = [...swimData]
                  .sort((a, b) => new Date(b.meet_date).getTime() - new Date(a.meet_date).getTime());
                
                // For each swim, only keep the most recent one for each stroke+distance combination
                sortedData.forEach(swim => {
                  const eventKey = `${swim.stroke}-${swim.distance}m`;
                  
                  // Only add if we haven't seen this event type yet (since data is sorted by date, first occurrence is most recent)
                  if (!eventMap.has(eventKey)) {
                    eventMap.set(eventKey, swim);
                  }
                });
                
                // Convert map to array and sort by date again for display
                const mostRecentSwims = Array.from(eventMap.values())
                  .sort((a, b) => new Date(b.meet_date).getTime() - new Date(a.meet_date).getTime());
                
                console.log('Most recent swim per event type:', mostRecentSwims);
                
                return mostRecentSwims.map((data, index) => (
                  <Box 
                    key={`${data.event_name}-${data.time}-${data.meet_date}-${index}`}
                    p={5}
                    bg="white"
                    rounded="lg"
                    shadow="md"
                    transition="transform 0.2s"
                    _hover={{ transform: 'translateY(-2px)', shadow: 'lg' }}
                    border="2px solid"
                    borderColor={
                      data.stroke === 'Freestyle' ? 'blue.200' :
                      data.stroke === 'Backstroke' ? 'green.200' :
                      data.stroke === 'Breaststroke' ? 'purple.200' :
                      data.stroke === 'Butterfly' ? 'orange.200' :
                      'gray.200'
                    }
                  >
                    <Heading size="md" mb={3} color={
                      data.stroke === 'Freestyle' ? 'blue.600' :
                      data.stroke === 'Backstroke' ? 'green.600' :
                      data.stroke === 'Breaststroke' ? 'purple.600' :
                      data.stroke === 'Butterfly' ? 'orange.600' :
                      'gray.600'
                    }>
                      {data.event_name}
                    </Heading>
                    <Text><strong>Time:</strong> {data.time}</Text>
                    <Text><strong>WA Points:</strong> {data.wa_points}</Text>
                    <Text><strong>Date:</strong> {new Date(data.meet_date).toLocaleDateString()}</Text>
                    <Text><strong>Venue:</strong> {data.venue}</Text>
                    <Text><strong>Pool Type:</strong> {data.pool_type}</Text>
                    <Text fontSize="sm" color="gray.600" mt={2}>
                      <strong>{data.stroke}</strong> • <strong>{data.distance}m</strong>
                    </Text>
                  </Box>
                ));
              })()}
            </Grid>
          </Box>
        </Grid>
      )}
    </Box>
  );
};

export default Dashboard;
