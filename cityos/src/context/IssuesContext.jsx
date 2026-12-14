/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext } from 'react';
import { api } from '../services/mockApi';
import { useApiQuery } from '../hooks/useApiQuery';

const IssuesContext = createContext(null);

export const IssuesProvider = ({ children }) => {
  const { data, setData, loading, error, refetch } = useApiQuery(api.issues.getAll);
  const issues = data || [];

  // Citizen — naya issue add karo via Mock API
  const addIssue = async (title, location, reportedBy = 'citizen') => {
    const updated = await api.issues.create({ title, location, reportedBy });
    setData(updated);
  };

  // Admin — issue ka status update karo via Mock API
  const updateStatus = async (issueId, newStatus) => {
    const updated = await api.issues.updateStatus(issueId, newStatus);
    setData(updated);
  };

  // Stats calculate karo — Admin dashboard ke liye
  const resolvedCount = issues.filter((i) => i.status === 'Resolved').length;
  const stats = {
    total:      issues.length,
    open:       issues.filter((i) => i.status === 'Open').length,
    inProgress: issues.filter((i) => i.status === 'In Progress').length,
    resolved:   resolvedCount,
    percent:    issues.length ? Math.round((resolvedCount / issues.length) * 100) : 0,
  };

  return (
    <IssuesContext.Provider value={{ issues, loading, error, refetch, addIssue, updateStatus, stats }}>
      {children}
    </IssuesContext.Provider>
  );
};

export const useIssues = () => useContext(IssuesContext);
