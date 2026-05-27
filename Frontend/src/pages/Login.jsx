// import React, { useContext, useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import './signup.css'
// import axios from "axios";
// import LinearProgress from '@mui/material/LinearProgress';
// import { ContextData } from "../Context";

// const Login = () => {
  
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState('')
//   const [isLoading, setIsLoading] = useState(false);

//   const { userData, setUserData } = useContext(ContextData);
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setIsLoading(true);
    
//     try {
//       const response = await axios.post('/login', {
//         email,
//         password
//       })

//       const UserDetails = response.data.user;


//       setUserData(UserDetails);
//       setIsLoading(false);
//       navigate('/')


//     }
//     catch(err) {

//       setIsLoading(false);
//       // setError(err.response.data.message)
//       if (err.response && err.response.data) {
//         setError(err.response.data.message);
//       }

//     }
//   };

//   return (
//     <>
//     {isLoading && <LinearProgress />}
//     <div className='login-page'>
//     <div className="auth-container">
//       <h2>Login</h2>
//       <form onSubmit={handleSubmit}>
//         <input
//           type="email"
//           name="email"
//           placeholder="Email"
//           required
//           value={email}
//           onChange={(e) => {
//             setEmail(e.target.value)
//           }}
//         />
//         <input
//           type="password"
//           name="password"
//           placeholder="Password"
//           value={password}
//           required
//           onChange={(e) => {
//             setPassword(e.target.value)
//           }}
//         />
//         <button type="submit">Login</button>
//       </form>
//       <span className="error">{error}</span>
//       <p>
//         Don't have an account? <Link to="/signup">Sign Up here</Link>
//       </p>
//     </div>
//     </div>
//     </>
//   );
// };

// export default Login;


import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import './signup.css';
import LinearProgress from '@mui/material/LinearProgress';
import { ContextData } from "../Context";
import { apiFetch, setToken } from '../api';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { setUserData } = useContext(ContextData);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const result = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password
        })
      });

      setToken(result.token);
      const userDetails = await apiFetch('/users/me');
      setUserData(userDetails);
      setIsLoading(false);
      navigate('/');
    } catch (err) {
      setIsLoading(false);
      setError(err.message || 'An unexpected error occurred. Please try again.');
    }
  };

  return (
    <>
      {isLoading && <LinearProgress />}
      <div className='login-page'>
        <div className="auth-container">
          <h2>Login</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="email"
              name="email"
              placeholder="Email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={password}
              required
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="submit">Login</button>
          </form>
          <span className="error">{error}</span>
          <p>
            Don't have an account? <Link to="/signup">Sign Up here</Link>
          </p>
        </div>
      </div>
    </>
  );
};

export default Login;
