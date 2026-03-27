/**
 * AdBanner - Banner de publicidad
 * NewsPro Portal - Advertisement Banner Component
 */

import React, { useEffect, useState } from 'react';
import ApiClient from '../../api/client';
import { X } from 'lucide-react';

interface AdBannerProps {
  position: 'top' | 'sidebar' | 'footer' | 'popup';
  onClose?: () => void;
}

export const AdBanner: React.FC<AdBannerProps> = ({ position, onClose }) => {
  const [ads, setAds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentAdIndex, setCurrentAdIndex] = useState(0);

  useEffect(() => {
    loadAds();
  }, [position]);

  const loadAds = async () => {
    try {
      const response = await ApiClient.getAds(position);
      if (response.success) {
        setAds(response.data || []);
      }
    } catch (err) {
      console.error('Error loading ads:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdClick = async (ad: any) => {
    try {
      await ApiClient.recordAdClick(ad.id);
      if (ad.link_destino) {
        window.open(ad.link_destino, '_blank');
      }
    } catch (err) {
      console.error('Error recording ad click:', err);
    }
  };

  if (loading || ads.length === 0) {
    return null;
  }

  const currentAd = ads[currentAdIndex % ads.length];

  const bannerContent = (
    <div className="relative group">
      <img
        src={currentAd.imagen_url}
        alt={currentAd.titulo || currentAd.cliente}
        className="w-full h-auto cursor-pointer hover:opacity-90 transition"
        onClick={() => handleAdClick(currentAd)}
      />
      <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-2 text-xs opacity-0 group-hover:opacity-100 transition">
        {currentAd.cliente}
      </div>
    </div>
  );

  if (position === 'popup') {
    return (
      <div className="fixed bottom-4 right-4 w-80 bg-white rounded-lg shadow-lg z-50 animate-slide-in">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 p-1 hover:bg-gray-100 rounded z-10"
        >
          <X className="h-5 w-5 text-gray-600" />
        </button>
        <div onClick={() => handleAdClick(currentAd)}>{bannerContent}</div>
      </div>
    );
  }

  return <div className="w-full">{bannerContent}</div>;
};

export default AdBanner;
