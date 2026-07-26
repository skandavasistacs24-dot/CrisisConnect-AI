import { db } from "../firebase/firebase.js";
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
import { listenNotifications }
from "./services/notificationService.js";


const notificationBox =
document.getElementById(
"notificationList"
);



listenNotifications(
(notifications)=>{


if(!notificationBox)
return;


notificationBox.innerHTML="";


notifications
.slice(0,5)
.forEach(item=>{


const div=document.createElement("div");


div.className="notification-item";


div.innerHTML=`

<h4>
${item.title}
</h4>

<p>
${item.message}
</p>

`;



notificationBox.appendChild(div);



});


});
export async function pushNotification(payload) {
  await addDoc(collection(db, "notifications"), {
    ...payload,
    createdAt: serverTimestamp()
  });
}

export function listenNotifications(callback) {
  const q = query(collection(db, "notifications"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    callback(items);
  });
}
