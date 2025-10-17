import React from 'react';
import { Client } from '../types';
import { PIPELINE_STAGES } from '../constants';
import KanbanColumn from './KanbanColumn';

interface KanbanBoardProps {
  clients: Client[];
  onClientSelect: (client: Client) => void;
}

const KanbanBoard: React.FC<KanbanBoardProps> = ({ clients, onClientSelect }) => {
  return (
    <div className="flex overflow-x-auto gap-6 pb-4">
      {PIPELINE_STAGES.map((stage) => {
        const clientsInStage = clients.filter((client) => client.stage === stage);
        return <KanbanColumn key={stage} stage={stage} clients={clientsInStage} onClientSelect={onClientSelect} />;
      })}
    </div>
  );
};

export default KanbanBoard;