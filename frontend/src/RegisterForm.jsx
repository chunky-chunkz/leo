import React, { useState } from 'react';

const RegisterForm = ({ isSubmitting }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    company: '',
    postnumber: '',
    city: '',
    schoolClass: '',
    birthdate: '',
    bms: false
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    console.log('=== FORM FIELD CHANGE ===');
    console.log(`Field: ${name}, Value: ${type === 'checkbox' ? checked : value}, Type: ${type}`);
    
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
    
    console.log('Updated form data:', {
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const validateForm = () => {
    console.log('=== FORM VALIDATION START ===');
    console.log('Form data to validate:', formData);
    
    const newErrors = {};
    
    // Required fields validation
    if (!formData.username.trim()) newErrors.username = 'Benutzername ist erforderlich';
    if (!formData.email.trim()) newErrors.email = 'E-Mail ist erforderlich';
    if (!formData.password) newErrors.password = 'Passwort ist erforderlich';
    if (!formData.firstName.trim()) newErrors.firstName = 'Vorname ist erforderlich';
    if (!formData.lastName.trim()) newErrors.lastName = 'Nachname ist erforderlich';
    if (!formData.company.trim()) newErrors.company = 'Firma ist erforderlich';
    if (!formData.postnumber.trim()) newErrors.postnumber = 'Postleitzahl ist erforderlich';
    if (!formData.city.trim()) newErrors.city = 'Stadt ist erforderlich';
    if (!formData.schoolClass.trim()) newErrors.schoolClass = 'Schulklasse ist erforderlich';
    if (!formData.birthdate) newErrors.birthdate = 'Geburtsdatum ist erforderlich';
    
    // Email validation
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'E-Mail ist ungültig';
    }
    
    // Password validation
    if (formData.password && formData.password.length < 8) {
      newErrors.password = 'Passwort muss mindestens 8 Zeichen haben';
    }
    
    // Confirm password validation
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwörter stimmen nicht überein';
    }
    
    // Postnumber validation (should be numeric)
    if (formData.postnumber && !/^\d{4,5}$/.test(formData.postnumber)) {
      newErrors.postnumber = 'Postleitzahl muss 4-5 Ziffern enthalten';
    }
    
    console.log('Validation errors:', newErrors);
    console.log('Form is valid:', Object.keys(newErrors).length === 0);
    console.log('=== FORM VALIDATION END ===');
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    console.log('=== FORM SUBMIT START ===');
    console.log('Form data on submit:', formData);
    
    if (!validateForm()) {
      console.log('Form validation failed, preventing submission');
      e.preventDefault(); // Prevent form submission if validation fails
    } else {
      console.log('Form validation passed, allowing submission');
    }
    console.log('=== FORM SUBMIT END ===');
  };

  return (
    <div className="form-container">
      <h2>Student Registrierung</h2>
      
      {/* Personal Information */}
      <div className="form-section">
        <h3>Persönliche Daten</h3>
        
        <div className="form-group">
          <label htmlFor="firstName">Vorname *:</label>
          <input
            type="text"
            id="firstName"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            disabled={isSubmitting}
            required
          />
          {errors.firstName && <span className="error">{errors.firstName}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="lastName">Nachname *:</label>
          <input
            type="text"
            id="lastName"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            disabled={isSubmitting}
            required
          />
          {errors.lastName && <span className="error">{errors.lastName}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="birthdate">Geburtsdatum *:</label>
          <input
            type="date"
            id="birthdate"
            name="birthdate"
            value={formData.birthdate}
            onChange={handleChange}
            disabled={isSubmitting}
            required
          />
          {errors.birthdate && <span className="error">{errors.birthdate}</span>}
        </div>
      </div>

      {/* Account Information */}
      <div className="form-section">
        <h3>Account Daten</h3>
        
        <div className="form-group">
          <label htmlFor="username">Benutzername *:</label>
          <input
            type="text"
            id="username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            disabled={isSubmitting}
            required
          />
          {errors.username && <span className="error">{errors.username}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="email">E-Mail *:</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            disabled={isSubmitting}
            required
          />
          {errors.email && <span className="error">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="password">Passwort *:</label>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            disabled={isSubmitting}
            required
          />
          {errors.password && <span className="error">{errors.password}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword">Passwort bestätigen *:</label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            disabled={isSubmitting}
            required
          />
          {errors.confirmPassword && <span className="error">{errors.confirmPassword}</span>}
        </div>
      </div>

      {/* School and Company Information */}
      <div className="form-section">
        <h3>Schule und Firma</h3>
        
        <div className="form-group">
          <label htmlFor="company">Firma *:</label>
          <input
            type="text"
            id="company"
            name="company"
            value={formData.company}
            onChange={handleChange}
            disabled={isSubmitting}
            required
          />
          {errors.company && <span className="error">{errors.company}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="schoolClass">Schulklasse *:</label>
          <input
            type="text"
            id="schoolClass"
            name="schoolClass"
            value={formData.schoolClass}
            onChange={handleChange}
            disabled={isSubmitting}
            placeholder="z.B. I22a"
            required
          />
          {errors.schoolClass && <span className="error">{errors.schoolClass}</span>}
        </div>

        <div className="form-group">
          <label>
            <input
              type="checkbox"
              name="bms"
              checked={formData.bms}
              onChange={handleChange}
              disabled={isSubmitting}
            />
            BMS (Berufsmaturitätsschule)
          </label>
        </div>
      </div>

      {/* Address Information */}
      <div className="form-section">
        <h3>Adresse</h3>
        
        <div className="form-group">
          <label htmlFor="postnumber">Postleitzahl *:</label>
          <input
            type="text"
            id="postnumber"
            name="postnumber"
            value={formData.postnumber}
            onChange={handleChange}
            disabled={isSubmitting}
            placeholder="z.B. 8000"
            pattern="[0-9]{4,5}"
            required
          />
          {errors.postnumber && <span className="error">{errors.postnumber}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="city">Stadt *:</label>
          <input
            type="text"
            id="city"
            name="city"
            value={formData.city}
            onChange={handleChange}
            disabled={isSubmitting}
            required
          />
          {errors.city && <span className="error">{errors.city}</span>}
        </div>
      </div>

      <div className="form-group">
        <button 
          type="submit" 
          disabled={isSubmitting}
          onClick={handleSubmit}
        >
          {isSubmitting ? 'Registrierung läuft...' : 'Registrieren'}
        </button>
      </div>

      <style jsx>{`
        .form-container {
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
          background: #f9f9f9;
          border-radius: 8px;
        }
        
        .form-section {
          margin-bottom: 30px;
          padding: 20px;
          background: white;
          border-radius: 6px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .form-section h3 {
          margin-top: 0;
          margin-bottom: 15px;
          color: #333;
          border-bottom: 2px solid #007bff;
          padding-bottom: 5px;
        }
        
        .form-group {
          margin-bottom: 15px;
        }
        
        .form-group label {
          display: block;
          margin-bottom: 5px;
          font-weight: bold;
          color: #555;
        }
        
        .form-group input {
          width: 100%;
          padding: 8px 12px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 14px;
          box-sizing: border-box;
        }
        
        .form-group input:focus {
          outline: none;
          border-color: #007bff;
          box-shadow: 0 0 0 2px rgba(0,123,255,0.25);
        }
        
        .form-group input:disabled {
          background-color: #f5f5f5;
          cursor: not-allowed;
        }
        
        .form-group input[type="checkbox"] {
          width: auto;
          margin-right: 8px;
        }
        
        .error {
          color: #dc3545;
          font-size: 12px;
          margin-top: 5px;
          display: block;
        }
        
        button {
          background-color: #007bff;
          color: white;
          padding: 12px 24px;
          border: none;
          border-radius: 4px;
          font-size: 16px;
          cursor: pointer;
          width: 100%;
        }
        
        button:hover:not(:disabled) {
          background-color: #0056b3;
        }
        
        button:disabled {
          background-color: #6c757d;
          cursor: not-allowed;
        }
        
        h2 {
          text-align: center;
          color: #333;
          margin-bottom: 30px;
        }
      `}</style>
    </div>
  );
};

export default RegisterForm;