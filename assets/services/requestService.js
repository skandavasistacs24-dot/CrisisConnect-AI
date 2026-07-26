import { db, storage } from "../firebase/firebase.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";


import {
    ref,
    uploadBytes,
    getDownloadURL
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-storage.js";



/* ===========================================
   Upload Image to Firebase Storage
=========================================== */

export async function uploadRequestImage(imageFile) {


    if (!imageFile) return "";


    try {


        const fileName =
            `helpRequests/${Date.now()}_${imageFile.name}`;


        const imageRef =
            ref(storage, fileName);



        await uploadBytes(
            imageRef,
            imageFile
        );



        const url =
            await getDownloadURL(imageRef);



        return url;


    }

    catch(error){


        console.error(
            "Image Upload Error:",
            error
        );


        throw error;


    }

}





/* ===========================================
   Save Help Request
=========================================== */


export async function saveHelpRequest(requestData){


    try{


        const docRef = await addDoc(


            collection(
                db,
                "helpRequests"
            ),


            {


                /* Citizen Details */

                uid:
                requestData.uid,


                userName:
                requestData.userName,



                contact:
                requestData.contact,




                /* Emergency Details */


                title:
                requestData.title,



                category:
                requestData.category,



                priority:
                requestData.priority,



                description:
                requestData.description,



                location:
                requestData.location,



                latitude:
                Number(requestData.latitude),



                longitude:
                Number(requestData.longitude),



                peopleAffected:
                Number(requestData.peopleAffected),




                imageURL:
                requestData.imageURL || "",





                /* =========================
                   AI INFORMATION
                ========================= */


                aiSuggestion:
                requestData.aiSuggestion || {


                    resources: [],

                    advice: ""

                },




                /* =========================
                   ASSIGNMENT
                ========================= */


                assignedVolunteer:
                "",



                assignedNGO:
                "",




                /* =========================
                   TRACKING STATUS
                ========================= */


                status:
                "Pending",



                aiStatus:
                "Completed",



                volunteerStatus:
                "Searching",



                rescueStatus:
                "Not Started",



                verified:
                false,





                /* =========================
                   LIVE TRACKING
                ========================= */


                eta:
                "",



                roadDistance:
                "",



                volunteerLocation:
                null,



                completedAt:
                null,





                createdAt:
                serverTimestamp()


            }


        );



        return docRef.id;



    }


    catch(error){


        console.error(
            "Firestore Error:",
            error
        );


        throw error;


    }


}






/* ===========================================
   Upload Image + Save Request
=========================================== */


export async function createHelpRequest(
    requestData,
    imageFile
){


    try{


        let imageURL = "";



        if(imageFile){


            imageURL =
            await uploadRequestImage(
                imageFile
            );


        }



        requestData.imageURL =
        imageURL;



        const requestId =
        await saveHelpRequest(
            requestData
        );



        return requestId;



    }


    catch(error){


        console.error(
            "Create Request Error:",
            error
        );


        throw error;


    }


}