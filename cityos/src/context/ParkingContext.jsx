/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext } from 'react';
import { api } from '../services/mockApi';
import { useApiQuery } from '../hooks/useApiQuery';

const ParkingContext = createContext(null);

export const ParkingProvider = ({ children }) => {
  const { data, setData, loading, error, refetch } = useApiQuery(api.parking.getSpots);
  const parkingSpots = data || [];

  // Spot toggle via Mock API — sirf Citizen ke liye allowed
  const toggleSpot = async (id, userRole) => {
    try {
      const updated = await api.parking.toggleSpot(id, userRole);
      setData(updated);
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const availableCount = parkingSpots.filter((s) => s.status === 'available').length;

  return (
    <ParkingContext.Provider value={{ parkingSpots, loading, error, refetch, toggleSpot, availableCount }}>
      {children}
    </ParkingContext.Provider>
  );
};

export const useParking = () => useContext(ParkingContext);
