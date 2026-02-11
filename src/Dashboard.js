import React from "react";
import { Line } from "react-chartjs-2";

function Dashboard({ habits }) {
  const data = {
    labels: habits.map(h => h.name),
    datasets: [
      {
        label: "Streaks",
        data: habits.map(h => h.streak),
        borderColor: "blue",
        fill: false
      }
    ]
  };

  return (
    <div>
      <h2>Analytics Dashboard</h2>
      <Line data={data} />
    </div>
  );
}

export default Dashboard;