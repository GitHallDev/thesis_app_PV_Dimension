import { useState } from "react";
import { ChartLineMultiple } from "./solarGraphChart";

const SolarGrapInteractive = () => {
  const [coord, setCoord] = useState<{
    lat: number;
    long: number;
    alt: number;
  }>({ lat: 0, long: 0, alt: 0 });
  const year: number = 2025;
  return (
    <>
   <div className="flex gap-2">
    <div>
        <label htmlFor="lat">Lat:</label>
         <input type="number" name="lat" className="border-2 bg-accent rounded-md w-20" onChange={(e)=>{
            setCoord((prev:any)=>({...prev,lat:Number(e.target.value)}))
            }}/>
    </div>
        <div>
        <label htmlFor="lon">Lon:</label>
         <input type="number" name="lon" className="border-2 bg-accent rounded-md w-20"  onChange={(e)=>{setCoord((prev:any)=>({...prev,long:Number(e.target.value)}))}}/>
    </div>
        <div>
        <label htmlFor="lat">Alt:</label>
         <input type="number" name="alt" className="border-2 bg-accent rounded-md w-20" onChange={(e)=>{setCoord((prev:any)=>({...prev,alt:Number(e.target.value)}))}}/>
    </div>
   </div>
    <ChartLineMultiple
      lat={coord.lat}
      long={coord.long}
      alt={coord.alt}
      startYear={year}
      endYear={year}
    /></>
    
  );
};

export default SolarGrapInteractive;
