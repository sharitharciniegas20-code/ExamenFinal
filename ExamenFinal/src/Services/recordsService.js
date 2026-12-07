import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../Firebase/config";

const COLLECTION_NAME = "records";
const recordsRef = collection(db, COLLECTION_NAME);

export async function getAllRecords() {
  const q = query(recordsRef, orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}

export async function createRecord(data) {
  return await addDoc(recordsRef, {
    ...data,
    createdAt: serverTimestamp(),
  });
}

export async function updateRecordById(id, data) {
  const docRef = doc(db, COLLECTION_NAME, id);
  return await updateDoc(docRef, data);
}

export async function deleteRecordById(id) {
  const docRef = doc(db, COLLECTION_NAME, id);
  return await deleteDoc(docRef);
}