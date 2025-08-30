import React from 'react';
import { IconButton, Tooltip } from '@chakra-ui/react';
import { RepeatIcon } from '@chakra-ui/icons';

interface Props {
  onClick: () => void;
  isLoading: boolean;
}

const RefreshButton: React.FC<Props> = ({ onClick, isLoading }) => {
  return (
    <Tooltip label="Refresh data">
      <IconButton
        aria-label="Refresh data"
        icon={<RepeatIcon />}
        onClick={onClick}
        isLoading={isLoading}
        variant="outline"
        colorScheme="blue"
      />
    </Tooltip>
  );
};

export default RefreshButton;
