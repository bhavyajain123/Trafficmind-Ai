import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './queryClient';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { SocketProvider } from '../context/SocketContext';
export default function Providers({children}:{children:ReactNode}){return <QueryClientProvider client={queryClient}><ThemeProvider><AuthProvider><SocketProvider>{children}</SocketProvider></AuthProvider></ThemeProvider></QueryClientProvider>}
