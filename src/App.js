import React from "react"
import './App.css';
import GridBotPanel from './components/GridBotPanel';
import { ToastContainer } from "react-toastify";

function App() {
    return (
        <div className="App">
            <GridBotPanel />
            <ToastContainer />
        </div>
    );
}

export default App;
