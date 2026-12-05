import React, { createContext, useCallback, useMemo, useState } from 'react';
import { DialogProps } from '@mui/material';
import Notificacion, { NotificacionProps } from '../../components/Notificacion';
import ModalGenerico, { ModalGenericoProps } from '../../components/ModalGenerico';

export type ShowNotificationParams = {
  content: string | React.ReactNode;
  severity: 'error' | 'info' | 'success' | 'warning';
  duration?: number;
  /** Acción a la derecha del snackbar, por ejemplo "IMPRIMIR RECIBO" */
  action?: { label: string; onClick: () => void };
};

export type ShowModalParams = {
  content: string | React.ReactNode;
  title: string;
  maxWidth?: DialogProps['maxWidth'];
};

export type ViewContextType = {
  notification: { show: (params: ShowNotificationParams) => void; hide: () => void };
  modal: { show: (params: ShowModalParams) => void; hide: () => void };
};

export const ViewContext = createContext<ViewContextType>({
  notification: { show: () => {}, hide: () => {} },
  modal: { show: () => {}, hide: () => {} },
});

const ViewProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notification, setNotification] = useState<Omit<NotificacionProps, 'onClose'>>({
    open: false,
    content: '',
    severity: 'info',
  });
  const [modal, setModal] = useState<Omit<ModalGenericoProps, 'onClose'>>({
    open: false,
    content: '',
    title: '',
  });

  const hideNotification = useCallback(
    () => setNotification((n) => ({ ...n, open: false })),
    [],
  );
  const showNotification = useCallback(
    (params: ShowNotificationParams) => setNotification({ ...params, open: true }),
    [],
  );
  const hideModal = useCallback(() => setModal((m) => ({ ...m, open: false })), []);
  const showModal = useCallback(
    (params: ShowModalParams) => setModal({ ...params, open: true }),
    [],
  );

  const value = useMemo(
    () => ({
      notification: { show: showNotification, hide: hideNotification },
      modal: { show: showModal, hide: hideModal },
    }),
    [showNotification, hideNotification, showModal, hideModal],
  );

  return (
    <ViewContext.Provider value={value}>
      {children}
      <Notificacion {...notification} onClose={hideNotification} />
      <ModalGenerico {...modal} onClose={hideModal} />
    </ViewContext.Provider>
  );
};

export default ViewProvider;
