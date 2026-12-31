// Basis-URL der Fotos (Repository View_Panorama_Data)
export const DATA_URL = 'https://raw.githubusercontent.com/3dschwartz/View_Panorama_Data/main/';

// yaw = Drehung des Panoramas um die vertikale Achse in Grad (Startansicht).
// Standardwert; eine Datei <projekt-id>/<pano-id>.json (Button 'Konfiguration') hat Vorrang.
export const PROJECTS = [
  {
    id: 'karlshorst',
    name: 'Karlshorst',
    panoramas: [
      { id: 'pano_01', name: 'Pano 01', file: 'karlshorst/pano_01.jpg', yaw: 0 },
      { id: 'pano_02', name: 'Pano 02', file: 'karlshorst/pano_02.jpg', yaw: 0 }
    ]
  },
  {
    id: 'teufelsberg',
    name: 'Teufelsberg',
    panoramas: [
      { id: 'pano_01', name: 'Pano 01', file: 'teufelsberg/pano_01.jpg', yaw: 0 },
      { id: 'pano_02', name: 'Pano 02', file: 'teufelsberg/pano_02.jpg', yaw: 0 },
      { id: 'pano_03', name: 'Pano 03', file: 'teufelsberg/pano_03.jpg', yaw: 0 },
      { id: 'pano_04', name: 'Pano 04', file: 'teufelsberg/pano_04.jpg', yaw: 0 }
    ]
  }
];
