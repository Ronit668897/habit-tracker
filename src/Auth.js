import React, { useState } from "react";
import { auth } from "./firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import "./Auth.css";

function Auth({ onAuth }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const signup = () => {
    createUserWithEmailAndPassword(auth, email, password)
      .then(user => onAuth(user.user))
      .catch(err => console.error(err));
  };

  const login = () => {
    signInWithEmailAndPassword(auth, email, password)
      .then(user => onAuth(user.user))
      .catch(err => console.error(err));
  };

  return (
    <div className="auth-container">
      <h2>Welcome to Gamified Habit Tracker</h2>
      <form className="auth-form" onSubmit={(e) => e.preventDefault()}>
        <div className="form-group">
          <label>Email</label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            placeholder="Enter your email" 
          />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            placeholder="Enter your password" 
          />
        </div>
        <div className="button-group">
          <button type="button" onClick={signup}>Sign Up</button>
          <button type="button" onClick={login}>Login</button>
        </div>
      </form>
    </div>
  );
}

export default Auth;