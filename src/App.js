import React, { useState, useEffect } from "react";
import Auth from "./Auth";
import { db } from "./firebase";
import { collection, addDoc, updateDoc, doc, onSnapshot, query, where } from "firebase/firestore";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [habits, setHabits] = useState([]);
  const [newHabit, setNewHabit] = useState("");
  const [level, setLevel] = useState(1);
  const [badges, setBadges] = useState([]);

  // Load habits for logged-in user
  useEffect(() => {
    if (user) {
      const q = query(collection(db, "habits"), where("userId", "==", user.uid));
      const unsub = onSnapshot(q, (snapshot) => {
        setHabits(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      });
      return () => unsub();
    }
  }, [user]);

  // Request notification permission
  useEffect(() => {
    if (Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, []);

  const sendReminder = (habitName) => {
    if (Notification.permission === "granted") {
      new Notification("Habit Reminder", {
        body: `Don't forget to complete: ${habitName}`,
        icon: "/icon.png"
      });
    }
  };

  // Add new habit
  const addHabit = async () => {
    if (newHabit.trim() !== "") {
      await addDoc(collection(db, "habits"), {
        name: newHabit,
        completed: false,
        streak: 0,
        userId: user.uid
      });
      sendReminder(newHabit);
      setNewHabit("");
    }
  };

  // Toggle habit completion
  const toggleHabit = async (habit) => {
    const habitRef = doc(db, "habits", habit.id);
    const updated = {
      completed: !habit.completed,
      streak: habit.completed ? 0 : habit.streak + 1
    };
    await updateDoc(habitRef, updated);

    if (updated.streak === 7 && !badges.includes("Bronze")) setBadges([...badges, "Bronze"]);
    if (updated.streak === 30 && !badges.includes("Gold")) setBadges([...badges, "Gold"]);
    if (habits.filter(h => h.completed).length % 10 === 0) setLevel(level + 1);
  };

  // Progress calculation
  const completedCount = habits.filter(h => h.completed).length;
  const progress = habits.length > 0 ? (completedCount / habits.length) * 100 : 0;

  if (!user) return <Auth onAuth={setUser} />;

  return (
    <div className="container">
      <h1>Gamified Habit Tracker</h1>

      <input
        type="text"
        value={newHabit}
        onChange={(e) => setNewHabit(e.target.value)}
        placeholder="Enter a new habit"
      />
      <button onClick={addHabit}>Add Habit</button>

      <div className="progress-container">
        <div className="progress-bar" style={{ width: `${progress}%` }}></div>
      </div>
      <p>{Math.round(progress)}% completed</p>

      <h2>Level: {level}</h2>
      <p>Badges: {badges.join(", ") || "None yet"}</p>

      <ul>
        {habits.map((habit) => (
          <li key={habit.id}>
            <input
              type="checkbox"
              checked={habit.completed}
              onChange={() => toggleHabit(habit)}
            />
            <span style={{ textDecoration: habit.completed ? "line-through" : "none" }}>
              {habit.name}
            </span>
            <span>Streak: {habit.streak} days</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;