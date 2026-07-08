// =============================================
// firebase.js — Firebase 초기화 및 저장 함수
// ⚠️ firebaseConfig 값을 본인 프로젝트로 교체하세요
// =============================================

const firebaseConfig = {
  apiKey: "AIzaSyBSm3aBMYid9E5nip3X2YRU3Tgh5nRLMMY",
  authDomain: "school-digital-ethics.firebaseapp.com",
  projectId: "school-digital-ethics",
  storageBucket: "school-digital-ethics.firebasestorage.app",
  messagingSenderId: "896537645274",
  appId: "1:896537645274:web:3eb6d5dde5304b7c8995e3"
};

// Firebase 앱 초기화 (Storage 제거 — 사진 기능 없음)
const app = firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// =============================================
// Firestore에 서약 데이터 저장
// =============================================
async function savePledge(data) {
  try {
    const docRef = await db.collection('pledges').add({
      ...data,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    return { success: true, id: docRef.id };
  } catch (err) {
    console.error('Firestore 저장 오류:', err);
    return { success: false, error: err.message };
  }
}
