import {
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { db } from "./firebaseConfig";

/**
 * Helper: convert Firestore timestamp or plain value to JS Date
 */
const toDate = (val) => {
  if (!val) return new Date(0);
  if (val?.toDate) return val.toDate();
  return new Date(val);
};

// -------------------------
// Documents operations
// -------------------------

export const addDocument = async (documentData) => {
  try {
    const { file, ...documentFields } = documentData;

    let fileData = null;
    let fileUrl = null;
    
    if (file) {
      // Check file size (Firestore has 1MB limit per document)
      const maxSize = 1024 * 1024; // 1MB
      
      if (file.size > maxSize) {
        console.warn("File too large for Firestore, storing metadata only");
        // For large files, store only metadata and create a file URL
        fileUrl = `file://large/${Date.now()}_${file.name}`;
        
        // Store file metadata without the actual file data
        fileData = {
          name: file.name,
          type: file.type,
          size: file.size,
          isLargeFile: true,
          needsUpload: true
        };
        
        console.log("Large file detected, storing metadata only. Size:", file.size, "bytes");
      } else {
        // Convert small file to base64 for storage
        const base64String = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        
        fileData = {
          name: file.name,
          type: file.type,
          size: file.size,
          data: base64String,
          isLargeFile: false
        };
        
        // Generate a data URL for viewing
        fileUrl = base64String;
        
        console.log("Small file converted to base64, size:", file.size, "type:", file.type);
      }
    }

    const docRef = await addDoc(collection(db, "documents"), {
      ...documentFields,
      fileData,
      fileUrl,
      uploadDate: new Date(),
    });

    return { id: docRef.id, error: null };
  } catch (error) {
    console.error("addDocument error:", error);
    return { id: null, error: error.message || error };
  }
};

export const updateDocument = async (docId, updates) => {
  try {
    await updateDoc(doc(db, "documents", docId), updates);
    return { error: null };
  } catch (error) {
    console.error("updateDocument error:", error);
    return { error: error.message || error };
  }
};

export const deleteDocument = async (docId) => {
  try {
    await deleteDoc(doc(db, "documents", docId));
    return { error: null };
  } catch (error) {
    console.error("deleteDocument error:", error);
    return { error: error.message || error };
  }
};

export const getUserDocuments = async (uid) => {
  try {
    const q = query(collection(db, "documents"), where("ownerUid", "==", uid));
    const querySnapshot = await getDocs(q);
    const documents = [];
    querySnapshot.forEach((docSnap) => {
      documents.push({ id: docSnap.id, ...docSnap.data() });
    });
    return { documents, error: null };
  } catch (error) {
    console.error("getUserDocuments error:", error);
    return { documents: [], error: error.message || error };
  }
};

/**
 * Get all documents for a specific hospital (for doctors).
 * Optionally filter only those with doctorAccess == true.
 */
export const getHospitalDocuments = async (hospitalId, requireAccess = false) => {
  try {
    const conditions = [where("hospitalId", "==", hospitalId)];
    if (requireAccess) {
      conditions.push(where("doctorAccess", "==", true));
    }
    const q = query(collection(db, "documents"), ...conditions, orderBy("uploadDate", "desc"));
    const querySnapshot = await getDocs(q);

    const documents = [];
    querySnapshot.forEach((docSnap) => {
      documents.push({ id: docSnap.id, ...docSnap.data() });
    });

    return { documents, error: null };
  } catch (error) {
    console.error("getHospitalDocuments error:", error);
    return { documents: [], error: error.message || error };
  }
};

// -------------------------
// Patients operations
// -------------------------

export const registerPatient = async (uid, patientData) => {
  try {
    await setDoc(doc(db, "users", uid), {
      ...patientData,
      role: "migrant",
      createdAt: new Date(),
    });
    return { error: null };
  } catch (error) {
    console.error("registerPatient error:", error);
    return { error: error.message || error };
  }
};

/**
 * getPatientsByHospital
 * - Only returns patients who have at least one document uploaded to the given hospitalId.
 * - Each patient object will include `documents` array containing only docs for that hospital.
 */
export const getPatientsByHospital = async (hospitalId) => {
  try {
    const docsQuery = query(collection(db, "documents"), where("hospitalId", "==", hospitalId));
    const docsSnapshot = await getDocs(docsQuery);

    const patientUids = [
      ...new Set(
        docsSnapshot.docs.map((d) => d.data().ownerUid).filter((uid) => !!uid)
      ),
    ];

    if (patientUids.length === 0) {
      return { patients: [], error: null };
    }

    const userDocPromises = patientUids.map((uid) => getDoc(doc(db, "users", uid)));
    const userDocSnapshots = await Promise.all(userDocPromises);

    const patientMap = new Map();
    userDocSnapshots.forEach((userSnap) => {
      if (!userSnap.exists()) return;
      const data = userSnap.data();
      if (data.role !== "migrant") return;
      patientMap.set(userSnap.id, {
        id: userSnap.id,
        ...data,
        documents: [],
      });
    });

    for (const docSnap of docsSnapshot.docs) {
      const d = docSnap.data();
      if (patientMap.has(d.ownerUid)) {
        const documentData = { id: docSnap.id, ...d };
        console.log('Loading document for patient:', {
          id: docSnap.id,
          docType: d.docType,
          hasEncrypted: !!d.encrypted,
          hasFileData: !!d.fileData,
          hasFileUrl: !!d.fileUrl,
          doctorAccess: d.doctorAccess,
          uploadedBy: d.uploadedBy
        });
        patientMap.get(d.ownerUid).documents.push(documentData);
      }
    }

    const patients = Array.from(patientMap.values()).sort((a, b) => {
      const dateA = toDate(a.createdAt);
      const dateB = toDate(b.createdAt);
      return dateB - dateA;
    });

    return { patients, error: null };
  } catch (error) {
    console.error("getPatientsByHospital error:", error);
    return { patients: [], error: error.message || error };
  }
};

export const getPatientDocuments = async (patientUid, hospitalId) => {
  try {
    const q = query(
      collection(db, "documents"),
      where("ownerUid", "==", patientUid),
      where("hospitalId", "==", hospitalId),
      where("doctorAccess", "==", true),
      orderBy("uploadDate", "desc")
    );
    const querySnapshot = await getDocs(q);
    const documents = [];
    querySnapshot.forEach((docSnap) => {
      documents.push({ id: docSnap.id, ...docSnap.data() });
    });
    return { documents, error: null };
  } catch (error) {
    console.error("getPatientDocuments error:", error);
    return { documents: [], error: error.message || error };
  }
};

export const searchPatientByPhone = async (phone) => {
  try {
    const q = query(
      collection(db, "users"),
      where("phone", "==", phone),
      where("role", "==", "migrant")
    );
    const querySnapshot = await getDocs(q);
    let patient = null;
    querySnapshot.forEach((docSnap) => {
      patient = { id: docSnap.id, ...docSnap.data() };
    });
    return { patient, error: null };
  } catch (error) {
    console.error("searchPatientByPhone error:", error);
    return { patient: null, error: error.message || error };
  }
};

export const getAllPatientDocuments = async (patientUid) => {
  try {
    const q = query(collection(db, "documents"), where("ownerUid", "==", patientUid));
    const querySnapshot = await getDocs(q);
    const documents = [];
    querySnapshot.forEach((docSnap) => {
      documents.push({ id: docSnap.id, ...docSnap.data() });
    });

    documents.sort((a, b) => {
      const dateA = toDate(a.uploadDate);
      const dateB = toDate(b.uploadDate);
      return dateB - dateA;
    });

    return { documents, error: null };
  } catch (error) {
    console.error("getAllPatientDocuments error:", error);
    return { documents: [], error: error.message || error };
  }
};

// -------------------------
// Hospital operations
// -------------------------

export const addHospital = async (hospitalData) => {
  try {
    await addDoc(collection(db, "hospitals"), hospitalData);
    return { error: null };
  } catch (error) {
    console.error("addHospital error:", error);
    return { error: error.message || error };
  }
};

export const getHospitals = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "hospitals"));
    const hospitals = [];
    querySnapshot.forEach((docSnap) => {
      hospitals.push({ id: docSnap.id, ...docSnap.data() });
    });
    return { hospitals, error: null };
  } catch (error) {
    console.error("getHospitals error:", error);
    return { hospitals: [], error: error.message || error };
  }
};

export const getHospitalById = async (hospitalId) => {
  try {
    const q = query(collection(db, "hospitals"), where("hospitalId", "==", hospitalId));
    const querySnapshot = await getDocs(q);
    let hospital = null;
    querySnapshot.forEach((docSnap) => {
      hospital = { id: docSnap.id, ...docSnap.data() };
    });
    return { hospital, error: null };
  } catch (error) {
    console.error("getHospitalById error:", error);
    return { hospital: null, error: error.message || error };
  }
};

export const countAccessibleDocsByHospital = async (hospitalId) => {
  try {
    const q = query(
      collection(db, "documents"),
      where("hospitalId", "==", hospitalId),
      where("doctorAccess", "==", true)
    );
    const querySnapshot = await getDocs(q);
    return { count: querySnapshot.size, error: null };
  } catch (error) {
    console.error("countAccessibleDocsByHospital error:", error);
    return { count: 0, error: error.message || error };
  }
};

// -------------------------
// Admin Statistics
// -------------------------

export const getTotalDoctors = async () => {
  try {
    const q = query(collection(db, "users"), where("role", "==", "doctor"));
    const querySnapshot = await getDocs(q);
    return { count: querySnapshot.size, error: null };
  } catch (error) {
    console.error("getTotalDoctors error:", error);
    return { count: 0, error: error.message || error };
  }
};

export const getTotalPatients = async () => {
  try {
    const q = query(collection(db, "users"), where("role", "==", "migrant"));
    const querySnapshot = await getDocs(q);
    return { count: querySnapshot.size, error: null };
  } catch (error) {
    console.error("getTotalPatients error:", error);
    return { count: 0, error: error.message || error };
  }
};

export const getTotalDocuments = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "documents"));
    return { count: querySnapshot.size, error: null };
  } catch (error) {
    console.error("getTotalDocuments error:", error);
    return { count: 0, error: error.message || error };
  }
};

export const getAdminStats = async () => {
  try {
    const [hospitalsResult, doctorsResult, patientsResult, documentsResult] = await Promise.all([
      getHospitals(),
      getTotalDoctors(),
      getTotalPatients(),
      getTotalDocuments()
    ]);

    return {
      totalHospitals: hospitalsResult.hospitals?.length || 0,
      totalDoctors: doctorsResult.count || 0,
      totalPatients: patientsResult.count || 0,
      totalDocuments: documentsResult.count || 0,
      error: null
    };
  } catch (error) {
    console.error("getAdminStats error:", error);
    return {
      totalHospitals: 0,
      totalDoctors: 0,
      totalPatients: 0,
      totalDocuments: 0,
      error: error.message || error
    };
  }
};

// -------------------------
// Disease Status Management
// -------------------------

export const markPatientDisease = async (patientUid, hasDisease, doctorUid, diseaseDescription = null) => {
  try {
    const patientRef = doc(db, "users", patientUid);
    
    // Set default description based on disease status
    const description = diseaseDescription || (hasDisease ? "Disease detected" : "No disease");
    
    await updateDoc(patientRef, {
      hasDisease: hasDisease,
      diseaseDescription: description,
      diseaseMarkedBy: doctorUid,
      diseaseMarkedAt: new Date()
    });
    
    return { error: null };
  } catch (error) {
    console.error("markPatientDisease error:", error);
    return { error: error.message || error };
  }
};
