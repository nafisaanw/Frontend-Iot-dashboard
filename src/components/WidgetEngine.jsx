import { useEffect, useState } from "react";
import "../App.css";
import widgets from "../data/widgets.json";
import StatusWidget from "./widgets/StatusWidget";
import ChartWidget from "./widgets/ChartWidget";
import GaugeWidget from "./widgets/GaugeWidget";
import BooleanWidget from "./widgets/BooleanWidget";
import socket from "../socket";

import {
  LayoutDashboard,
  Thermometer,
  ChartSpline,
  Settings,
  Bell,
  Search
} from "lucide-react";


function WidgetEngine() {

  const [sensorData, setSensorData] = useState({
    temperature: 27,
    humidity: 65,
    pump: true,
  });


  const [history, setHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");


  const filteredWidgets = widgets.filter((w) =>
    w.title.toLowerCase().includes(searchTerm.toLowerCase())
  );


  const getGreeting = () => {

    const hour = new Date().getHours();

    if (hour >= 5 && hour < 12) {
      return {
        text: "Good Morning",
        icon: "☀️"
      };
    }

    if (hour >= 12 && hour < 18) {
      return {
        text: "Good Afternoon",
        icon: "🌤️"
      };
    }

    return {
      text: "Good Night",
      icon: "🌙"
    };

  };


  const greeting = getGreeting();



  useEffect(() => {


    socket.on("sensor-update", (data) => {


      setSensorData(data);



      setHistory((old) => [

        ...old.slice(-9),

        {
          time: new Date().toLocaleTimeString(),

          temperature: Number(data.temperature),

          humidity: Number(data.humidity),
        }

      ]);


    });



    socket.emit("subscribe", {
      deviceId: "esp32-01"
    });



    return () => {

      socket.off("sensor-update");

    };


  }, []);




  return (

    <div className="app-layout">


      <aside className="sidebar">

        <div className="logo">
          🌿 GreenIoT
        </div>


        <nav>

          <a className="active">
            <LayoutDashboard size={20}/>
            Dashboard
          </a>


          <a>
            <Thermometer size={20}/>
            Sensors
          </a>


          <a>
            <ChartSpline size={20}/>
            Analytics
          </a>


          <a>
            <Settings size={20}/>
            Settings
          </a>


        </nav>


      </aside>





      <main className="dashboard">


        <div className="topbar">


          <div>

            <p className="hello">
              🌿 Smart Greenhouse
            </p>


            <h1>
              IoT Dashboard
            </h1>


            <span>
              Real-time Monitoring System
            </span>


          </div>





          <div className="header-right">


            <div className="search-box">

              <Search size={18}/>

              <input

                placeholder="Search..."

                value={searchTerm}

                onChange={(e)=>setSearchTerm(e.target.value)}

              />

            </div>



            <Bell size={22}/>



            <div className="profile">

              <div className="avatar">
                N
              </div>

            </div>


          </div>


        </div>





        <div className="hero-card">


          <div>

            <h2>
              {greeting.text} {greeting.icon}
            </h2>


            <p>
              Monitor your greenhouse anytime with real-time sensor data.
            </p>


          </div>



          <button>
            View Report
          </button>



        </div>






        <div className="dashboard-grid">



          <div className="summary-grid">


            {
              filteredWidgets

              .filter(
                (w)=>w.type==="status" || w.type==="boolean"
              )

              .map((widget)=>{


                if(widget.type==="status"){

                  return (

                    <StatusWidget

                      key={widget.id}

                      title={widget.title}

                      value={sensorData[widget.channel]}

                      unit={widget.unit}

                    />

                  );

                }



                return (

                  <BooleanWidget

                    key={widget.id}

                    title={widget.title}

                    value={sensorData[widget.channel]}

                  />

                );


              })

            }



          </div>






          <div className="main-grid">


            <div className="chart-section">


              {
                filteredWidgets

                .filter(
                  (w)=>w.type==="chart"
                )

                .map((widget)=>(


                  <ChartWidget

                    key={widget.id}

                    title={widget.title}

                    data={history}

                    dataKey={widget.channel}

                    unit={widget.unit}

                  />


                ))

              }


            </div>






            <div className="gauge-section">


              {
                filteredWidgets

                .filter(
                  (w)=>w.type==="gauge"
                )

                .map((widget)=>(


                  <GaugeWidget

                    key={widget.id}

                    title={widget.title}

                    value={sensorData[widget.channel]}

                    unit={widget.unit}

                  />


                ))

              }



            </div>



          </div>



        </div>



      </main>



    </div>

  );

}



export default WidgetEngine;