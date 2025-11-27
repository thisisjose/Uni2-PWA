import React from "react";
import AppRouter from "./routes/AppRouter";
import NetworkAlert from "./components/NetworkAlert"; 

function App(){
    return(
        <div className="app-main-layout">
            <NetworkAlert />
            <AppRouter/>
        </div>
    );
}

export default App;