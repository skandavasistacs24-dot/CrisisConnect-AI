import { db } from "../firebase/firebase.js";

import {

collection,

onSnapshot

} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

const map = L.map("map").setView(

[12.9716,77.5946],

11

);

L.tileLayer(

"https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",

{

attribution:"© OpenStreetMap"

}

).addTo(map);
const volunteerIcon=L.icon({

iconUrl:
"https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png",

shadowUrl:
"https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",

iconSize:[25,41],

iconAnchor:[12,41]

});
const emergencyIcon=L.icon({

iconUrl:
"https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",

shadowUrl:
"https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",

iconSize:[25,41],

iconAnchor:[12,41]

});
const volunteerMarkers={};

onSnapshot(

collection(db,"users"),

(snapshot)=>{

snapshot.docChanges().forEach(change=>{

const user=change.doc.data();

if(user.role!=="volunteer") return;

if(

user.latitude==null ||

user.longitude==null

) return;

const pos=[

user.latitude,

user.longitude

];

if(volunteerMarkers[user.uid]){

volunteerMarkers[user.uid]

.setLatLng(pos);

}else{

volunteerMarkers[user.uid]=

L.marker(

pos,

{

icon:volunteerIcon

}

)

.addTo(map)

.bindPopup(

`🟢 ${user.name}`

);

}

});

});
const emergencyMarkers={};

onSnapshot(

collection(db,"helpRequests"),

(snapshot)=>{

snapshot.docChanges().forEach(change=>{

const request=change.doc.data();

if(

request.latitude==null ||

request.longitude==null

) return;

const pos=[

request.latitude,

request.longitude

];

if(emergencyMarkers[change.doc.id]){

emergencyMarkers[change.doc.id]

.setLatLng(pos);

}else{

emergencyMarkers[change.doc.id]=

L.marker(

pos,

{

icon:emergencyIcon

}

)

.addTo(map)

.bindPopup(

`
<b>${request.title}</b>

<br>

Priority : ${request.priority}

<br>

Status : ${request.status}
`

);

}

});

});