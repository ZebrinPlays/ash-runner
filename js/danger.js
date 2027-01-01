const danger=(x,z)=>1+8*Math.pow(clamp((Math.hypot(x-HAVEN.x,z-HAVEN.z)-700)/10500,0,1),.85)+Math.min(4,(save.day-1)*.28);
