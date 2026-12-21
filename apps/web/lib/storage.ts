// localStorage 값은 JSON 형식으로 저장한다 (useLocalStorage와 훅 밖의 저장 모두 이 함수를 거침)

export function getLocalStorageItem<T>(key: string): T | null {
  try {
    const stored = window.localStorage.getItem(key);
    return stored === null ? null : (JSON.parse(stored) as T);
  } catch {
    // 저장소 접근 불가 또는 손상된 값 무시
    return null;
  }
}

export function setLocalStorageItem<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 저장소 접근 불가 또는 용량 초과 시 무시
  }
}
