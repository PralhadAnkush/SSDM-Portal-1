export interface StudentRecord {
  srNo: string;
  name: string;
  mobile?: string;
  password: string;
  status: 'Allow' | 'Deny';
  role: 'Editor' | 'User';
  admin: 'Yes' | 'No';
  activeSession?: string; // Empty or Active device token
  sessionMode?: 'Unlimited' | 'Limited'; // Column H
  sessionExpiry?: number;
}

export interface StudyDoc {
  id: string;
  title: string;
  path: string;
  category: 'B.Sc-I' | 'B.Sc-II' | 'B.Sc-III' | 'PYQ' | 'App' | 'Syllabus' | 'Notes' | 'Practical' | string;
  subject: string;
  semester?: string;
  modifiedDate: string;
  fileExtension?: string;
  downloadUrl: string;
  previewUrl: string;
  docType?: 'Syllabus' | 'Notes' | 'Practical' | 'PYQ' | 'Handbook' | 'Other';
  uploadedBy?: string;
}

export interface AiChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: number;
  docTitle?: string;
  pageRef?: number;
}

export interface AiChatSession {
  id: string;
  docTitle: string;
  titleSummary: string;
  lastMessage: string;
  messages: AiChatMessage[];
  timestamp: number;
}

export interface OfflineSavedDoc {
  id: string;
  title: string;
  savedDate: number;
  category: string;
  subject: string;
  downloadUrl: string;
  previewUrl: string;
}
