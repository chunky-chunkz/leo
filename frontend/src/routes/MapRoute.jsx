import React from 'react';
import { useLoaderData } from 'react-router-dom';
import styles from './MapRoute.module.css';
import CompanyMap from '../components/CompanyMap';

export default function MapRoute() {
  const data = useLoaderData();

  return (
    <div className={styles.container}>
      <h1>Standort des Lehrbetriebs</h1>
      <div className={styles.mapContainer}>
        <CompanyMap 
          companyName="ICT Berufsbildungscenter AG"
          city="Zürich" 
          postnumber="8042"
          directMapUrl="https://maps.app.goo.gl/fWpPUKgH5brhdRLD7"
        />
      </div>
    </div>
  );
}

// Loader-Funktion für die Route
async function loader() {
  // Später könnte hier die Lehrbetriebsadresse des angemeldeten Studenten geladen werden
  return {
    companyName: "ICT Berufsbildungscenter AG",
    city: "Zürich", 
    postnumber: "8042",
    address: "Max-Högger-Strasse 2, 8048 Zürich"
  };
}

MapRoute.loader = loader;
