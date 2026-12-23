// NOAA general solar position equations. Typical non-leap-year dates, MYT.
export const orientation={lat:3.19,lon:101.67,front:315,kiblat:292.5}
export function solar(day,hour){
 const {sin,cos,PI,asin,atan2}=Math,R=PI/180,lat=orientation.lat*R
 const g=2*PI*(day-1+(hour-12)/24)/365
 const eq=229.18*(.000075+.001868*cos(g)-.032077*sin(g)-.014615*cos(2*g)-.040849*sin(2*g))
 const d=.006918-.399912*cos(g)+.070257*sin(g)-.006758*cos(2*g)+.000907*sin(2*g)-.002697*cos(3*g)+.00148*sin(3*g)
 const H=(hour*15+eq/4+orientation.lon-120-180)*R
 const altitude=asin(sin(lat)*sin(d)+cos(lat)*cos(d)*cos(H))/R
 const azimuth=(atan2(-cos(d)*sin(H),cos(lat)*sin(d)-sin(lat)*cos(d)*cos(H))/R+360)%360
 const incidence=cos((azimuth-orientation.front)*R)*cos(altitude*R)
 const dusk=Math.min(1,Math.max(0,(18-altitude)/24))
 return {altitude,azimuth,dusk,incidence}
}
