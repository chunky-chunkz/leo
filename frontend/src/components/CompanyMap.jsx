import React, { useState, useEffect } from 'react';
import styles from './CompanyMap.module.css';

export default function CompanyMap({ companyName, city, postnumber, directMapUrl = null }) {
  const [mapUrl, setMapUrl] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    if (directMapUrl) {
      // Wenn ein direkter Link übergeben wird, wandeln wir ihn in einen einbettbaren Link um
      // Format umwandeln: https://maps.app.goo.gl/... in https://www.google.com/maps/embed...
      let embeddableUrl;
      
      if (directMapUrl.includes('maps.app.goo.gl')) {
        // Wir verwenden die vollständige Adresse für den eingebetteten Link
        const searchQuery = encodeURIComponent(`${companyName} ${city || ''} ${postnumber || ''}`);
        embeddableUrl = `https://www.google.com/maps?q=${searchQuery}&output=embed`;
      } else {
        // Falls bereits ein einbettbarer Link übergeben wird
        embeddableUrl = directMapUrl;
      }
      
      setMapUrl(embeddableUrl);
      setIsLoading(false);
    } else if (companyName && (city || postnumber)) {
      // Build search query from company and location info
      const searchQuery = encodeURIComponent(`${companyName} ${city || ''} ${postnumber || ''}`);
      setMapUrl(`https://maps.google.com/maps?q=${searchQuery}&output=embed`);
      setIsLoading(false);
    } else {
      setError('Keine ausreichenden Standortinformationen vorhanden');
      setIsLoading(false);
    }
  }, [companyName, city, postnumber, directMapUrl]);

  if (isLoading) {
    return <div className={styles.loading}>Karte wird geladen...</div>;
  }

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  return (
    <div className={styles.mapContainer}>
      <h3>Standort des Lehrbetriebs</h3>      <div className={styles.mapWrapper}>
        <iframe
          src={mapUrl}
          className={styles.map}
          title="Standort des Lehrbetriebs"
          allowFullScreen
        ></iframe>
      </div>
    </div>
  );
}
