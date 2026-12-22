import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useActivity } from '../context/ActivityContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { createEquipmentSocket } from '../services/socket';
import { Equipment, SocketConnectionState } from '../types';
import { EQUIPMENT_QUERY_KEYS } from './useEquipment';

export function useEquipmentSocket(): SocketConnectionState {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { recordActivity } = useActivity();
  const queryClient = useQueryClient();
  const [connectionState, setConnectionState] = useState<SocketConnectionState>('OFFLINE');

  useEffect(() => {
    if (!user) {
      setConnectionState('OFFLINE');
      return;
    }

    let hasConnectedOnce = false;
    const socket = createEquipmentSocket();

    const handleConnect = () => {
      setConnectionState('LIVE');
      if (hasConnectedOnce) {
        queryClient.invalidateQueries({ queryKey: EQUIPMENT_QUERY_KEYS.all });
      }
      hasConnectedOnce = true;
    };

    const handleDisconnect = () => {
      setConnectionState('RECONNECTING');
    };

    const handleConnectError = () => {
      setConnectionState('RECONNECTING');
    };

    const handleReconnectAttempt = () => {
      setConnectionState('RECONNECTING');
    };

    const handleCreated = (item: Equipment) => {
      queryClient.invalidateQueries({ queryKey: EQUIPMENT_QUERY_KEYS.all });
      recordActivity({
        equipmentId: item._id,
        equipmentName: item.name,
        action: 'CREATED',
        newStatus: item.status,
      });
      showToast(`Live update: "${item.name}" added`, 'info');
    };

    const handleUpdated = (item: Equipment) => {
      queryClient.setQueryData(EQUIPMENT_QUERY_KEYS.detail(item._id), item);
      queryClient.invalidateQueries({ queryKey: EQUIPMENT_QUERY_KEYS.all });
      recordActivity({
        equipmentId: item._id,
        equipmentName: item.name,
        action: 'UPDATED',
        newStatus: item.status,
      });
      showToast(`Live update: "${item.name}" updated`, 'info');
    };

    const handleStatusChanged = (item: Equipment) => {
      queryClient.setQueryData(EQUIPMENT_QUERY_KEYS.detail(item._id), item);
      queryClient.invalidateQueries({ queryKey: EQUIPMENT_QUERY_KEYS.all });
      recordActivity({
        equipmentId: item._id,
        equipmentName: item.name,
        action: 'STATUS_CHANGED',
        newStatus: item.status,
      });
      showToast(`Live sync: "${item.name}" → ${item.status.replace('_', ' ')}`, 'info');
    };

    const handleDeleted = ({ id }: { id: string }) => {
      queryClient.removeQueries({ queryKey: EQUIPMENT_QUERY_KEYS.detail(id) });
      queryClient.invalidateQueries({ queryKey: EQUIPMENT_QUERY_KEYS.all });
      recordActivity({
        equipmentId: id,
        equipmentName: `Unit ${id.slice(-6).toUpperCase()}`,
        action: 'DELETED',
      });
      showToast('Live update: equipment item removed', 'info');
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.io.on('reconnect_attempt', handleReconnectAttempt);

    socket.on('equipment:created', handleCreated);
    socket.on('equipment:updated', handleUpdated);
    socket.on('equipment:statusChanged', handleStatusChanged);
    socket.on('equipment:deleted', handleDeleted);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.io.off('reconnect_attempt', handleReconnectAttempt);

      socket.off('equipment:created', handleCreated);
      socket.off('equipment:updated', handleUpdated);
      socket.off('equipment:statusChanged', handleStatusChanged);
      socket.off('equipment:deleted', handleDeleted);
      socket.disconnect();
    };
  }, [user, queryClient, showToast, recordActivity]);

  return connectionState;
}
