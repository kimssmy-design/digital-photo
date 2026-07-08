// =============================================
// firebase.js — Firebase 초기화 및 저장 함수
// ⚠️ firebaseConfig 값을 본인 프로젝트로 교체하세요
// =============================================

// Firebase SDK (CDN 방식 — index.html에서 script로 불러옴)
// import는 index.html의 type="module" 스크립트에서 처리

const firebaseConfig = {
  apiKey: "AIzaSyBSm3aBMYid9E5nip3X2YRU3Tgh5nRLMMY",
  authDomain: "school-digital-ethics.firebaseapp.com",
  projectId: "school-digital-ethics",
  storageBucket: "school-digital-ethics.firebasestorage.app",
  messagingSenderId: "896537645274",
  appId: "1:896537645274:web:3eb6d5dde5304b7c8995e3"
};

// Firebase 앱 초기화
const app = firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const storage = firebase.storage();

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

// =============================================
// Firebase Storage에 사진 업로드
// =============================================
async function uploadPhoto(file, studentName) {
  try {
    const timestamp = Date.now();
    const ext = file.name.split('.').pop();
    const filename = `photos/${studentName}_${timestamp}.${ext}`;
    const ref = storage.ref(filename);
    await ref.put(file);
    const url = await ref.getDownloadURL();
    return { success: true, url };
  } catch (err) {
    console.error('Storage 업로드 오류:', err);
    return { success: false, error: err.message };
  }
}

// =============================================
// 서명 캔버스 → Base64 이미지 변환
// =============================================
function signatureToBase64(canvas) {
  return canvas.toDataURL('image/png');
}
