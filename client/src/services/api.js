// API Integration Service connecting React Frontend to Python FastAPI Backend

async function parseJsonResponse(res) {
  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch (e) {
    throw new Error(`Server status ${res.status}: ${text.slice(0, 80) || 'Empty response'}`);
  }
  if (!res.ok) {
    throw new Error(data.message || data.detail || `Request failed with status ${res.status}`);
  }
  return data;
}

export async function loginUser(email, password) {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parseJsonResponse(res);
}

export async function registerUser(username, email, password) {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password }),
  });
  return parseJsonResponse(res);
}

export async function googleLoginUser(credential) {
  const res = await fetch('/api/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential }),
  });
  return parseJsonResponse(res);
}

export async function createChatSession(token, title = 'New Conversation') {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch('/api/sessions', {
    method: 'POST',
    headers,
    body: JSON.stringify({ title }),
  });
  return parseJsonResponse(res);
}

export async function fetchUserSessions(token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch('/api/sessions', {
    method: 'GET',
    headers,
  });
  return parseJsonResponse(res);
}

export async function updateSessionTitle(token, sessionId, title) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`/api/sessions/${sessionId}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ title }),
  });
  return parseJsonResponse(res);
}

export async function fetchSessionMessages(token, sessionId) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`/api/chat/${sessionId}/messages`, {
    method: 'GET',
    headers,
  });
  return parseJsonResponse(res);
}

export async function deleteUserSession(token, sessionId) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`/api/sessions/${sessionId}`, {
    method: 'DELETE',
    headers,
  });
  return parseJsonResponse(res);
}

export async function sendChatMessage(token, sessionId, message) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`/api/chat/${sessionId}/message`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ message }),
  });
  return parseJsonResponse(res);
}

export async function sendVisionChatMessage(token, sessionId, imageFile, message) {
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const formData = new FormData();
  formData.append('image', imageFile);
  formData.append('message', message || 'Analyze this image in detail.');

  const res = await fetch(`/api/chat/${sessionId}/vision`, {
    method: 'POST',
    headers,
    body: formData,
  });
  return parseJsonResponse(res);
}

export async function transformChatMessage(token, sessionId, message, action) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`/api/chat/${sessionId}/transform`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ message, action }),
  });
  return parseJsonResponse(res);
}
