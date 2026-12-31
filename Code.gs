// Optional Google Apps Script backend for saving player scores.
const SHEET_NAME = 'Scores';
function doPost(e) {
  const data = JSON.parse(e.postData.contents || '{}');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.insertSheet(SHEET_NAME); sh.appendRow(['Timestamp','Player','DistanceKm','Score']); }
  sh.appendRow([new Date(), String(data.player || 'Guest').slice(0,40), Number(data.distanceKm || 0), Number(data.score || 0)]);
  return ContentService.createTextOutput(JSON.stringify({ok:true})).setMimeType(ContentService.MimeType.JSON);
}
function doGet() {
  return ContentService.createTextOutput(JSON.stringify({app:'Khulna to Koyra Bus Simulator API',status:'ready'})).setMimeType(ContentService.MimeType.JSON);
}