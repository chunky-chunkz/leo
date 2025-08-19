import React, { useState } from 'react';
import styles from './CompanyMapDialog.module.css';
import CompanyMap from './CompanyMap';
import Button from './Button';

export default function CompanyMapDialog({ student }) {
  const [isOpen, setIsOpen] = useState(false);

  const openMap = () => setIsOpen(true);
  const closeMap = () => setIsOpen(false);

  return (
    <>
      <Button type="button" onClick={openMap} className={styles.mapButton}>
        Lehrbetrieb auf Karte anzeigen
      </Button>

      {isOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h2>Standort des Lehrbetriebs</h2>
              <button onClick={closeMap} className={styles.closeButton}>×</button>
            </div>
            <div className={styles.modalBody}>
              <CompanyMap 
                companyName={student.company} 
                city={student.city}
                postnumber={student.postnumber}
              />
            </div>
            <div className={styles.modalFooter}>
              <Button type="button" onClick={closeMap}>Schließen</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
