import React from 'react';
import { Form, useActionData, useNavigation } from 'react-router-dom';
import { signUp } from './auth'; // Correct import path
import RegisterForm from './RegisterForm';

const RegisterRoute = () => {
  const actionData = useActionData();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';

  const clientAction = async (formData) => {
    try {
      const formValues = Object.fromEntries(formData);
      console.log('Sending registration data:', formValues);
      
      // Include any required fields that the backend might be expecting
      const result = await signUp({
        username: formValues.username,
        email: formValues.email,
        password: formValues.password,
        role: 'student' // Make sure role is included if backend expects it
      }, 'student');
      
      return { success: true, data: result };
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: error.message };
    }
  };

  return (
    <div className="register-container">
      <h1>Register as a Student</h1>
      <Form method="post" action="/register" onSubmit={(e) => {
        // This prevents default form submission and handles it through React Router
        const formData = new FormData(e.target);
        clientAction(formData);
      }}>
        <RegisterForm isSubmitting={isSubmitting} />
        {actionData?.error && (
          <div className="error-message">{actionData.error}</div>
        )}
        {actionData?.success && (
          <div className="success-message">Registration successful!</div>
        )}
      </Form>
    </div>
  );
};

export default RegisterRoute;