export interface DriveFolderInfo {
  id: string;
  name: string;
  category: 'B.Sc-I' | 'B.Sc-II' | 'B.Sc-III' | 'PYQ' | 'App' | 'Master';
  path: string;
  driveUrl: string;
  description: string;
  subfolders?: {
    name: string;
    id: string;
    subject: string;
    driveUrl: string;
  }[];
}

export const MASTER_DRIVE_FOLDER_ID = "1rq7rBMW6h8khx2dzuHEUi2gLz8a8_8-L";
export const MASTER_DRIVE_FOLDER_URL = "https://drive.google.com/drive/folders/1rq7rBMW6h8khx2dzuHEUi2gLz8a8_8-L?usp=drive_link";

export const DRIVE_FOLDERS: DriveFolderInfo[] = [
  {
    id: "1jsC7UonVdpUTgF3OnZj-fLyWQgMzZihz",
    name: "B.Sc-I Shared Folder",
    category: "B.Sc-I",
    path: "B.Sc-I",
    driveUrl: "https://drive.google.com/drive/folders/1jsC7UonVdpUTgF3OnZj-fLyWQgMzZihz",
    description: "B.Sc First Year academic materials, practical handbooks, and notes for all subjects.",
    subfolders: [
      { name: "Chemistry", id: "1EWFMars3XDcQtDkhouRluElQ8Gz_7PTB", subject: "Chemistry", driveUrl: "https://drive.google.com/drive/folders/1EWFMars3XDcQtDkhouRluElQ8Gz_7PTB" },
      { name: "Physics", id: "1LeDyoIDwddWODdFSt-ockev2seplroQ8", subject: "Physics", driveUrl: "https://drive.google.com/drive/folders/1LeDyoIDwddWODdFSt-ockev2seplroQ8" },
      { name: "Botany", id: "14rF16KBI1ga4uFM7TKZi3X0b-diRe96f", subject: "Botany", driveUrl: "https://drive.google.com/drive/folders/14rF16KBI1ga4uFM7TKZi3X0b-diRe96f" },
      { name: "Mathematics", id: "19wNa6Wh5bjc7uT6lTnCm9Z5E3is0ca22", subject: "Mathematics", driveUrl: "https://drive.google.com/drive/folders/19wNa6Wh5bjc7uT6lTnCm9Z5E3is0ca22" },
      { name: "Zoology", id: "12fJD0kJeq0pGPLBv3Wktijuj_wCV6QYi", subject: "Zoology", driveUrl: "https://drive.google.com/drive/folders/12fJD0kJeq0pGPLBv3Wktijuj_wCV6QYi" },
      { name: "Electronics", id: "144Q2aWGP9XdHdOIMzhvGm-r4hwtIZMi5", subject: "Electronics", driveUrl: "https://drive.google.com/drive/folders/144Q2aWGP9XdHdOIMzhvGm-r4hwtIZMi5" },
    ]
  },
  {
    id: "1VHrpGkRcBZmU5CW3T7UJKijuJ4BTBLEV",
    name: "B.Sc-II Shared Folder",
    category: "B.Sc-II",
    path: "B.Sc-II",
    driveUrl: "https://drive.google.com/drive/folders/1VHrpGkRcBZmU5CW3T7UJKijuJ4BTBLEV",
    description: "B.Sc Second Year syllabi, practical charts, and subject notes for Sem-III & IV.",
    subfolders: [
      { name: "Physics", id: "1NSeR_dwVjLOxiUCxLYP2nnNv6_XgOfhT", subject: "Physics", driveUrl: "https://drive.google.com/drive/folders/1NSeR_dwVjLOxiUCxLYP2nnNv6_XgOfhT" },
      { name: "Botany", id: "11GSB5iC4DwYt5lyj6-qcVYRpCxOAO-2M", subject: "Botany", driveUrl: "https://drive.google.com/drive/folders/11GSB5iC4DwYt5lyj6-qcVYRpCxOAO-2M" },
      { name: "Chemistry", id: "1VHrpGkRcBZmU5CW3T7UJKijuJ4BTBLEV", subject: "Chemistry", driveUrl: "https://drive.google.com/drive/folders/1VHrpGkRcBZmU5CW3T7UJKijuJ4BTBLEV" },
    ]
  },
  {
    id: "1o6yARYLWI6CW4Aqlwo4O72xvkdwRdXhI",
    name: "B.Sc-III Shared Folder",
    category: "B.Sc-III",
    path: "B.Sc-III",
    driveUrl: "https://drive.google.com/drive/folders/1o6yARYLWI6CW4Aqlwo4O72xvkdwRdXhI",
    description: "B.Sc Final Year advanced curriculum, physical/inorganic/organic notes, and practicals for Sem-V & VI.",
    subfolders: [
      { name: "Chemistry (Sem-V/VI)", id: "1o_VhBNNG8WZrZiEit_gXICCtSnBcOJo5", subject: "Chemistry", driveUrl: "https://drive.google.com/drive/folders/1o_VhBNNG8WZrZiEit_gXICCtSnBcOJo5" },
      { name: "Physics (Sem-V/VI)", id: "1Vv-D1x4cGDC1e4DHl_KU-rPHB8w0PgFN", subject: "Physics", driveUrl: "https://drive.google.com/drive/folders/1Vv-D1x4cGDC1e4DHl_KU-rPHB8w0PgFN" },
      { name: "Botany (Sem-V/VI)", id: "14EeXaELxiCVBP25DQte8nsVGV8snGlcR", subject: "Botany", driveUrl: "https://drive.google.com/drive/folders/14EeXaELxiCVBP25DQte8nsVGV8snGlcR" },
    ]
  },
  {
    id: "1yThBu7kowfcpaE5AHTtmhdErXoVsNbk9",
    name: "PYQ Shared Folder",
    category: "PYQ",
    path: "PYQ Papers",
    driveUrl: "https://drive.google.com/drive/folders/1yThBu7kowfcpaE5AHTtmhdErXoVsNbk9",
    description: "Previous Year University Question Papers (2022, 2023, 2024, 2025) for university exam preparation.",
    subfolders: []
  },
  {
    id: "1z8iL3QtUOuUr14Gyphql6SF7dtyBaY_l",
    name: "B.Sc App Link Shared Folder",
    category: "App",
    path: "Android App",
    driveUrl: "https://drive.google.com/drive/folders/1z8iL3QtUOuUr14Gyphql6SF7dtyBaY_l",
    description: "Official B.Sc SSDM Science Faculty Android Application APK and mobile updates.",
    subfolders: []
  }
];

export interface UploadDestination {
  id: string;
  label: string;
  path: string;
  category: 'B.Sc-I' | 'B.Sc-II' | 'B.Sc-III' | 'PYQ' | 'App' | 'Master';
  subject: string;
  driveUrl: string;
}

export const UPLOAD_DESTINATIONS: UploadDestination[] = [
  // Master
  { id: MASTER_DRIVE_FOLDER_ID, label: "Master Academic Drive", path: "B.Sc SSDM Master", category: "Master", subject: "General", driveUrl: MASTER_DRIVE_FOLDER_URL },
  // B.Sc-I
  { id: "1EWFMars3XDcQtDkhouRluElQ8Gz_7PTB", label: "B.Sc-I > Chemistry", path: "B.Sc-I > Chemistry", category: "B.Sc-I", subject: "Chemistry", driveUrl: "https://drive.google.com/drive/folders/1EWFMars3XDcQtDkhouRluElQ8Gz_7PTB" },
  { id: "1LeDyoIDwddWODdFSt-ockev2seplroQ8", label: "B.Sc-I > Physics", path: "B.Sc-I > Physics", category: "B.Sc-I", subject: "Physics", driveUrl: "https://drive.google.com/drive/folders/1LeDyoIDwddWODdFSt-ockev2seplroQ8" },
  { id: "14rF16KBI1ga4uFM7TKZi3X0b-diRe96f", label: "B.Sc-I > Botany", path: "B.Sc-I > Botany", category: "B.Sc-I", subject: "Botany", driveUrl: "https://drive.google.com/drive/folders/14rF16KBI1ga4uFM7TKZi3X0b-diRe96f" },
  { id: "19wNa6Wh5bjc7uT6lTnCm9Z5E3is0ca22", label: "B.Sc-I > Mathematics", path: "B.Sc-I > Mathematics", category: "B.Sc-I", subject: "Mathematics", driveUrl: "https://drive.google.com/drive/folders/19wNa6Wh5bjc7uT6lTnCm9Z5E3is0ca22" },
  { id: "12fJD0kJeq0pGPLBv3Wktijuj_wCV6QYi", label: "B.Sc-I > Zoology", path: "B.Sc-I > Zoology", category: "B.Sc-I", subject: "Zoology", driveUrl: "https://drive.google.com/drive/folders/12fJD0kJeq0pGPLBv3Wktijuj_wCV6QYi" },
  { id: "144Q2aWGP9XdHdOIMzhvGm-r4hwtIZMi5", label: "B.Sc-I > Electronics", path: "B.Sc-I > Electronics", category: "B.Sc-I", subject: "Electronics", driveUrl: "https://drive.google.com/drive/folders/144Q2aWGP9XdHdOIMzhvGm-r4hwtIZMi5" },
  // B.Sc-II
  { id: "1NSeR_dwVjLOxiUCxLYP2nnNv6_XgOfhT", label: "B.Sc-II > Physics", path: "B.Sc-II > Physics", category: "B.Sc-II", subject: "Physics", driveUrl: "https://drive.google.com/drive/folders/1NSeR_dwVjLOxiUCxLYP2nnNv6_XgOfhT" },
  { id: "11GSB5iC4DwYt5lyj6-qcVYRpCxOAO-2M", label: "B.Sc-II > Botany", path: "B.Sc-II > Botany", category: "B.Sc-II", subject: "Botany", driveUrl: "https://drive.google.com/drive/folders/11GSB5iC4DwYt5lyj6-qcVYRpCxOAO-2M" },
  { id: "1VHrpGkRcBZmU5CW3T7UJKijuJ4BTBLEV", label: "B.Sc-II > General & Other Subjects", path: "B.Sc-II > General", category: "B.Sc-II", subject: "General", driveUrl: "https://drive.google.com/drive/folders/1VHrpGkRcBZmU5CW3T7UJKijuJ4BTBLEV" },
  // B.Sc-III
  { id: "1o_VhBNNG8WZrZiEit_gXICCtSnBcOJo5", label: "B.Sc-III > Chemistry Sem-V/VI", path: "B.Sc-III > Chemistry", category: "B.Sc-III", subject: "Chemistry", driveUrl: "https://drive.google.com/drive/folders/1o_VhBNNG8WZrZiEit_gXICCtSnBcOJo5" },
  { id: "1Vv-D1x4cGDC1e4DHl_KU-rPHB8w0PgFN", label: "B.Sc-III > Physics Sem-V/VI", path: "B.Sc-III > Physics", category: "B.Sc-III", subject: "Physics", driveUrl: "https://drive.google.com/drive/folders/1Vv-D1x4cGDC1e4DHl_KU-rPHB8w0PgFN" },
  { id: "14EeXaELxiCVBP25DQte8nsVGV8snGlcR", label: "B.Sc-III > Botany Sem-V/VI", path: "B.Sc-III > Botany", category: "B.Sc-III", subject: "Botany", driveUrl: "https://drive.google.com/drive/folders/14EeXaELxiCVBP25DQte8nsVGV8snGlcR" },
  // PYQ
  { id: "1yThBu7kowfcpaE5AHTtmhdErXoVsNbk9", label: "PYQ Papers (Previous Year Questions)", path: "PYQ Papers", category: "PYQ", subject: "Question Papers", driveUrl: "https://drive.google.com/drive/folders/1yThBu7kowfcpaE5AHTtmhdErXoVsNbk9" },
  // App
  { id: "1z8iL3QtUOuUr14Gyphql6SF7dtyBaY_l", label: "B.Sc Android App Download", path: "Android App", category: "App", subject: "Android App", driveUrl: "https://drive.google.com/drive/folders/1z8iL3QtUOuUr14Gyphql6SF7dtyBaY_l" },
];
